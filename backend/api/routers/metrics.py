from fastapi import APIRouter, Depends
from api.schemas import MetricsResponse
from api.routers.predict import get_prediction
from src.predictor import FraudPredictor

router = APIRouter()

@router.get("/metrics", response_model=MetricsResponse)
def metrics(predictor: FraudPredictor = Depends(get_prediction)):
    m = predictor.metrics
    return MetricsResponse(
        auc_roc_baseline=m["baseline"]["auc_roc"],
        auc_pr_baseline=m["baseline"]["auc_pr"],
        auc_roc_final=m["final"]["auc_roc"],
        auc_pr_final=m["final"]["auc_pr"],
        best_params=m["best_params"],
        class_ratio=m["dataset"]["imbalance_ratio"],
    )