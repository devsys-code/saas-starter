# bck-fa — FastAPI Backend

Backend REST con FastAPI, SQLAlchemy, Alembic y PostgreSQL. Las dependencias se fijan en `requirements.txt`.

## Configuración local

```powershell
py -m venv env
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Configura `DATABASE_URL` con una base de datos PostgreSQL local y establece `JWT_SECRET` antes de iniciar la aplicación. La aplicación falla durante el startup si falta el secreto. `CORS_ALLOWED_ORIGINS` acepta orígenes adicionales separados por comas; `http://localhost:5174` permanece permitido para `frt-vu`.

## Migraciones, seed y ejecución

```powershell
alembic upgrade head
python -m mod.sed.seed
uvicorn main:app --reload --port 8001
```

## API

- `GET /`: bienvenida
- `GET /api/docs`: Swagger UI
- `GET /api/redoc`: ReDoc
- `GET /api/openapi.json`: esquema OpenAPI
- Rutas del API bajo `/api`; las rutas CRUD terminan en `/`.

## Tests

```powershell
python -m unittest discover -s tests
```
