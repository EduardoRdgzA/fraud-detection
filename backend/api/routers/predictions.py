from fastapi import APIRouter, Depends
from api.schemas import PredictionsResponses, PredictionRow
from api.routers.predict import get_prediction
from src.predictor import FraudPredictor

router = APIRouter()

@router.get("/predictions", response_model=PredictionsResponses)
def predictions(predictor: FraudPredictor = Depends(get_prediction)):
    rows = [
        PredictionRow(y_true=int(row.y_test), y_prob=float(row.y_prob))
        for row in predictor.predictions.itertuples()
    ]

    return PredictionsResponses(rows=rows)

