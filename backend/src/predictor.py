import json
import pickle
import pandas as pd
from pathlib import Path


class FraudPredictor:

    def __init__(self, models_dir: Path) -> None:
        model_path = models_dir / "model.pkl"
        threshold_path = models_dir / "threshold.pkl"
        metrics_path = models_dir / "metrics.json"
        shap_sample_path = models_dir / "shap_sample.pkl"
        predictions_path = models_dir / "predictions.parquet"
        example_cases_path = models_dir / "example_cases.json"

        # Falla claro y temprano si falta un artefacto: la carga es eager en
        # import-time (api/main.py), así que un artefacto ausente debe abortar
        # el arranque con un mensaje legible, no un stacktrace de pickle.
        required = [
            model_path,
            threshold_path,
            metrics_path,
            shap_sample_path,
            predictions_path,
            example_cases_path,
        ]
        missing = [p.name for p in required if not p.is_file()]
        if missing:
            raise FileNotFoundError(
                f"Missing model artifacts in {models_dir}: {', '.join(missing)}"
            )

        with open(model_path, "rb") as f:
            self.model = pickle.load(f)

        with open(threshold_path, "rb") as f:
            self.threshold = pickle.load(f)

        with open(metrics_path) as f:
            self.metrics = json.load(f)

        with open(shap_sample_path, "rb") as f:
            self.shap_sample = pickle.load(f)

        self.predictions = pd.read_parquet(predictions_path)

        with open(example_cases_path) as f:
            self.examples = json.load(f)

    def predict(self, features: dict) -> dict:
        feature_order = list(self.model.feature_names_in_)
        missing = [c for c in feature_order if c not in features]
        if missing:
            raise ValueError(f"Missing required features: {missing}")

        df = pd.DataFrame([features])[feature_order]
        try:
            prob = float(self.model.predict_proba(df)[0, 1])
        except (ValueError, TypeError, KeyError) as e:
            # Valores inválidos para el pipeline (tipos/categorías) se traducen
            # a ValueError para que el router los devuelva como 422, no 500.
            raise ValueError(f"Invalid feature values for prediction: {e}") from e
        label = int(prob >= self.threshold)
        return {
            'probability': prob,
            'label': label,
            'threshold': float(self.threshold),
        }