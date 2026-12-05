# AGENTS.md — Backend (NestJS + Fastify + Swagger)

## Stack

- **NestJS 12** (`@nestjs/common`, `@nestjs/core`) con adaptador **Fastify** (`@nestjs/platform-fastify`).
- **Swagger / OpenAPI** (`@nestjs/swagger`) expuesto en `/api`.
- **TypeScript** (ESM, `"type": "module"`): los imports relativos deben terminar en `.js`.
- Referencias oficiales: https://docs.nestjs.com/llms.txt

## Estructura y convenciones

- `src/main.ts`: inicializa la aplicación con `FastifyAdapter`, habilita CORS, configura Swagger en `/api` y escucha en `PORT` (`3000` por defecto) usando función flecha `bootstrap`.
- `src/app.module.ts`: módulo raíz.
- `src/app.controller.ts` y `src/app.service.ts`: endpoint raíz (`GET /`) que devuelve el mensaje de bienvenida con la fecha y hora actual.
- **Configuración mínima**: sin Express, sin suite de tests ni dependencias innecesarias.
- **Funciones flecha**: usar funciones flecha en helpers, `bootstrap` y callbacks siempre que sea posible.

## Comandos

- Desarrollo: `npm run start:dev`
- Compilación: `npm run build`
- Producción: `npm run start:prod`
- Lint y formato: `npm run lint` · `npm run format`

## Skills aplicables (en raíz `.agents/skills` / `.grok/skills`)

- `nestjs`: fundamentos, arquitectura modular, Fastify, ESM y configuración.
- `nestjs-feature`: creación de módulos, controladores, servicios y DTOs con Swagger.
- `nestjs-data`: acceso a datos cuando se incorpore persistencia.
- `nestjs-auth`: autenticación y autorización cuando se requiera.
- `nestjs-production`: configuración de producción, logging y seguridad.
- `nestjs-testing`: guía de testing si en el futuro se agregan pruebas.
