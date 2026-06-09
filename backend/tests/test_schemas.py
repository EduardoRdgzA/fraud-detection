"""Pure Pydantic validation — fast, no model loading."""
import pytest
from pydantic import ValidationError

from api.schemas import PredictionsRequest, PredictionResponse, MetricsResponse


def test_request_accepts_mixed_feature_dict():
    req = PredictionsRequest(features={"income": 0.3, "customer_age": 40, "payment_type": "AC"})
    assert req.features["payment_type"] == "AC"
    assert req.features["customer_age"] == 40


def test_request_rejects_list():
    # The old (broken) contract was list[float]; a list must now be rejected.
    with pytest.raises(ValidationError):
        PredictionsRequest(features=[0.1, 0.2, 0.3])


def test_request_requires_features():
    with pytest.raises(ValidationError):
        PredictionsRequest()


def test_response_valid():
    r = PredictionResponse(probability=0.42, label=0, threshold=0.5)
    assert r.label == 0
    assert r.probability == 0.42


def test_response_rejects_probability_out_of_range():
    with pytest.raises(ValidationError):
        PredictionResponse(probability=1.5, label=1, threshold=0.5)


def test_response_rejects_label_out_of_range():
    with pytest.raises(ValidationError):
        PredictionResponse(probability=0.5, label=2, threshold=0.5)


def test_metrics_response_requires_all_fields():
    with pytest.raises(ValidationError):
        MetricsResponse(auc_roc_baseline=0.8)
