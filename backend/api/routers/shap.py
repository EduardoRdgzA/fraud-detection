from fastapi import APIRouter, Depends
from api.schemas import ShapResponse
from api.routers.predict import get_prediction
from src.predictor import FraudPredictor

router = APIRouter()

@router.get("/shap", response_model=ShapResponse)
def shap(predictor: FraudPredictor = Depends(get_prediction)):
    data = predictor.shap_sample
    return ShapResponse(
        shap_values=data["shap_values"].tolist(),
        feature_names=data["feature_names"],
        base_value=float(data["base_values"][0]),
    )