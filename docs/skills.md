# Catálogo y procedencia de Skills de IA

Este documento registra todas las skills de IA utilizadas durante el desarrollo y mantenimiento de **SaaS Starter**, separando claramente las **9 skills personalizadas** (propias de DevSys Code) de las **38 skills de terceros** (que no se redistribuyen en este repositorio y se instalan desde sus fuentes oficiales).

---

## 1. Skills personalizadas · DevSys Code (9)

Las 9 skills creadas a medida para este monorepo están publicadas en su propio repositorio independiente: [**`devsys-code/ai-skills`**](https://github.com/devsys-code/ai-skills) (licencia MIT), listas para descargar o instalar en cualquier proyecto.

| Skill | Stack | Propósito | Origen en `devsys-code/ai-skills` |
| --- | --- | --- | --- |
| `django-crud` | Django 6 / DRF | CRUD completo en `bck-dj` siguiendo el patrón `mod/tsk/tsk`. | [`skills/django-crud`](https://github.com/devsys-code/ai-skills/tree/main/skills/django-crud) |
| `fastapi-crud` | FastAPI / SQLAlchemy | CRUD completo en `bck-fa` siguiendo el patrón `mod/tsk/tsk`. | [`skills/fastapi-crud`](https://github.com/devsys-code/ai-skills/tree/main/skills/fastapi-crud) |
| `nestjs-crud` | NestJS 12 / Prisma 7 | CRUD completo en `bck-ns` siguiendo el patrón `src/mod/tsk/tsk`. | [`skills/nestjs-crud`](https://github.com/devsys-code/ai-skills/tree/main/skills/nestjs-crud) |
| `angular-crud` | Angular 22 | CRUD completo en `frt-ng` siguiendo el patrón `src/app/mod/tsk/tsk`. | [`skills/angular-crud`](https://github.com/devsys-code/ai-skills/tree/main/skills/angular-crud) |
| `react-crud` | React 19 / Vite | CRUD completo en `frt-rx` siguiendo el patrón `tsk`. | [`skills/react-crud`](https://github.com/devsys-code/ai-skills/tree/main/skills/react-crud) |
| `vue-crud` | Vue 3.5 / Vite | CRUD completo en `frt-vu` siguiendo el patrón `tsk`. | [`skills/vue-crud`](https://github.com/devsys-code/ai-skills/tree/main/skills/vue-crud) |
| `data-export-csv-xml` | TypeScript / Angular / React / Vue | Exportación modular de listados HTTP GET a CSV (RFC 4180) y XML. | [`skills/data-export-csv-xml`](https://github.com/devsys-code/ai-skills/tree/main/skills/data-export-csv-xml) |
| `indent-two-spaces` | Multi-stack | Regla uniforme de indentación de 2 espacios en backend y frontend. | [`skills/indent-two-spaces`](https://github.com/devsys-code/ai-skills/tree/main/skills/indent-two-spaces) |
| `sync-project-docs` | Documentación / Agentes | Sincronización de `README.md` y `AGENTS.md` según los cambios trabajados. | [`skills/sync-project-docs`](https://github.com/devsys-code/ai-skills/tree/main/skills/sync-project-docs) |

### Cómo instalar las skills personalizadas desde `devsys-code/ai-skills`

```bash
# Instalar las 9 skills personalizadas
npx skills add devsys-code/ai-skills

# O instalar una skill puntual
npx skills add devsys-code/ai-skills --skill django-crud
```

---

## 2. Skills de terceros (38)

Para respetar licencias y evitar versionar dependencias externas en Git (mismo criterio que `node_modules`), las 38 carpetas de terceros se excluyen del repositorio (ver `.gitignore`) y su procedencia queda documentada aquí y en [`skills-lock.json`](../skills-lock.json).

### 2.1 Registradas en `skills-lock.json` (31 skills · 15 repositorios de GitHub)

| Repositorio de origen | Cant. | Skills | Commit registrado | Reinstalación |
| --- | :---: | --- | :---: | --- |
| [`affaan-m/ECC`](https://github.com/affaan-m/ECC) | 3 | `django-patterns`, `django-security`, `fastapi-patterns` | `4adeee6` | `npx skills add affaan-m/ECC` |
| [`angular/angular`](https://github.com/angular/angular) | 1 | `angular-developer` | `ae9d1a4` | `npx skills add angular/angular --skill angular-developer` |
| [`anthropics/skills`](https://github.com/anthropics/skills) | 2 | `pdf`, `xlsx` | `c82f95b` | `npx skills add anthropics/skills` |
| [`Arjun-Ingole/vue-doctor`](https://github.com/Arjun-Ingole/vue-doctor) | 1 | `vue-doctor` | `1963b02` | `npx skills add Arjun-Ingole/vue-doctor --skill vue-doctor` |
| [`daymade/claude-code-skills`](https://github.com/daymade/claude-code-skills) | 1 | `i18n-expert` | `c8076c7` | `npx skills add daymade/claude-code-skills --skill i18n-expert` |
| [`fastapi/fastapi`](https://github.com/fastapi/fastapi) | 1 | `fastapi` | `91a9707` | `npx skills add fastapi/fastapi --skill fastapi` |
| [`getsentry/skills`](https://github.com/getsentry/skills) | 1 | `django-perf-review` | `a582c51` | `npx skills add getsentry/skills --skill django-perf-review` |
| [`IgorWarzocha/Opencode-Workflows`](https://github.com/IgorWarzocha/Opencode-Workflows) | 1 | `security-fastapi` | `6444ec4` | `npx skills add IgorWarzocha/Opencode-Workflows --skill security-fastapi` |
| [`Jeffallan/claude-skills`](https://github.com/Jeffallan/claude-skills) | 1 | `fastapi-expert` | `14dd644` | `npx skills add Jeffallan/claude-skills --skill fastapi-expert` |
| [`millionco/react-doctor`](https://github.com/millionco/react-doctor) | 7 | `deslop`, `find-similar-functions`, `fuzz`, `improve-react`, `performance`, `product-thinking`, `react-doctor` | `04648c5` | `npx skills add millionco/react-doctor` |
| [`prowler-cloud/prowler`](https://github.com/prowler-cloud/prowler) | 1 | `django-drf` | `3208c6c` | `npx skills add prowler-cloud/prowler --skill django-drf` |
| [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) | 4 | `vercel-composition-patterns`, `vercel-react-best-practices`, `vercel-react-view-transitions`, `web-design-guidelines` | `5a37a63` | `npx skills add vercel-labs/agent-skills` |
| [`vintasoftware/django-ai-plugins`](https://github.com/vintasoftware/django-ai-plugins) | 1 | `django-expert` | `b8af268` | `npx skills add vintasoftware/django-ai-plugins --skill django-expert` |
| [`vuejs-ai/skills`](https://github.com/vuejs-ai/skills) | 5 | `create-adaptable-composable`, `vue-best-practices`, `vue-debug-guides`, `vue-pinia-best-practices`, `vue-router-best-practices` | `198f0cd` | `npx skills add vuejs-ai/skills` |
| [`wshobson/agents`](https://github.com/wshobson/agents) | 1 | `tailwind-design-system` | `31c8c6b` | `npx skills add wshobson/agents --skill tailwind-design-system` |

### 2.2 Instaladas desde paquetes npm fuera de `skills-lock.json` (7 skills · 2 paquetes)

| Paquete npm | Versión / Licencia | Cant. | Skills | Reinstalación / Uso |
| --- | --- | :---: | --- | --- |
| `@nestjs/skills` | `0.1.4` · MIT *(según `.nestjs-skills` y `SKILL.md`)* | 6 | `nestjs`, `nestjs-auth`, `nestjs-data`, `nestjs-feature`, `nestjs-production`, `nestjs-testing` | `npx @nestjs/skills` |
| `angular-doctor` | `1.0.0` *(según `SKILL.md`)* | 1 | `angular-doctor` | `npx -y angular-doctor@latest . --verbose` |
