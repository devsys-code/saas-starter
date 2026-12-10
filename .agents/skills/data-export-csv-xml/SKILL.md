---
name: data-export-csv-xml
description: Genera arquitecturas limpias y modulares en TypeScript, React, Vue 3 y Angular para exportar listas obtenidas desde endpoints HTTP GET a formatos CSV (RFC 4180 nativo) y XML (fast-xml-parser con carga dinámica). Usar siempre que se solicite exportar datos tabulares, reportes o listados desde una API hacia archivos descargables CSV o XML.
version: "1.0.0"
---

# Exportación de Datos CSV y XML desde HTTP GET

Implementa siempre una arquitectura desacoplada, tipada y segura para exportar listas obtenidas por `HTTP GET` a CSV y XML.

---

## 1. Reglas de Arquitectura Obligatorias

- **PROHIBIDO en componentes visuales**: Nunca coloques llamadas HTTP (`fetch`, `axios`, `HttpClient`), construcción de cadenas CSV/XML ni manipulación de `Blob`/`URL.createObjectURL` dentro de componentes (`.tsx`, `.vue`, `.component.ts`).
- **Separación estricta por capas**:
  1. `types/export.types.ts`: Contratos genéricos (`ExportColumn<T>`, `ExportFormat`, `ExportOptions<T>`).
  2. `services/export-http.client.ts`: Cliente HTTP GET dedicado con `AbortSignal` y validación de listas vacías.
  3. `utils/csv-formatter.ts`: Serializador CSV nativo (sin librerías externas).
  4. `utils/xml-formatter.ts`: Serializador XML con importación dinámica de `fast-xml-parser`.
  5. `utils/download-blob.ts`: Utilidad pura para descarga y liberación de memoria.
  6. **Envoltorio reactivo por framework**: Hook (React), Composable (Vue 3) o Servicio con Signals (Angular).

---

## 2. Contratos y Tipado Estricto (`types/export.types.ts`)

Define siempre interfaces genéricas para desacoplar el modelo de dominio del formato de salida:

```typescript
export type ExportFormat = 'csv' | 'xml';

export interface ExportColumn<T> {
  /** Clave del objeto fuente o identificador lógico */
  key: keyof T;
  /** Encabezado visible en CSV o nombre de etiqueta hija en XML */
  header: string;
  /** Formateador opcional para fechas, monedas, booleanos o nulos */
  formatter?: (value: T[keyof T], row: T) => string | number | boolean | null | undefined;
}

export interface XmlExportOptions {
  /** Nodo raíz semántico obligatorio (ej. 'reporte', 'factura', 'usuarios') */
  rootNodeName: string;
  /** Nodo por cada elemento de la lista (ej. 'registro', 'item', 'usuario') */
  itemNodeName: string;
  /** Atributos opcionales del nodo raíz (ej. namespaces XSD) */
  rootAttributes?: Record<string, string>;
}

export interface ExportOptions<T> {
  endpoint: string;
  filename: string;
  format: ExportFormat;
  columns: ExportColumn<T>[];
  xmlOptions?: XmlExportOptions;
  headers?: Record<string, string>;
}
```

---

## 3. Capa HTTP Dedicada (`services/export-http.client.ts`)

- Debe aceptar `AbortSignal` para cancelar peticiones en curso.
- Debe validar `response.ok` y lanzar errores descriptivos.
- Debe validar que la respuesta sea un arreglo no vacío antes de serializar. Si la lista está vacía, **no** descargues un archivo vacío: lanza un error controlado (ej. `new Error('No hay datos disponibles para exportar.')`).

```typescript
export async function fetchExportList<T>(
  endpoint: string,
  signal: AbortSignal,
  headers?: Record<string, string>
): Promise<T[]> {
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...headers,
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al obtener datos para exportar.`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data) || data.length === 0) {
    throw new Error('La consulta no devolvió registros para exportar.');
  }

  return data as T[];
}
```

---

## 4. Estándar Técnico para CSV (`utils/csv-formatter.ts`)

Implementación **100% nativa en TypeScript** (prohibido instalar librerías de CSV):

1. **UTF-8 BOM obligatorio**: Anteponer `\uFEFF` al contenido dentro del `Blob` (`type: 'text/csv;charset=utf-8;'`) para que Excel reconozca tildes, `ñ` y caracteres UTF-8.
2. **Cumplimiento RFC 4180**:
   - Convertir `null` y `undefined` en cadena vacía `""`.
   - Si el valor contiene coma (`,`), punto y coma (`;`), salto de línea (`\r` o `\n`) o comillas dobles (`"`), duplicar las comillas internas (`""`) y envolver toda la celda entre comillas dobles (`"..."`).
3. **Prevención de CSV Injection**:
   - Si el texto resultante comienza por `=`, `+`, `-` o `@`, anteponer una comilla simple (`'`) **antes** de aplicar el escapado RFC 4180.
4. **Formateadores por columna**: Aplicar `column.formatter(row[column.key], row)` cuando exista.

```typescript
import type { ExportColumn } from '../types/export.types';

const FORMULA_INJECTION_REGEX = /^[=+\-@]/;
const RFC4180_NEEDS_QUOTES_REGEX = /[,;\r\n"]/;

function sanitizeAndEscapeCsvCell(rawValue: unknown): string {
  if (rawValue === null || rawValue === undefined) {
    return '';
  }

  let text = String(rawValue);

  if (FORMULA_INJECTION_REGEX.test(text)) {
    text = `'${text}`;
  }

  if (RFC4180_NEEDS_QUOTES_REGEX.test(text)) {
    const escaped = text.replace(/"/g, '""');
    return `"${escaped}"`;
  }

  return text;
}

export function buildCsvBlob<T>(rows: T[], columns: ExportColumn<T>[]): Blob {
  const headerLine = columns.map((col) => sanitizeAndEscapeCsvCell(col.header)).join(',');

  const dataLines = rows.map((row) =>
    columns
      .map((col) => {
        const raw = row[col.key];
        const formatted = col.formatter ? col.formatter(raw, row) : raw;
        return sanitizeAndEscapeCsvCell(formatted);
      })
      .join(',')
  );

  const csvContent = [headerLine, ...dataLines].join('\r\n');
  return new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
}
```

---

## 5. Estándar Técnico para XML (`utils/xml-formatter.ts`)

1. **Importación dinámica obligatoria**: Usa `await import('fast-xml-parser')` para no penalizar el bundle inicial.
2. **Cabecera y estructura**:
   - Cabecera obligatoria: `<?xml version="1.0" encoding="UTF-8"?>`.
   - Nodo raíz semántico configurable (`rootNodeName`) y nodos hijos limpios (`itemNodeName`).
   - Indentación legible (`format: true`, `indentBy: '  '`) y escapado seguro de entidades (`&`, `<`, `>`, `"`, `'`) mediante `processEntities: true`.
3. **Cumplimiento de XSD o XML de muestra**:
   - Antes de implementar, **busca si el proyecto contiene archivos `.xsd` o `.xml` de ejemplo**.
   - Si existen, respeta estrictamente:
     - Nombres exactos de etiquetas y orden de secuencia (`<xs:sequence>`).
     - Namespaces y atributos en `rootAttributes` (ej. `@_xmlns`, `@_xmlns:xsi`, `@_xsi:schemaLocation` usando `attributeNamePrefix: '@_'`).
     - Formatos exigidos por el esquema (fechas ISO-8601, decimales fijos, booleanos) mediante los `formatter` de `ExportColumn<T>`.

```typescript
import type { ExportColumn, XmlExportOptions } from '../types/export.types';

export async function buildXmlBlob<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  xmlOptions: XmlExportOptions
): Promise<Blob> {
  const { XMLBuilder } = await import('fast-xml-parser');

  const items = rows.map((row) => {
    const node: Record<string, unknown> = {};
    for (const col of columns) {
      const raw = row[col.key];
      const formatted = col.formatter ? col.formatter(raw, row) : raw;
      node[col.header] = formatted ?? '';
    }
    return node;
  });

  const rootPayload: Record<string, unknown> = {
    ...(xmlOptions.rootAttributes ?? {}),
    [xmlOptions.itemNodeName]: items,
  };

  const builder = new XMLBuilder({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    format: true,
    indentBy: '  ',
    processEntities: true,
    suppressEmptyNode: false,
  });

  const xmlBody = builder.build({
    [xmlOptions.rootNodeName]: rootPayload,
  });

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n${xmlBody}`;
  return new Blob([xmlContent], { type: 'application/xml;charset=utf-8;' });
}
```

---

## 6. Descarga Limpia en Navegador (`utils/download-blob.ts`)

Centraliza toda descarga en esta función pura y garantiza la liberación de memoria con `URL.revokeObjectURL` dentro de `finally`:

```typescript
export function downloadBlob(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  try {
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
  } finally {
    if (anchor.parentNode) {
      anchor.parentNode.removeChild(anchor);
    }
    URL.revokeObjectURL(objectUrl);
  }
}
```

---

## 7. Orquestación por Framework

Adapta el envoltorio reactivo según el framework del proyecto. Todos deben exponer `isExporting`, `error`, `exportData` y `cancelExport`, y cancelar la petición activa si el componente o servicio se destruye.

### A. React (`hooks/useDataExport.ts`)

```typescript
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ExportOptions } from '../types/export.types';
import { fetchExportList } from '../services/export-http.client';
import { buildCsvBlob } from '../utils/csv-formatter';
import { buildXmlBlob } from '../utils/xml-formatter';
import { downloadBlob } from '../utils/download-blob';

export function useDataExport<T>() {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancelExport = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  }, []);

  useEffect(() => cancelExport, [cancelExport]);

  const exportData = useCallback(async (options: ExportOptions<T>) => {
    cancelExport();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsExporting(true);
    setError(null);

    try {
      const data = await fetchExportList<T>(options.endpoint, controller.signal, options.headers);

      const blob =
        options.format === 'csv'
          ? buildCsvBlob(data, options.columns)
          : await buildXmlBlob(
              data,
              options.columns,
              options.xmlOptions ?? { rootNodeName: 'reporte', itemNodeName: 'registro' }
            );

      downloadBlob(blob, `${options.filename}.${options.format}`);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Error inesperado al exportar.');
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsExporting(false);
    }
  }, [cancelExport]);

  return { isExporting, error, exportData, cancelExport };
}
```

### B. Vue 3 (`composables/useDataExport.ts`)

```typescript
import { onUnmounted, ref } from 'vue';
import type { ExportOptions } from '../types/export.types';
import { fetchExportList } from '../services/export-http.client';
import { buildCsvBlob } from '../utils/csv-formatter';
import { buildXmlBlob } from '../utils/xml-formatter';
import { downloadBlob } from '../utils/download-blob';

export function useDataExport<T>() {
  const isExporting = ref(false);
  const error = ref<string | null>(null);
  let abortController: AbortController | null = null;

  function cancelExport() {
    abortController?.abort();
    abortController = null;
  }

  onUnmounted(cancelExport);

  async function exportData(options: ExportOptions<T>) {
    cancelExport();
    const controller = new AbortController();
    abortController = controller;

    isExporting.value = true;
    error.value = null;

    try {
      const data = await fetchExportList<T>(options.endpoint, controller.signal, options.headers);

      const blob =
        options.format === 'csv'
          ? buildCsvBlob(data, options.columns)
          : await buildXmlBlob(
              data,
              options.columns,
              options.xmlOptions ?? { rootNodeName: 'reporte', itemNodeName: 'registro' }
            );

      downloadBlob(blob, `${options.filename}.${options.format}`);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      error.value = err instanceof Error ? err.message : 'Error inesperado al exportar.';
    } finally {
      if (abortController === controller) {
        abortController = null;
      }
      isExporting.value = false;
    }
  }

  return { isExporting, error, exportData, cancelExport };
}
```

### C. Angular (`services/data-export.service.ts`)

Usa `HttpClient`, `firstValueFrom`, `AbortController` (integrado vía `takeUntil` / señal de cancelación) y **Signals**:

```typescript
import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom, fromEvent, takeUntil } from 'rxjs';
import type { ExportOptions } from '../types/export.types';
import { buildCsvBlob } from '../utils/csv-formatter';
import { buildXmlBlob } from '../utils/xml-formatter';
import { downloadBlob } from '../utils/download-blob';

@Injectable({ providedIn: 'root' })
export class DataExportService {
  private readonly http = inject(HttpClient);
  private abortController: AbortController | null = null;

  private readonly _isExporting = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly isExporting = this._isExporting.asReadonly();
  readonly error = this._error.asReadonly();

  cancelExport(): void {
    this.abortController?.abort();
    this.abortController = null;
  }

  async exportData<T>(options: ExportOptions<T>): Promise<void> {
    this.cancelExport();
    const controller = new AbortController();
    this.abortController = controller;

    this._isExporting.set(true);
    this._error.set(null);

    try {
      const request$ = this.http
        .get<T[]>(options.endpoint, { headers: options.headers })
        .pipe(takeUntil(fromEvent(controller.signal, 'abort')));

      const data = await firstValueFrom(request$, { defaultValue: [] as T[] });

      if (controller.signal.aborted) return;

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('La consulta no devolvió registros para exportar.');
      }

      const blob =
        options.format === 'csv'
          ? buildCsvBlob(data, options.columns)
          : await buildXmlBlob(
              data,
              options.columns,
              options.xmlOptions ?? { rootNodeName: 'reporte', itemNodeName: 'registro' }
            );

      downloadBlob(blob, `${options.filename}.${options.format}`);
    } catch (err) {
      if (controller.signal.aborted) return;
      this._error.set(err instanceof Error ? err.message : 'Error inesperado al exportar.');
    } finally {
      if (this.abortController === controller) {
        this.abortController = null;
      }
      this._isExporting.set(false);
    }
  }
}
```

---

## 8. Lista de Verificación Antes de Entregar Código

- [ ] Ningún componente visual (`.tsx`, `.vue`, `.component.ts`) contiene `fetch`, `HttpClient`, lógica CSV/XML ni `URL.createObjectURL`.
- [ ] Existe validación explícita de lista vacía antes de generar el `Blob`.
- [ ] El CSV incluye `\uFEFF`, cumple RFC 4180 y neutraliza fórmulas (`=`, `+`, `-`, `@`) con `'`.
- [ ] El XML carga `fast-xml-parser` con `await import('fast-xml-parser')`, incluye `<?xml version="1.0" encoding="UTF-8"?>`, nodo raíz semántico y respeta cualquier `.xsd`/`.xml` de muestra existente.
- [ ] `downloadBlob` revoca el ObjectURL en un bloque `finally`.
- [ ] Las peticiones se cancelan correctamente con `AbortController` al desmontar o cancelar.
