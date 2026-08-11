# Deploy del backend (DEMO) a Railway

Despliega SOLO la API Django (`core/`) en Railway con Postgres gestionada.
El front (`ui/`) va aparte (Vercel) y **no** se construye en Railway.

## Cómo se construye (IMPORTANTE — leer antes)
Railway usa el **`Dockerfile` de la RAÍZ del repo** (backend-only). Para que funcione:

> **Railway → Settings del servicio → Root Directory = `/` (raíz, vacío). NO `core`.**

Por qué: el `Dockerfile` de raíz copia `core/` (contexto = raíz). Si Root Directory queda en `core`,
Railway agarra `core/Dockerfile` (multi-stage, construye el front y espera contexto de raíz) y falla
con `"/ui": not found`. El `core/Dockerfile` se mantiene **solo** para el docker-compose de desarrollo.

- Builder: **Dockerfile** (lo fija `railway.json` de la raíz; Root Directory=raíz hace que Railway lo lea).
- `migrate` + `collectstatic` corren en el arranque del contenedor (CMD del Dockerfile), con el env de
  runtime (`DEBUG=False`) → WhiteNoise sirve el manifest de estáticos. Después arranca gunicorn.

## Paso a paso

### 1. Base
1. Proyecto en Railway → Add → **Database → PostgreSQL** (servicio `Postgres`, vars `PGHOST/PGPORT/...`).

### 2. Servicio Django
2. Add → **GitHub Repo** (este repo, rama `main`).
3. **Settings → Root Directory = `/`** (raíz). ← el cambio clave del fix.
4. Builder: se detecta Dockerfile automáticamente (lo confirma `railway.json`).

### 3. Variables de entorno (ver `.env.railway.example`)
Obligatorias:
- `SECRET_KEY` (fuerte, nueva).
- `DEBUG=False`.
- `ALLOWED_HOSTS` = dominio del servicio (`<svc>.up.railway.app`).
- `DB_HOST=${{Postgres.PGHOST}}`, `DB_PORT=${{Postgres.PGPORT}}`, `DB_NAME=${{Postgres.PGDATABASE}}`,
  `DB_USER=${{Postgres.PGUSER}}`, `DB_PASSWORD=${{Postgres.PGPASSWORD}}`.
- `DB_SSLMODE=require` (ver gotcha).
- `SCRAPER_TRIGGER_ENABLED=False` (neutraliza el botón "Ejecutar" sin Celery).
- `DEMO_PASSWORD` (y opcional `DEMO_USERNAME/EMAIL/CREDITS`).

### 4. Deploy y seed
5. Deploy. El contenedor corre migrate + collectstatic y levanta gunicorn.
6. Verificar: `GET https://<svc>.up.railway.app/api/platform/config/` → 200 (sin token).
7. Seed inicial (una vez): `railway run python manage.py seed_demo`
   (idempotente; `--fresh` borra y recrea). Reset: `railway run python manage.py reset_demo`.

### 5. Front (Vercel)
8. El front usa `baseURL = '/api'` (mismo origen). En Vercel, rutear `/api` → API de Railway
   (rewrite en `vercel.json`). CORS del back ya está abierto (`CORS_ALLOW_ALL_ORIGINS=True`).

## DEBUG=False — qué se activa (verificado en `core/config/settings.py`)
- `SECURE_PROXY_SSL_HEADER`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE = True` → OK tras el proxy HTTPS de Railway.
- `STATICFILES_STORAGE = whitenoise CompressedManifestStaticFilesStorage` → requiere `collectstatic` (lo hace el CMD).
- DB: se agrega `sslmode` (default `require`) cuando `not DEBUG` y host != `db`.
- `CSRF_TRUSTED_ORIGINS` se autocompleta con `https://<host>` por cada `ALLOWED_HOSTS` ≠ '*'.

## Gotchas
- **DB SSL**: si `migrate` falla por SSL en la red privada de Railway → `DB_SSLMODE=disable`.
- **ALLOWED_HOSTS**: con `*` arranca pero es inseguro; poné el dominio real.
- **Front build (Vercel)**: `npm run build` del front todavía tiene errores de tipo (`tsc`) preexistentes;
  eso es scope del front, no de este deploy.

## Archivos del deploy (en el repo)
- `Dockerfile` (raíz) — backend-only para Railway.
- `railway.json` (raíz) — builder=DOCKERFILE.
- `core/Dockerfile` — multi-stage, **solo** para docker-compose de desarrollo (no lo usa Railway).

## Comandos útiles (Railway CLI)
```
railway run python manage.py migrate --no-input
railway run python manage.py seed_demo
railway run python manage.py reset_demo
railway logs
```
