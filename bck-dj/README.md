# bck-dj — Django REST Framework Backend

Backend básico con Django, Django REST Framework, CORS (`django-cors-headers`) y documentación OpenAPI (`drf-spectacular`).

## Requisitos
- Python con entorno virtual en `env/`

## Ejecución
```powershell
.\env\Scripts\python.exe manage.py runserver
```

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
