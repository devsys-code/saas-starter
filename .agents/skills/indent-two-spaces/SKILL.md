---
name: indent-two-spaces
description: Aplica y exige indentación de 2 espacios (en lugar de 4 espacios o tabulaciones) en todo el código backend y frontend del proyecto. Usar al crear, editar, revisar o formatear archivos en cualquiera de los subproyectos (`bck-dj`, `bck-fa`, `bck-ns`, `frt-ng`, `frt-rx`, `frt-vu`) o en la raíz.
---

# Indentación de 2 espacios (`indent-two-spaces`)

Todo el código del repositorio —tanto **backend** (`bck-dj`, `bck-fa`, `bck-ns`) como **frontend** (`frt-ng`, `frt-rx`, `frt-vu`)— debe usar **exactamente 2 espacios por nivel de indentación**, nunca 4 espacios ni tabulaciones (`\t`).

## Alcance por lenguaje y tecnología

- **Python (`bck-dj`, `bck-fa`)**:
  - Usar **2 espacios** por nivel de indentación en todos los archivos `.py` (sobrescribiendo el valor por defecto de 4 espacios de PEP 8).
  - Si se configura Ruff, Black u otro formateador, establecer `indent-width = 2` (o equivalente).
- **TypeScript / JavaScript / React / Vue / Angular (`bck-ns`, `frt-ng`, `frt-rx`, `frt-vu`)**:
  - Usar **2 espacios** en `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.vue`, `.html`, `.css`, `.scss`.
  - En Prettier (`.prettierrc`), asegurar `"tabWidth": 2` y `"useTabs": false`.
- **Configuración y datos (todo el proyecto)**:
  - Usar **2 espacios** en `.json`, `.yml`, `.yaml`, `.toml` y bloques de código en `.md`.

## Reglas de aplicación

1. **Al crear archivos**: escribir siempre con indentación de 2 espacios desde la primera línea.
2. **Al editar archivos existentes**:
   - Si el bloque o archivo que modificas tiene 4 espacios o tabs, normalizarlo a **2 espacios** para mantener consistencia.
   - Verificar que no queden niveles mixtos (por ejemplo, 2 espacios en unas líneas y 4 en otras).
3. **Exclusiones**:
   - No modificar ni reformatear directorios generados o dependencias externas: `env/`, `venv/`, `.venv/`, `node_modules/`, `dist/`, `.git/`, ni archivos lock (`package-lock.json`, `skills-lock.json`).
   - En archivos `Makefile` donde la sintaxis exija `\t` en recetas, respetar el tab obligatorio del formato.

## Verificación rápida

- Revisar visualmente los archivos editados o ejecutar el formateador/linter del subproyecto (`npm run format` / `npm run lint` donde aplique) comprobando que respete `tabWidth: 2`.
