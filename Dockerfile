FROM node:22 AS frontend

WORKDIR /build

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./

ENV VITE_API_BASE_URL=
RUN npm run build


FROM python:3.12-slim

WORKDIR /srv

ENV PYTHONPATH=/srv/backend
ENV PYTHONUNBUFFERED=1

RUN pip install --no-cache-dir fastapi uvicorn httpx

COPY backend/app ./backend/app
COPY deploy.py .

COPY --from=frontend /build/dist ./frontend/dist

RUN mkdir -p backend/data/schedules/regular \
    backend/data/schedules/session

EXPOSE 10000

CMD ["sh", "-c", "python -m app.jobs.scheduler & exec uvicorn deploy:app --host 0.0.0.0 --port ${PORT:-10000}"]