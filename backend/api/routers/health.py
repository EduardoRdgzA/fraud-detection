from fastapi import APIRouter, Depends
from api.routers.predict import get_prediction
from src.predictor import FraudPredictor

router = APIRouter()

@router.get("/health")
def health(predictor: FraudPredictor = Depends(get_prediction)):
    return {
        "status": "ok",
        "model": "loaded",
        "threshold": predictor.threshold
    }