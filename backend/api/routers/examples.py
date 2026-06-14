import re
import numpy as np
import pandas as pd
import xgboost as xgb
from fastapi import APIRouter, Depends, Query

from api.schemas import ExampleResponse, ExampleCase, KeyFeature, ReasonItem
from api.routers.predict import get_prediction
from src.predictor import FraudPredictor

router = APIRouter()

# Etiquetas de caso localizadas. El frontend pasa ?lang=es|en; se cae a "es"
# para cualquier valor desconocido (compat. hacia atrás con clientes sin lang).
LABEL_DISPLAY = {
    "es": {
        "legitimo": "Caso legítimo claro",
        "borderline": "Caso ambiguo",
        "fraude": "Caso fraudulento claro",
    },
    "en": {
        "legitimo": "Clear legitimate case",
        "borderline": "Ambiguous case",
        "fraude": "Clear fraudulent case",
    },
}

DEFAULT_CASE_LABEL = {"es": "Caso", "en": "Case"}

KEY_FEATURE_NAMES = [
    "income",
    "customer_age",
    "credit_risk_score",
    "employment_status",
    "proposed_credit_limit",
    "has_other_cards",
    "foreign_request",
]

NON_FEATURE_KEYS = {"y_prob", "y_true", "label"}

# Quitar el prefijo del ColumnTransformer (e.g. "cols_num__income" -> "income")
# y el sufijo del OneHotEncoder (e.g. "cols_cat__device_os_macintosh" -> "device_os")
_PREFIX_RE = re.compile(r"^(cols_num__|cols_cat__)")


def _clean_feature_name(name: str, raw_columns: set[str]) -> str:
    stripped = _PREFIX_RE.sub("", name)
    if stripped in raw_columns:
        return stripped
    # one-hot encoded: "device_os_macintosh" -> base "device_os"
    parts = stripped.rsplit("_", 1)
    while len(parts) == 2 and parts[0] not in raw_columns:
        next_parts = parts[0].rsplit("_", 1)
        if len(next_parts) < 2:
            break
        parts = next_parts
    if len(parts) == 2 and parts[0] in raw_columns:
        return parts[0]
    return stripped


_BOOL_DISPLAY = {"es": ("sí", "no"), "en": ("yes", "no")}


def _format(value, lang: str = "es") -> str:
    if isinstance(value, bool):
        yes, no = _BOOL_DISPLAY.get(lang, _BOOL_DISPLAY["es"])
        return yes if value else no
    if isinstance(value, (int, np.integer)):
        return str(int(value))
    if isinstance(value, (float, np.floating)):
        return f"{float(value):.3f}".rstrip("0").rstrip(".")
    return str(value)


def _top_reasons(
    predictor: FraudPredictor, df: pd.DataFrame, n: int = 3
) -> list[ReasonItem]:
    preprocessor = predictor.model.named_steps["preprocessor"]
    xgb_model = predictor.model.named_steps["model"]
    raw_columns = set(preprocessor.feature_names_in_)

    X_processed = preprocessor.transform(df)
    processed_names = list(preprocessor.get_feature_names_out())

    booster = xgb_model.get_booster()
    dmatrix = xgb.DMatrix(X_processed, feature_names=processed_names)
    contribs = booster.predict(dmatrix, pred_contribs=True)[0]
    # contribs[-1] es el bias; las primeras N son las features
    feature_contribs = contribs[:-1]

    # agregar contribuciones de columnas one-hot a su feature base
    aggregated: dict[str, float] = {}
    for processed_name, contribution in zip(processed_names, feature_contribs):
        base = _clean_feature_name(processed_name, raw_columns)
        aggregated[base] = aggregated.get(base, 0.0) + float(contribution)

    ranked = sorted(aggregated.items(), key=lambda kv: abs(kv[1]), reverse=True)[:n]
    return [
        ReasonItem(
            feature=name,
            contribution=value,
            direction="fraud" if value > 0 else "legit",
        )
        for name, value in ranked
    ]


def _build_case(
    predictor: FraudPredictor, case: dict, threshold: float, lang: str = "es"
) -> ExampleCase:
    features = {k: v for k, v in case.items() if k not in NON_FEATURE_KEYS}
    feature_order = list(predictor.model.feature_names_in_)
    df = pd.DataFrame([features])[feature_order]
    probability = float(predictor.model.predict_proba(df)[0, 1])
    # verdict es un enum interno estable ("fraude"/"legítimo"); el frontend
    # mapea su texto visible. No se localiza aquí para no romper esa lógica.
    verdict = "fraude" if probability >= threshold else "legítimo"

    labels = LABEL_DISPLAY.get(lang, LABEL_DISPLAY["es"])
    raw_label = case.get("label", "")
    label = labels.get(raw_label, raw_label or DEFAULT_CASE_LABEL.get(lang, "Caso"))

    key_features = [
        KeyFeature(name=name, value=_format(features[name], lang))
        for name in KEY_FEATURE_NAMES
        if name in features
    ]
    top_reasons = _top_reasons(predictor, df, n=3)

    return ExampleCase(
        label=label,
        probability=probability,
        verdict=verdict,
        key_features=key_features,
        top_reasons=top_reasons,
    )


@router.get("/examples", response_model=ExampleResponse)
def examples(
    predictor: FraudPredictor = Depends(get_prediction),
    lang: str = Query("es", pattern="^(es|en)$"),
):
    threshold = float(predictor.threshold)
    cases = [
        _build_case(predictor, case, threshold, lang) for case in predictor.examples
    ]
    return ExampleResponse(cases=cases)
