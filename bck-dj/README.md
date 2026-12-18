# bck-dj — Django REST Framework Backend

Backend básico con Django, Django REST Framework, CORS (`django-cors-headers`) y documentación OpenAPI (`drf-spectacular`).

## Requisitos
- Python y PostgreSQL.
- Instala las dependencias fijadas con `pip install -r requirements.txt`.

## Ejecución
```powershell
.\env\Scripts\python.exe manage.py runserver 8000
```

### Ejecución en local con `.env` de producción (`DEBUG=False`)
Con `DEBUG=False`, Django activa `SECURE_SSL_REDIRECT=True` por defecto y redirige todas las peticiones HTTP a HTTPS (`301`), lo cual impide usar `runserver` por HTTP en local. Para pruebas locales sin HTTPS:
```powershell
$env:SECURE_SSL_REDIRECT = "False"
.\env\Scripts\python.exe manage.py runserver 8000
```
También puedes copiar `.env.example.dev` a `.env` para desarrollo local (`DEBUG=True`, `SECURE_SSL_REDIRECT=False`). Si despliegas detrás de un proxy inverso que termina TLS, habilita `SECURE_PROXY_SSL_HEADER=True`.

### Producción (Gunicorn + Pool de conexiones)
- Configurar `CONN_MAX_AGE=0` con el pool nativo de `psycopg` (`psycopg-pool`), controlado por:
  - `DB_POOL_MIN_SIZE` (por defecto `2`)
  - `DB_POOL_MAX_SIZE` (por defecto `20`)
  - `DB_POOL_TIMEOUT` (por defecto `10` segundos)
- Dimensionar `workers * DB_POOL_MAX_SIZE < max_connections` de PostgreSQL (por ejemplo, con `max_connections=100`, usar `--workers 4 --threads 4` y `DB_POOL_MAX_SIZE=20`):
```bash
gunicorn cnf.wsgi:application --workers 4 --threads 4 --bind 0.0.0.0:$PORT
```

`CORS_ALLOWED_ORIGINS` acepta orígenes adicionales separados por comas; el frontend local asignado (`http://localhost:4200`) siempre está permitido.

## Endpoints disponibles
- `GET /`: Mensaje de bienvenida
- `GET /api/schema/`: Esquema OpenAPI
- `GET /api/docs/`: Swagger UI
- `GET /api/redoc/`: ReDoc
- `GET /admin/`: Panel de administración de Django

## Verificación
```powershell
.\env\Scripts\python.exe manage.py check
```
