# AGENTS.md — bck-dj (Django)

## Stack
- **Framework**: Django 6.1.4 + Django REST Framework 3.18.3
- **CORS**: `django-cors-headers`
- **OpenAPI / Swagger**: `drf-spectacular` 0.30.0
- **Dependencias**: `requirements.txt` con versiones fijadas y Gunicorn para producción.
- **Entorno virtual**: `env/` (`.\env\Scripts\python.exe`)

## Estructura
- `manage.py`: punto de entrada CLI de Django.
- `cnf/settings.py`: configuración principal (`rest_framework`, `corsheaders`, `drf_spectacular`).
- `cnf/urls.py`: rutas principales (`/`, `/admin/`, `/api/schema/`, `/api/docs/`, `/api/redoc/`).
- `cnf/views.py`: vistas DRF (`welcome_view`).

## Convenciones y Skills
- Consultar las skills en `../.agents/skills/`: `django-expert`, `django-drf`, `django-patterns`, `django-security`, `django-perf-review`.
- Separar serializers por operación (lectura / escritura) y usar `@extend_schema` / `@extend_schema_view` de `drf-spectacular`.
- Evitar consultas N+1 usando `select_related` y `prefetch_related` en `get_queryset()`.
- Verificar cambios con `.\env\Scripts\python.exe manage.py check`.
- El frontend emparejado es `frt-ng` (`http://localhost:4200`); mantener su origen local y los orígenes de producción de `CORS_ALLOWED_ORIGINS`.
