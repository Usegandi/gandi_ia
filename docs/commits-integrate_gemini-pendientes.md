# Commits pendientes de push — rama `integrate_gemini`

**Fecha:** 23 jun 2026  
**Base remota:** `origin/integrate_gemini`  
**Commits locales sin subir:** 29  
**Orden:** del más antiguo al más reciente (como aparecerán al hacer push)

---

## Resumen por área

| Área | Commits | Qué cubre |
|------|---------|-----------|
| UI / UX | 1–12, 14 | Sesiones, logo, dashboard, settings, paginación, filtros, cuenta |
| Plataforma (config global) | 4, 6, 9–10 | App `platform`, créditos por plan, paginación configurable |
| Limpieza de modelos | 13 | Elimina `topics` y `ScraperResult` legacy |
| Pipeline de scraping / IA | 15–29 | Enrichment, scoring, dedup, créditos, trigger, optimizer |

---

## Detalle commit por commit

### 1. `160c1a9` — crear nueva sesion y carteles lindos de confirmaciones

- Nuevo componente `ConfirmDialog` reutilizable en la UI.
- Flujo de **nueva sesión de búsqueda** mejorado en `ScraperSearchWorkspace`.
- Confirmaciones con diálogos en Jobs, Profiles y MilestoneTasks (en lugar de `window.confirm` u otros patrones viejos).
- Backend: pequeños ajustes en `search_session_service` y `session_views`.

---

### 2. `c49e34e` — logo arreglo

- Ajuste visual del logo en el `Sidebar`.

---

### 3. `ad7d785` — arreglo de dashboard

- Refactor del dashboard: `RecentJobs`, `StatsGrid`, `DashboardPage`.
- Selectors y views de profiles alineados con los datos que muestra el dashboard.

---

### 4. `2e401e7` — configuraciones generales y unificacion de frontend en puerto 80

**Commit grande — conviene revisar con calma.**

- Nueva app Django **`platform`**: modelo `PlatformConfig`, API REST, admin, defaults y tests.
- Configuración global editable (branding, textos, límites, etc.) consumida por el frontend vía `PlatformContext`.
- Nueva página **Settings** (staff) en la UI.
- Frontend unificado en **puerto 80** (`vite.config`, `docker-compose`).
- Integración en login, registro, scrapers, dashboard y chat.

---

### 5. `3c27806` — logo con nombre

- Componente `BrandLogo` (logo + nombre de marca).
- Usado en el sidebar.

---

### 6. `81e5c6c` — creditos configurables por plan

- `PlatformConfig` ahora define créditos por plan (migración `0002_platformconfig_plan_credits`).
- `user_service` asigna créditos según el plan al registrarse.
- UI de Settings para editar los créditos por plan.

---

### 7. `63a2b66` — logo lindo, foto de contacto y default image contact

- Campo **`avatar`** en el modelo `User` (migración + serializer + upload en views).
- Rediseño de **MyAccount** y **DashboardHeader** (foto de perfil, avatar por defecto).
- Tests de usuario actualizados.

---

### 8. `d4fc6c5` — logo clieckeable

- `BrandLogo` enlaza al home/dashboard.
- Ajustes en sidebar y navbar de landing.

---

### 9. `77118df` — paginacion de resultados

- Paginación configurable desde `PlatformConfig` (tamaño de página por defecto).
- Paginación en API de **JobResults** (`profiles/pagination.py`, views).
- UI paginada en **JobsPage** y **OpportunitiesPage**.
- Tests de paginación backend y frontend.

---

### 10. `fcbc190` — arreglo de paginacion

- Fix menor en admin/platform y `pagination.py` (límites y defaults).

---

### 11. `db4dcbd` — filtros mejorados

- Nuevo componente **`JobResultsFilters`** (filtros por score, estado, etc.).
- Selectors y views de profiles con soporte de filtros.
- JobsPage y OpportunitiesPage integran los filtros.
- Tests de filtros en paginación.

---

### 12. `6ca1785` — mejoras UI pagina de resultados

- Simplificación visual de `JobsPage` (menos ruido en la UI).

---

### 13. `376a3a5` — limpieza de modelos unused

**Breaking cleanup — revisar si algo externo usaba estas APIs.**

- Elimina app **`topics`** completa (modelos, views, urls, tests).
- Elimina modelo legacy **`ScraperResult`** (migración `0021_delete_scraperresult`).
- Migra tablas legacy de topics si existían en DB.
- Quita `topics` de `INSTALLED_APPS`.

---

### 14. `6ee96a4` — biografia editable

- El usuario puede editar su **biografía** desde MyAccount.

---

### 15. `3d49b34` — mejorar prompt, y contexto de la IA

- `build_lead_enrichment_text`: más contexto al enrichment (título, snippet, URL, config).
- Prompt `ai_enrichment.md` actualizado.
- `ingestion_service` pasa más datos al llamar a Gemini.
- Tests de enrichment ampliados.

---

### 16. `493cc2a` — normalizar company_area y localizacion

- Nuevo módulo **`scoring_heuristics.py`**: normalización de `company_area`, inferencia de ubicación desde snippet.
- `web_extractor`: deja de copiar `request.location` a cada resultado (`location=""` por defecto).
- Tests de heurísticas y web extractor.

---

### 17. `2a6ed59` — Añadir un umbral mínimo absoluto de puntuación junto con el percentil

- Campo **`min_match_score`** en `ScraperConfig` (default 55).
- `compute_effective_score_threshold()` combina percentil + piso absoluto.
- Configurable desde Settings de plataforma y API de scraper config.
- Tests de ingestion y scoring.

---

### 18. `b819969` — eliminar duplicados por `source_url` por usuario

- `normalize_source_url()` y dedup en `profiles/services.py`.
- Antes de gastar créditos/IA, se salta leads con URL ya importada para ese usuario.
- Tests de dedup e ingestion.

---

### 19. `41d6715` — Conservar los campos web en ScrapingResult

- Migración: campos `title`, `description`, `snippet`, `source_url`, etc. en **`ScrapingResult`**.
- `ingestion_service` persiste metadata web del scraper.
- Tests de webhook e ingestion.

---

### 20. `c7cbda8` — almacenar los metadatos de puntuación de IA en JobResult

- Campo JSON **`metadata`** en `JobResult` (migración `0007`).
- Guarda `ai_scores` y breakdown de `scoring` para debugging y UI futura.
- Tests dedicados.

---

### 21. `c492223` — Validar créditos antes de importación (skip sin cortar el batch)

- `user_has_sufficient_credits()` en `credit_service`.
- Si no hay créditos: **skip** del lead (no `break` del loop entero).
- Leads ordenados por score para priorizar los mejores con créditos limitados.
- Tests de ingestion con créditos agotados.

---

### 22. `872f523` — Chat: indicar pulsar «Ejecutar» (no simular inicio de job)

- Ajustes en `chat.py` para que el LLM no diga que lanzó la búsqueda.
- Tests de chat.
- **Nuevo doc:** `docs/core-pipeline-audit.md` (plan de mejoras del pipeline, commits 1–20).

---

### 23. `6443258` — mas explicito, no puede ejecutar busqueda

- Refuerzo del mensaje en `chat.py`: el asistente **no puede** ejecutar búsquedas.
- Simplificación de tests de chat.

---

### 24. `56cd489` — Actualizaciones por lotes de `ai_calls_made`

- Un solo `save()` de `ai_calls_made` al final del loop de scoring (menos writes a DB).
- Test que verifica el conteo batch.

---

### 25. `d5e1ba6` — Establecer `last_run_at` al completar el job

- `touch_config_last_run_at()` cuando termina ingestion/scoring.
- Refleja en UI cuándo se ejecutó por última vez una config.

---

### 26. `30c8e82` — Requerir config lista antes de trigger

- `trigger_scraping_job` usa **`is_search_config_ready()`**: role + location + 2+ keywords.
- Rechaza configs incompletas con error claro.
- Tests en `test_trigger_service`.

---

### 27. `04ad7c8` — Habilidades del perfil en enrichment y optimizer

- `build_profile_skills_context()` inyectado en prompts de enrichment, optimizer y chat.
- Prompts `ai_enrichment.md` y `query_optimization.md` actualizados.

---

### 28. `be921ea` — feat(scrapers): validate optimizer output and fallback safely

- Valida salida de Gemini en **`optimize_search_queries`**:
  - Rechaza preámbulos, markdown, respuestas vacías o sin términos de la config.
  - Fallback determinista: `role + keywords + location`.
- Funciones: `normalize_optimized_query`, `is_valid_optimized_query`, `resolve_optimized_search_query`, `build_fallback_search_query`.
- Tests en `test_ai_enrichment`.

---

### 29. `2d11f93` — Instrucciones de ejecución en `scraper_chat.md`

- Sección explícita en el prompt del chat:
  - Frases prohibidas (“estoy iniciando la búsqueda”, etc.).
  - Dirigir al botón **Ejecutar** abajo a la derecha.
  - Respuesta según `is_complete`.

---

## Cómo revisar

```bash
# Ver el rango completo
git log origin/integrate_gemini..HEAD --oneline

# Diff de un commit concreto
git show <hash>

# Diff acumulado de los 29 commits
git diff origin/integrate_gemini..HEAD --stat
```

## Migraciones nuevas (aplicar tras pull)

| App | Migración |
|-----|-----------|
| `platform` | `0001_initial`, `0002_platformconfig_plan_credits`, `0003_platformconfig_pagination` |
| `gandiusers` | `0004_user_avatar` |
| `scrapers` | `0021_delete_scraperresult`, `0022_scraperconfig_min_match_score`, `0023_scrapingresult_web_fields` |
| `profiles` | `0007_jobresult_metadata` |
| `common` | `0002_drop_legacy_topics_tables` |

## Notas para el reviewer

1. Los commits **4, 9, 13 y 15–29** son los de mayor impacto en backend/arquitectura.
2. El commit **13** elimina la app `topics` — verificar que no haya dependencias externas.
3. El pipeline de ingestion cambió bastante (commits 15–21): conviene probar un job end-to-end con pocos créditos.
4. El chat ya no debe “simular” ejecución; la acción real es el botón **Ejecutar** en `ScrapersPage`.
