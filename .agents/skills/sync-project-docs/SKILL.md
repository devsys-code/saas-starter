---
name: sync-project-docs
description: Actualiza README.md (documentación) y AGENTS.md (guía para agentes) solo cuando es necesario y estrictamente de acuerdo con lo trabajado en la sesión. Usar después de implementar cambios relevantes en un subproyecto o en la raíz, o cuando se solicite sincronizar la documentación.
---

# Sync Project Docs (`README.md` y `AGENTS.md`)

Esta skill mantiene sincronizados `README.md` y `AGENTS.md` **únicamente cuando es necesario** y **solo en las carpetas afectadas por lo trabajado**, evitando ediciones innecesarias o inventadas.

## Regla principal: actualizar solo si es necesario

Antes de editar cualquier archivo, evalúa si los cambios realizados realmente impactan la documentación o las instrucciones del agente:

- **NO actualizar** si:
  - El cambio fue una corrección interna, refactor menor, ajuste de estilos o bugfix que no altera endpoints, comandos, dependencias, configuración ni convenciones.
  - La información ya está reflejada con precisión en `README.md` y `AGENTS.md`.
  - El subproyecto no fue modificado en el trabajo actual.

- **SÍ actualizar `README.md`** (documentación de uso) solo cuando cambien:
  - Endpoints, rutas o contratos principales de la API.
  - Comandos de ejecución, build, lint o verificación (`scripts` en `package.json`, CLI de Python, etc.).
  - Requisitos, variables de entorno o pasos de instalación/configuración.
  - Estructura visible o propósito del proyecto.

- **SÍ actualizar `AGENTS.md`** (contexto técnico y reglas para agentes) solo cuando cambien:
  - Stack principal, versiones mayores o adaptadores/librerías clave (p. ej., cambiar Express por Fastify, agregar `drf-spectacular`).
  - Convenciones de código, patrones obligatorios o reglas de verificación.
  - Estructura de módulos/carpetas relevantes para navegar el subproyecto.
  - Alta, baja o renombrado de subproyectos (en cuyo caso actualizar también el `AGENTS.md` de la raíz).

## Flujo de trabajo

1. **Identificar lo trabajado**:
   - Revisa qué archivos o subproyectos se modificaron en la tarea actual (por ejemplo con `git status` / `git diff` si aplica, o revisando los archivos editados).
2. **Inspeccionar la documentación existente**:
   - Lee únicamente el `README.md` y `AGENTS.md` de cada carpeta afectada.
3. **Evaluar necesidad**:
   - Si no hay discrepancias reales entre el código actual y la documentación, **no edites nada** e informa brevemente que no fue necesario actualizar.
4. **Aplicar cambios mínimos y fieles al código**:
   - Edita solo las secciones desactualizadas.
   - Documenta únicamente archivos, símbolos, rutas, scripts y comandos verificados directamente en el código.
   - Preserva el tono, idioma y formato conciso de cada archivo.
   - Si agregaste o quitaste un subproyecto, actualiza la lista de referencias en el `AGENTS.md` raíz.
