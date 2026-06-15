# fraud-detection

![Python](https://img.shields.io/badge/python-3.12-blue) ![XGBoost](https://img.shields.io/badge/XGBoost-2.x-orange) ![FastAPI](https://img.shields.io/badge/FastAPI-0.x-009688) ![Astro](https://img.shields.io/badge/Astro-5.x-BC52EE) ![Docker](https://img.shields.io/badge/Docker-ready-2496ED) ![Railway](https://img.shields.io/badge/Railway-deployed-0B0D0E) [![CI](https://github.com/EduardoRdgzA/fraud-detection/actions/workflows/ci.yml/badge.svg)](https://github.com/EduardoRdgzA/fraud-detection/actions/workflows/ci.yml) ![License](https://img.shields.io/badge/license-MIT-green)

> **Real-time fraud scoring on 1M bank transactions.**
> XGBoost trained on BAF NeurIPS 2022, served via FastAPI, with an Astro static frontend, packaged as a single Docker container and deployed on Railway.

**[Live Demo](https://fraud-detection.eravila.dev)** · [API Docs](https://fraud-detection.eravila.dev/docs) · [Technical Memo](https://fraud-detection.eravila.dev/memo.pdf) · [Notebook](notebooks/01_eda_and_training.ipynb)

---

## Live Demo


| Service  | URL                                                              |
| -------- | ---------------------------------------------------------------- |
| Frontend | [https://fraud-detection.eravila.dev](https://fraud-detection.eravila.dev)           |
| API      | [https://fraud-detection.eravila.dev/api](https://fraud-detection.eravila.dev/api)   |
| API Docs | [https://fraud-detection.eravila.dev/docs](https://fraud-detection.eravila.dev/docs) |


## Architecture

A single Docker container serves both the REST API (`/api/*`) and the static Astro build (`/*`) from the same origin via uvicorn. Model artifacts are produced offline in the notebook and loaded into memory once at startup.

```
┌─────────────────────────────────────────────────────┐
│                  Google Colab (GPU)                  │
│         notebooks/01_eda_and_training.ipynb          │
│   XGBoost + Optuna  →  model.pkl, threshold.pkl, …   │
└───────────────────────┬─────────────────────────────┘
                        │ artifacts
                        ▼
┌─────────────────────────────────────────────────────┐
│                   backend/models/                    │
│   model.pkl · threshold.pkl · metrics.json           │
│   predictions.parquet · shap_sample.pkl              │
│   example_cases.json                                 │
└───────────────────────┬─────────────────────────────┘
                        │ loaded at startup
                        ▼
┌─────────────────────────────────────────────────────┐
│          Docker mono-container (uvicorn)             │
│                                                      │
│   FastAPI  ──  GET  /api/health   GET /api/metrics   │
│                POST /api/predict  GET /api/shap      │
│                GET  /api/predictions  /api/examples  │
│                                                      │
│   StaticFiles  ──  GET /*  →  Astro static build     │
└───────────────────────┬─────────────────────────────┘
                        │
                  ┌─────┴──────┐
                  │  Railway   │
                  │ 1 service  │
                  │   fraud-   │
                  │ detection. │
                  │ eravila.dev│
                  └────────────┘
```

## Project Structure

```
fraud-detection/
├── backend/
│   ├── api/
│   │   ├── routers/
│   │   │   ├── health.py          # GET  /api/health
│   │   │   ├── metrics.py         # GET  /api/metrics
│   │   │   ├── predict.py         # POST /api/predict  + get_prediction dependency
│   │   │   ├── predictions.py     # GET  /api/predictions
│   │   │   ├── examples.py        # GET  /api/examples
│   │   │   └── shap.py            # GET  /api/shap
│   │   ├── main.py                # FastAPI app + CORS + StaticFiles mount
│   │   └── schemas.py             # Pydantic v2 — 30-feature validation
│   ├── models/                    # artifacts serialized from notebook
│   │   ├── model.pkl              # sklearn Pipeline (ColumnTransformer + XGBoost)
│   │   ├── threshold.pkl          # decision threshold
│   │   ├── metrics.json           # eval metrics
│   │   ├── predictions.parquet    # scored test set
│   │   ├── shap_sample.pkl        # pre-computed SHAP values
│   │   └── example_cases.json     # demo cases for frontend
│   ├── src/
│   │   └── predictor.py           # singleton FraudPredictor
│   └── pyproject.toml             # Poetry, Python ^3.12
├── frontend/
│   ├── src/
│   │   ├── sections/             # Hero, Context, Metrics, Behavior, Shap, Demo, Resources
│   │   ├── layouts/              # Base.astro (Plotly CDN, dark theme)
│   │   ├── lib/                  # api.ts, curves.ts, plotly-theme.ts
│   │   ├── styles/
│   │   └── pages/
│   │       └── index.astro        # mono-scroll page
│   ├── public/
│   ├── astro.config.mjs
│   └── package.json
├── notebooks/
│   └── 01_eda_and_training.ipynb  # full ML pipeline — source of truth
├── docs/
│   └── memo.qmd                   # technical memo (Quarto → PDF)
├── Dockerfile                     # multi-stage: Node build → Python install → runtime
├── docker-compose.yml
└── .github/
    └── workflows/
        └── ci.yml
```

## Stack


| Layer            | Technology                                   |
| ---------------- | -------------------------------------------- |
| Model training   | XGBoost · scikit-learn · Optuna · SHAP       |
| Backend          | FastAPI · Pydantic v2 · Poetry · Python 3.12 |
| Frontend         | Astro · TypeScript · Plotly.js               |
| Containerization | Docker (multi-stage) · Docker Compose        |
| Cloud            | Railway                                      |
| CI/CD            | GitHub Actions                               |
| Docs             | Quarto                                       |


## Local Setup

Requires Docker and Docker Compose. Model artifacts (`backend/models/`) must already exist before starting — they are generated by running the full notebook in Colab.

**Step 1 — Clone:**

```bash
git clone https://github.com/EduardoRdgzA/fraud-detection.git
cd fraud-detection
```

**Step 2 — Run the mono-container:**

```bash
docker compose up app --build
```

That is all that is needed. The Astro build is already baked into the image, so the single container serves everything at one origin — no separate frontend step:

- Frontend: `http://localhost:8000`
- API: `http://localhost:8000/api`
- API Docs: `http://localhost:8000/docs`

> [!TIP]
> **Frontend hot-reload (dev only).** To iterate on the Astro app with live reload, run the backend in Docker and Astro on the host. Not required to run the service.
>
> ```bash
> docker compose up app -d        # API at :8000
> cd frontend && npm install && npm run dev   # Astro at :4321, proxies /api → :8000
> ```

> [!NOTE]
> `ALLOWED_ORIGINS` is optional and defaults to `["*"]` (frontend and API share the same origin in production). To restrict it, set it as a JSON list, e.g. `ALLOWED_ORIGINS='["http://localhost:4321"]'`, via the environment or a `backend/.env` file.

## Deployment

Railway builds the root `Dockerfile` and runs the resulting mono-container as a single service:

- One service serves both the API and the static frontend from the same origin.
- The custom domain `fraud-detection.eravila.dev` points to the service.
- Environment variables are configured via the Railway dashboard (not committed in `.env`).

CI workflow (`ci.yml`) runs on every push and pull request to `main`: a backend smoke test (loads the model and predictor), an Astro build, and a full mono-container Docker build. Deployment itself is handled by Railway's git integration, not by GitHub Actions.

## API Reference


| Method | Endpoint           | Description                               |
| ------ | ------------------ | ----------------------------------------- |
| `GET`  | `/api/health`      | Service health check                      |
| `POST` | `/api/predict`     | Fraud prediction for a single transaction |
| `GET`  | `/api/metrics`     | Model evaluation metrics                  |
| `GET`  | `/api/shap`        | Global SHAP values (pre-computed)         |
| `GET`  | `/api/predictions` | Scored holdout set (`y_true`, `y_prob`)   |
| `GET`  | `/api/examples`    | Example transactions re-scored live       |


Full schema available at `/docs` (Swagger UI).

## Related Resources

- [Live demo](https://fraud-detection.eravila.dev)
- [Technical memo (PDF)](https://fraud-detection.eravila.dev/memo.pdf) — design decisions, metrics, SHAP analysis
- [Training notebook](notebooks/01_eda_and_training.ipynb) — EDA, XGBoost + Optuna, SHAP
- [BAF NeurIPS 2022 dataset](https://www.kaggle.com/datasets/sgpjesus/bank-account-fraud-dataset-neurips-2022)
- [BAF paper](https://arxiv.org/abs/2211.13358)

## AI Assistance

This project was built with AI assistance for specific layers. The boundary is explicit:

**AI-assisted (Claude):**

- DevOps scaffolding: `Dockerfile`, `docker-compose.yml`, GitHub Actions workflow.
- Backend boilerplate: FastAPI app structure, Pydantic schemas, Poetry setup.
- Frontend: Astro landing structure, sections, client-side fetch and Plotly rendering.

**Built independently:**

- All ML work in `notebooks/01_eda_and_training.ipynb`: exploratory data analysis of the 1M-transaction BAF dataset, characterization of the ~1.1% positive class and the resulting 90:1 imbalance, and the choice of AUC-PR over accuracy or AUC-ROC as the primary metric given that imbalance.
- Feature engineering and preprocessing design: handling of the 25 numeric and 5 categorical columns through the `ColumnTransformer`, and the decision to treat `-1` as XGBoost's implicit missing category rather than imputing it.
- Model selection and tuning: the XGBoost configuration, `scale_pos_weight=90` to counter the imbalance, the Optuna search over hyperparameters (AUC-PR 0.124 → 0.180), and the explicit selection of the decision threshold serialized to `threshold.pkl`.
- Explainability and artifact production: the SHAP analysis, and the serialization of every artifact consumed by the API (`model.pkl`, `threshold.pkl`, `metrics.json`, `predictions.parquet`, `shap_sample.pkl`, `example_cases.json`).
- The technical memo (`docs/memo.qmd`) was written by the author, documenting and justifying each of the modeling decisions above.
- Every technical decision in the notebook was made, validated, and reasoned about by the author; the notebook is the source of truth for the modeling work.

AI was used as a construction tool for infrastructure and frontend — layers outside the core scope of this project. The ML work in the notebook was built and reasoned about independently; that notebook is the source of truth for every modeling decision.

## License

MIT License — see [LICENSE](LICENSE) for details.