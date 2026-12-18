# Comandos de desarrollo y producción

## Backends

### Django (`bck-dj`)
Desarrollo:
```powershell
python manage.py runserver 8000
```
Producción:
```powershell
python manage.py check
gunicorn cnf.wsgi:application --bind 0.0.0.0:$PORT
```

### NestJS (`bck-ns`)
Desarrollo:
```powershell
npm run start:dev
```
Producción:
```powershell
npm run build
npm run start:prod
```

### FastAPI (`bck-fa`)
Desarrollo:
```powershell
uvicorn main:app --reload --port 8001
```
Producción:
```powershell
uvicorn main:app --host 0.0.0.0 --port $PORT
```

## Frontends

### Angular (`frt-ng`)
Desarrollo:
```powershell
npm start
```
Producción:
```powershell
npm run build
npx serve dist/frt-ng/browser
```

### React (`frt-rx`)
Desarrollo:
```powershell
npm run dev
```
Producción:
```powershell
npm run build
npm run preview
```

### Vue (`frt-vu`)
Desarrollo:
```powershell
npm run dev
```
Producción:
```powershell
npm run build
npm run preview
```
