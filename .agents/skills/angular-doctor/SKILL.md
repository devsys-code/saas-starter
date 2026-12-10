---
name: angular-doctor
description: Diagnose and fix Angular codebase health issues. Use when finishing a feature, fixing a bug, reviewing Angular code, auditing performance/architecture, or improving code quality.
version: "1.0.0"
---

# Angular Doctor

Scans your Angular codebase (Angular CLI, Nx, Ionic, AnalogJS workspaces) for lint, performance, correctness, architecture, and dead code issues. Outputs a 0–100 health score with actionable diagnostics.

## After making Angular code changes

Run a diff scan to check only modified files and verify the score did not regress:

```bash
npx -y angular-doctor@latest . --verbose --diff
```

If the score dropped or new errors appeared, fix the regressions before committing.

## For general cleanup or full codebase audit

Run a full scan at the project root:

```bash
npx -y angular-doctor@latest . --verbose
```

To also generate a Markdown report:

```bash
npx -y angular-doctor@latest . --verbose --report
```

## Workflow

1. Run the command above at the project root
2. Read every diagnostic with file paths and line numbers
3. Fix issues starting with errors (highest severity), then warnings
4. Re-run to verify the score improved

## Checks Covered

- **Performance**: missing `OnPush` change detection, heavy template/pipe patterns
- **Architecture & Style**: non-standalone components, `forwardRef` usage, missing class/file suffixes
- **Correctness**: Angular-aware component, directive, pipe, and TypeScript rules
- **Dead Code**: unused files, exports, and types (via `knip`)

## Score

- **75+**: Great
- **50–74**: Needs work
- **0–49**: Critical
