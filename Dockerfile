# Dockerfile (raíz del repo) — BACKEND ONLY, exclusivo para Railway.
#
# Railway debe usar ESTE Dockerfile con Root Directory = "/" (raíz del repo), de modo que el
# contexto de build sea la raíz y pueda copiar core/. Construye SOLO la API Django; el front
# (ui/) NO se construye acá (va a Vercel).
#
# NOTA: core/Dockerfile (multi-stage, construye ui + backend) NO se toca: lo usa el
# docker-compose de desarrollo local (context: . / dockerfile: ./core/Dockerfile).

FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Dependencias del backend (contexto = raíz del repo → path core/requirements.txt)
COPY core/requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Código del backend
COPY core/ /app/

# Prompts del pipeline de IA (scraper_chat.md, ai_enrichment.md, query_optimization.md)
COPY prompts/ /prompts/

EXPOSE 8000

# migrate + collectstatic corren en el contenedor web con el env de runtime (DEBUG=False),
# para que WhiteNoise genere/sirva el manifest de estáticos. Luego arranca gunicorn.
CMD ["sh", "-c", "python manage.py migrate --no-input && python manage.py collectstatic --no-input && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 3 --timeout 120"]
