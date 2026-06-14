# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Fraud detection demo serving a pre-trained scikit-learn `Pipeline` (ColumnTransformer + XGBClassifier) over the BAF NeurIPS 2022 dataset (1M bank transactions, 30 features, ~1.1% positive class). Single mono-container deploy: FastAPI exposes the API on `/api/*` and serves the Astro static landing on `/*`.

Modeling decisions (`scale_pos_weight=90`, `-1` treated as XGBoost's implicit missing category, etc.) are documented in `docs/memo.qmd`. The training notebook lives in `notebooks/01_eda_and_training.ipynb`; the `.dev/` folder is gitignored scratch space.

## Common Commands

Run the whole landing locally:
```bash
docker compose up app --build
# → http://localhost:8000
```

Iterate on the frontend with hot-reload (Astro outside Docker, backend inside):
```bash
docker compose up app -d           # API + already-built landing at :8000
cd frontend && npm run dev         # Astro dev server at :4321 with proxy /api → :8000
```

Build standalone:
```bash
docker build -t fraud-detection .  # multi-stage: Node build → Python install → runtime
```

Render the technical memo (from `docs/`). There are two versions — Spanish (`memo.qmd` → `frontend/public/memo.pdf`) and US English B2 (`memo.en.qmd` → `frontend/public/memo-en.pdf`):
```bash
quarto render memo.qmd     && cp _output/memo.pdf    ../frontend/public/memo.pdf
quarto render memo.en.qmd  && cp _output/memo.en.pdf ../frontend/public/memo-en.pdf
```
Keep both in sync when the memo content changes. The embedded figures come from the notebook (language-neutral charts), so the notebook itself stays bilingual-agnostic.

After regenerating model artifacts in the notebook, also re-export `sweetviz_report.html` and copy it to `frontend/public/sweetviz.html` so the EDA card on the landing keeps working.

## Architecture

### Mono-contained: FastAPI serves API + static frontend

`backend/api/main.py` instantiates a single `FraudPredictor` (`backend/src/predictor.py`) at import time, which eagerly loads every artifact from `backend/models/` into memory:

- `model.pkl` — sklearn `Pipeline` (ColumnTransformer for 25 numeric + 5 categorical cols → XGBClassifier). Accepts a DataFrame with raw values (including string categoricals).
- `threshold.pkl` — decision threshold
- `metrics.json` — nested structure `{baseline, final, best_params, dataset}` flattened by `routers/metrics.py` to match `MetricsResponse`
- `shap_sample.pkl` — `{X_test_sample, y_sample, shap_values, base_values, feature_names}` for `/api/shap`
- `predictions.parquet` — held-out predictions (`y_test`, `y_prob`) for `/api/predictions`, mapped to `y_true` in the router to match the contract
- `example_cases.json` — 3 raw cases (with string categoricals) re-predicted live by `routers/examples.py`

Routers under `backend/api/routers/` (`predict`, `metrics`, `shap`, `predictions`, `examples`, `health`) are all registered with prefix `/api` in `main.py`. They reuse the singleton predictor via `Depends(get_prediction)` defined in `predict.py`. **When adding a new endpoint, import `get_prediction` from `api.routers.predict` rather than re-instantiating the predictor** — model load is expensive and the artifacts are read-only.

After all routers, `main.py` mounts `StaticFiles(directory=BASE_DIR/"dist", html=True)` on `/` to serve the Astro build (only present when running the mono-container, not in pure backend dev).

A small access-log middleware writes `METHOD PATH -> STATUS in X.Yms` for every request.

### Frontend: Astro landing with client-side fetch + Plotly

`frontend/src/pages/index.astro` (Spanish, `/`) and `frontend/src/pages/en/index.astro` (English, `/en/`) both compose the same sections — `Hero`, `Context`, `Metrics`, `Behavior`, `Shap`, `Demo`, `Resources` — passing a `lang` prop. Each section is a `.astro` file under `src/sections/` with optional inline `<script>` that fetches from `/api/*` and renders via Plotly.js (loaded from CDN in `Base.astro`).

**i18n** (routes-based, Spanish is the default/canonical):
- All copy lives in `src/i18n/ui.ts` — a nested `ui.{es,en}` dictionary plus helpers `getUi(lang)` and `langFromDocument()`. Strings that interpolate runtime values (e.g. the confusion-matrix insight) are stored as **functions**. Server (`.astro` frontmatter) reads `getUi(lang)`; client `<script>` blocks resolve the language at runtime via `langFromDocument()` (reads `<html lang>`), since they can't receive props.
- `Base.astro` takes `lang` → sets `<html lang>`, `og:locale`, localized `<title>`/description, and `hreflang` alternates (`/`, `/en/`, `x-default`). `LanguageToggle.astro` (globe, top-right) links to the opposite route; `BackToProfile.astro` also takes `lang`.
- Feature display names: `src/lib/feature-labels.ts` has ES + EN maps; `labelFor(name, lang)`.
- The `/api/examples` endpoint takes `?lang=es|en` (localized case labels + bool display); `verdict` stays a stable internal enum (`fraude`/`legítimo`) that the frontend maps to display text. `fetchExamples(lang)` in `api.ts` passes it.
- The memo download link (Hero CTA + Resources card) is language-aware: `/memo.pdf` on ES, `/memo-en.pdf` on EN.
- The notebook keeps its Spanish prose (intentionally not translated); only the memo has an English version.

Shared client logic lives in `src/lib/`:
- `api.ts` — typed fetchers for each endpoint
- `curves.ts` — JS implementations of ROC, PR, and confusion-matrix calculations from `(y_true, y_prob)` rows (avoids transferring sklearn to the browser)
- `plotly-theme.ts` — shared dark layout + config

Public assets in `frontend/public/`:
- `jonakoh-_-qY-XlCf9Zs4-unsplash.jpg` — hero image (Unsplash, free license)
- `memo.pdf` — copy of `docs/_output/memo.pdf` (Spanish)
- `memo-en.pdf` — copy of `docs/_output/memo.en.pdf` (English)
- `sweetviz.html` — copy of the EDA report generated in the notebook
- `og.png` — social card; **rasterized in Spanish** and shared by both locales (regenerate from `og-card.html` if a per-language card is ever needed)

### Docker

Single `Dockerfile` at the repo root with three stages:
1. `node:22-slim` — `npm ci` + `npm run build` of the Astro app
2. `python:3.12-slim` — `poetry install --only main`
3. `python:3.12-slim` runtime — copies `site-packages` from stage 2, backend code + `models/` from the repo, and the `dist/` from stage 1. Runs `uvicorn api.main:app --host 0.0.0.0 --port 8000`.

`docker-compose.yml` has a single `app` service pointing at this Dockerfile — used both for local "see the landing" and as the deploy target.

CORS is open (`allowed_origins=["*"]`) because frontend and API share the same origin in production.
