# AGENTS.md — SaaS Starter

Workspace multi-proyecto con 3 backends y 3 frontends. Las skills compartidas se encuentran en `.agents/skills/` (con enlaces en `.grok/skills/`).

## Proyectos y guías por carpeta

### Backends
- **Django (`bck-dj`)**: [bck-dj/AGENTS.md](./bck-dj/AGENTS.md)
- **FastAPI (`bck-fa`)**: [bck-fa/AGENTS.md](./bck-fa/AGENTS.md)
- **NestJS (`bck-ns`)**: [bck-ns/AGENTS.md](./bck-ns/AGENTS.md)

### Frontends
- **Angular (`frt-ng`)**: [frt-ng/AGENTS.md](./frt-ng/AGENTS.md)
- **React (`frt-rx`)**: [frt-rx/AGENTS.md](./frt-rx/AGENTS.md)
- **Vue (`frt-vu`)**: [frt-vu/AGENTS.md](./frt-vu/AGENTS.md)

## Reglas generales
- Trabajar siempre respetando las convenciones del `AGENTS.md` específico de cada subproyecto.
- Usar **siempre indentación de 2 espacios** (nunca 4 espacios ni tabulaciones, salvo `Makefile`) en todo el código backend, frontend y archivos de configuración, siguiendo la skill [indent-two-spaces](./.agents/skills/indent-two-spaces/SKILL.md) y la configuración de [`.editorconfig`](./.editorconfig).
- Mantener actualizados los `README.md` y `AGENTS.md` únicamente cuando los cambios realizados modifiquen la arquitectura, scripts, dependencias, endpoints o convenciones reales.
