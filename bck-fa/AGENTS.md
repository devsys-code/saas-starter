# AGENTS.md — bck-fa (FastAPI)

## Stack
- **Framework**: FastAPI (`fastapi[standard]`) + Pydantic v2 + Uvicorn
- **Entorno virtual**: `env/` (`.\env\Scripts\python.exe`)

## Estructura
- `main.py`: aplicación FastAPI (`app`) con el endpoint raíz `GET /` y el modelo `WelcomeResponse`.

## Convenciones y Skills
- Consultar las skills en `../.agents/skills/`: `fastapi`, `fastapi-patterns`, `fastapi-expert`, `security-fastapi`.
- Usar `Annotated[..., Depends(...)]` para parámetros y dependencias, y anotar tipos de retorno o modelos Pydantic (`BaseModel`) en los endpoints.
- Preferir `def` síncrono por defecto salvo que toda la lógica interna sea compatible con `async`/`await` sin bloqueo.
- No usar `...` (Ellipsis) ni `RootModel` en modelos Pydantic o parámetros requeridos.
