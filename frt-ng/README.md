# SaaS Starter — Angular

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.1.

## Development server

To start a local development server, run:

```bash
npm start
```

Open `http://localhost:4200/` after startup. The generated API environment reads `NG_APP_*` values from `process.env` first and uses `.env` as a local fallback.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

> **Bundle budget note**: `angular.json` sets `maximumWarning: "560kB"` (with `maximumError: "1MB"`) for the initial bundle. The baseline initial bundle is ~550 kB, where ~93% of `main` is Angular framework runtime (`@angular/core`, `@angular/router`, `@angular/common`, `rxjs`) and ~40 kB is application code.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
