# AGENTS.md — bck-fa (FastAPI)

## Stack
- **Framework**: FastAPI + Pydantic v2 + `uvicorn[standard]`
- **Configuración obligatoria**: `DATABASE_URL` y `JWT_SECRET`; el startup debe fallar claramente si falta el secreto.
- **Puerto local**: `8001`; CORS conserva `http://localhost:5174` y suma `CORS_ALLOWED_ORIGINS`.
- **Entorno virtual**: `env/` (`.\env\Scripts\python.exe`)

## Estructura
- `main.py`: aplicación FastAPI (`app`) con el endpoint raíz `GET /` y el modelo `WelcomeResponse`.

## Convenciones y Skills
- Consultar las skills en `../.agents/skills/`: `fastapi`, `fastapi-patterns`, `fastapi-expert`, `security-fastapi`.
- Usar `Annotated[..., Depends(...)]` para parámetros y dependencias, y anotar tipos de retorno o modelos Pydantic (`BaseModel`) en los endpoints.
- Preferir `def` síncrono por defecto salvo que toda la lógica interna sea compatible con `async`/`await` sin bloqueo.
- No usar `...` (Ellipsis) ni `RootModel` en modelos Pydantic o parámetros requeridos.
- Validar con `.\env\Scripts\python.exe -m unittest discover -s tests` después de cambios en la API.
