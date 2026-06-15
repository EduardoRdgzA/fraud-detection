# Stage 1: build del frontend Astro ───────────────────────────
FROM node:22-slim AS frontend-builder

WORKDIR /frontend

COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci

COPY frontend/ ./

# Variables PUBLIC_* de Astro se hornean en build-time → deben existir antes
# del build. Railway/compose las inyectan como build args; los defaults apuntan
# al dominio de producción (eravila.dev) para que un build sin overrides hornee
# las URLs correctas.
ARG PUBLIC_PROFILE_URL="https://eravila.dev"
ENV PUBLIC_PROFILE_URL=$PUBLIC_PROFILE_URL
ARG PUBLIC_SITE_URL="https://fraud-detection.eravila.dev"
ENV PUBLIC_SITE_URL=$PUBLIC_SITE_URL

RUN npm run build


# Stage 2: install de dependencias Python ─────────────────────
FROM python:3.12-slim AS backend-builder

WORKDIR /app

ENV POETRY_VIRTUALENVS_CREATE=false \
    POETRY_NO_INTERACTION=1

RUN pip install --no-cache-dir poetry

COPY backend/pyproject.toml backend/poetry.lock ./
RUN poetry install --no-root --only main


# Stage 3: runtime ────────────────────────────────────────────
FROM python:3.12-slim AS runtime

WORKDIR /app

COPY --from=backend-builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=backend-builder /usr/local/bin /usr/local/bin

COPY backend/api/    ./api/
COPY backend/src/    ./src/
COPY backend/models/ ./models/

COPY --from=frontend-builder /frontend/dist ./dist

# ALLOWED_ORIGINS no se fija aquí: lo inyecta Railway/compose en runtime.
# El default seguro ("*") vive en api/main.py:Settings para arrancar sin la var.

EXPOSE 8000

# Railway inyecta $PORT en runtime; shell-form para expandirlo (fallback 8000 en local)
CMD uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-8000}
