import logging
import time
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic_settings import BaseSettings

from src.predictor import FraudPredictor
from api.routers import predict, metrics, shap, predictions, examples, health


class Settings(BaseSettings):
    # Frontend y API comparten origen en producción, así que el wildcard es
    # un default seguro. Se puede restringir por entorno con ALLOWED_ORIGINS.
    allowed_origins: list[str] = ["*"]

    class Config:
        env_file = ".env"


BASE_DIR = Path(__file__).parent.parent
MODELS_DIR = BASE_DIR / "models"
STATIC_DIR = BASE_DIR / "dist"

settings = Settings()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
    datefmt="%Y-%m-%dT%H:%M:%S",
)
log = logging.getLogger("fraud")

app = FastAPI(
    title="Fraud Detection API",
    version="1.0.0",
)

predictor = FraudPredictor(models_dir=MODELS_DIR)

# No se usan cookies/credenciales; allow_credentials debe ser False para que
# el wildcard "*" sea válido (los navegadores rechazan "*" + credentials).
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
    allow_credentials=False,
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    # Cualquier error no previsto se loguea con traza en el servidor pero el
    # cliente recibe un JSON limpio sin stacktrace.
    log.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )


@app.middleware("http")
async def access_log(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start) * 1000
    log.info(
        "%s %s -> %s in %.1fms",
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


app.include_router(predict.router, prefix="/api")
app.include_router(metrics.router, prefix="/api")
app.include_router(shap.router, prefix="/api")
app.include_router(predictions.router, prefix="/api")
app.include_router(examples.router, prefix="/api")
app.include_router(health.router, prefix="/api")

if STATIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
