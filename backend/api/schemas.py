from pydantic import BaseModel, Field


class PredictionsRequest(BaseModel):
    features: dict[str, float | int | str] = Field(
        ...,
        description=(
            "Mapping of all 30 model features to their raw values. "
            "Categorical features (payment_type, employment_status, "
            "housing_status, source, device_os) are sent as strings."
        ),
    )


class PredictionResponse(BaseModel):
    probability: float = Field(..., ge=0.00, le=1.0)
    label: int = Field(..., ge=0, le=1)
    threshold: float = Field(..., ge=0.0, le=1.0)


class MetricsResponse(BaseModel):
    auc_roc_baseline: float
    auc_pr_baseline: float
    auc_roc_final: float
    auc_pr_final: float
    best_params: dict
    class_ratio: float


class ShapResponse(BaseModel):
    shap_values: list[list[float]]
    feature_names: list[str]
    base_value: float


class PredictionRow(BaseModel):
    y_true: int
    y_prob: float


class PredictionsResponses(BaseModel):
    rows: list[PredictionRow]


class KeyFeature(BaseModel):
    name: str
    value: str


class ReasonItem(BaseModel):
    feature: str
    contribution: float
    direction: str  # "fraud" | "legit"


class ExampleCase(BaseModel):
    label: str
    probability: float = Field(..., ge=0.0, le=1.0)
    verdict: str
    key_features: list[KeyFeature]
    top_reasons: list[ReasonItem]


class ExampleResponse(BaseModel):
    cases: list[ExampleCase]
