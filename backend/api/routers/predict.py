from fastapi import APIRouter, Depends, HTTPException
from api.schemas import PredictionsRequest, PredictionResponse
from src.predictor import FraudPredictor

router = APIRouter()

def get_prediction() -> FraudPredictor:
    from api.main import predictor
    return predictor

@router.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionsRequest, predictor: FraudPredictor = Depends(get_prediction)):
    try:
        result = predictor.predict(request.features)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    return PredictionResponse(**result)
