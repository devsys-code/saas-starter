# Prompt para Antigravity: igualar el estilo de Angular al de React

Copia este archivo completo en Antigravity (el agente de Google). Tu trabajo es hacer que el frontend Angular del panel administrativo se vea y se comporte como el de React, empezando por la página **Tareas**, el **sidebar** y el **header**.

## Objetivo

Portar a Angular el estilo, la estructura visual y la interacción del panel de React: sidebar, header y la página de Tasks (barra de herramientas, tabla, filtros, paginación, acciones de fila, formulario o modal de crear/editar, detalle, confirmaciones). React es la fuente de la verdad visual. Angular debe parecerse a React, no al revés.

No reescribas Angular en React. Conserva los idiomas de Angular: componentes standalone, signals, Signal Forms, zoneless, Tailwind v4 y Vitest. Reutiliza y extiende los componentes que ya existen (`app-icon`, `app-icon-button`, `app-language-toggle`, etc.) en vez de añadir `lucide-react` a Angular. Sigue las skills y convenciones de `C:\PROYECTO\TEST001\.agents\skills` (y la copia en `.grok\skills` si aplica).

## Contexto

- Monorepo público: https://github.com/devsys-code/saas-starter (rama `main`).
- El código vive en un solo repo, no en cuatro. Frontends: `frt-react` (React + Tailwind + lucide-react) y `frt-angular` (Angular 22, zoneless, signals, Signal Forms, Tailwind v4, Vitest).
- Workspace local esperado: `C:\PROYECTO\TEST001`. Si el clon está atrasado, actualízalo (`git pull`) antes de editar. No uses las carpetas viejas `bck/` ni `frt/` si todavía aparecen.
- Demos en vivo (el plan gratuito de Render se duerme a los ~15 min; espera a que despierten):
  - React: https://saas-starter-web-zykt.onrender.com
  - Angular: https://saas-starter-angular-zykt.onrender.com
- Login de demo (dato público de la demo, se puede usar): `user1@tenant1.com` / `pass123*`
- Ese usuario tiene rol `tenant`, así que en React se ven los grupos Plataforma, Administración y Cuenta.

## Reglas inquebrantables

1. Todo control de formulario y todo botón de Angular tiene un alto máximo de **25px** (`h-[25px]` o, en botones de solo ícono, `size + 8` como en React, siempre ≤ 25px). Las filas de la tabla en React miden 26px: usa esa altura de fila, pero los botones e inputs dentro no superen 25px.
2. El orden por defecto lo define solo el backend (`created_at DESC`, luego `id DESC`). El frontend **no envía** `order_by` ni `order_dir` hasta que el usuario hace clic en un encabezado. El primer clic ordena `asc`, el segundo `desc` (igual que React).
3. Todo texto visible o `aria-label` va por i18n (`es` y `en`). No dejes cadenas hardcodeadas en el template.
4. Nunca hagas commit de `.env`, secretos, `.agents/`, `.grok/` ni `doc/`.
5. No subas skills ni carpetas privadas al repo público.
6. No muestres en el chat valores de `DATABASE_URL`, `JWT_SECRET` ni `SECRET_KEY`.
7. No toques producción a mano (Neon, variables de Render, etc.). El deploy ocurre al hacer commit en `main` porque el blueprint de Render hace auto-sync. Solo Angular se redespliega si cambias `frt-angular`.
8. Ahorra alcance: no rediseñes el login (ya se igualó), no agregues features nuevas que React no tenga, y no reescribas los backends.

## Cómo trabajar

1. Trata `frt-react` como especificación. Abre los archivos de React listados más abajo y porta clases Tailwind, jerarquía, iconos Lucide, espaciado y comportamiento.
2. En Angular no instales `lucide-react`. Amplía `frt-angular/src/app/shr/cmp/uix/icon.ts` con los paths SVG de Lucide que falten (mismos nombres en kebab-case) y añade variantes a `icon-button.ts` (`ghost`, `info`, `warning`, `danger`, `success`, `primary`), iguales a React.
3. El chrome de la tabla vive en componentes compartidos. Al igualar `shell.ts`, `crud-module-page.ts` y `crud-table.ts`, el resto de módulos (users, people, tenants, etc.) heredarán el estilo. Está bien y es deseable. Lo específico de Tasks (columnas, badges, formulario, detalle) va en `frt-angular/src/app/mod/tsk/tsk/`.
4. Puedes dividir el shell de Angular en componentes (header, sidebar, main, account-modals) si queda más claro, siguiendo la estructura de `frt-react/src/shr/cmp/lyt/adm/`.
5. Copia a `frt-angular/src/styles.css` los tokens, animaciones y scrollbars que React ya tiene en `frt-react/src/index.css` y que Angular no tiene.
6. Añade utilidades de formato en Angular (equivalente a `frt-react/src/shr/utl/format.utl.ts`): `formatIsoDate`, `formatDateOnly`, `shortUuid`, `toDateInputValue`, `fromDateInputValue`.

## Inventario de diferencias (checklist)

Marca cada ítem cuando quede igualado. Entre corchetes va el archivo fuente de React y el archivo de Angular que hay que cambiar o crear.

### A. Tokens CSS, tipografía y modo oscuro

Comparado el 5 de diciembre de 2026 (hora de America/Caracas) en las demos en vivo y en el código de `main`.

- [ ] Angular no define tokens que React sí usa: `--color-popover`, `--color-popover-foreground`, `--color-primary-hover`, `--color-danger-hover`, `--color-destructive`, `--color-destructive-foreground`, `--color-success`, `--color-success-foreground`, `--color-ring`, `--color-ring-offset`, radios (`--radius-sm/md/lg/xl`) y animaciones `fade-in`, `slide-in`, `scale-in`. Copia el bloque `@theme`, `.dark` y `@layer base` de React, incluidos los valores dark. [`frt-react/src/index.css` → `frt-angular/src/styles.css`]
- [ ] En Angular el `body` no tiene `height: 100dvh`, `overflow: hidden` ni `antialiased`. El panel se debe bloquear al viewport como en React. [`frt-react/src/index.css` → `frt-angular/src/styles.css`]
- [ ] Faltan las clases de scrollbar `.global-scroll`, `.table-scroll` y `.table-cell-scroll`. [`frt-react/src/index.css` → `frt-angular/src/styles.css`]
- [ ] La fuente ya es Roboto en ambos; no la cambies.

### B. Layout del panel (shell)

Diferencia grande: en React el header ocupa **todo el ancho** (encima del sidebar). En Angular el sidebar es de altura completa y el header solo está a la derecha.

- [ ] Reestructura el layout a: contenedor `h-dvh flex flex-col overflow-hidden bg-background`; header arriba a ancho completo (`h-10`); debajo, fila `flex-1 min-h-0` con sidebar + `main` (`p-1.5 sm:p-2`, scroll `global-scroll`). [`frt-react/src/shr/cmp/lyt/adm/page.tsx`, `main.tsx` → `frt-angular/src/app/shr/cmp/shell.ts`]
- [ ] El sidebar de escritorio pasa de `w-48` a `w-0` (con `overflow-hidden` y `border-r-0`) al colapsar, con transición. El estado se guarda en `localStorage` clave `crud_sidebar` (abierto por defecto). En viewport `< 768px` el mismo botón abre un drawer móvil, no colapsa el aside de escritorio. [`frt-react/src/shr/cmp/lyt/adm/page.tsx`, `sidebar.tsx` → `shell.ts` o un nuevo `sidebar.ts`]

### C. Sidebar

Hoy Angular es una lista plana de textos, sin grupos, sin iconos, sin tarjeta de tenant y sin menú móvil. En un teléfono el sidebar está en `hidden md:flex` y **no hay forma de navegar** entre módulos.

- [ ] Agrupa los ítems como en React:
  - `nav.groupPlatform`: Tenants (`building-2`), Suscripciones (`file-spreadsheet`), Pagos (`credit-card`) — roles `APP_POLICY.tenantOnly`
  - `nav.groupAdmin`: Usuarios (`shield-check`), Personas (`users`), Tareas (`check-square`) — `APP_POLICY.read`
  - `nav.groupAccount`: Mi Perfil (`user-circle`) — `APP_POLICY.read`
  - Títulos de grupo: `px-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted`
  - Ítem: `flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium`; activo = `bg-primary text-primary-foreground shadow-xs`; inactivo = `text-sidebar-foreground/80 hover:text-foreground hover:bg-accent`. Icono tamaño 14. [`frt-react/src/shr/cmp/lyt/adm/sidebar.tsx` → `shell.ts` / `sidebar.ts`; iconos en `icon.ts`]
- [ ] Ancho escritorio `w-48`; drawer móvil `w-60 max-w-[80vw]`, overlay `bg-black/40 backdrop-blur-[1px]`, se cierra al navegar o al pulsar el overlay. `aria-label` de `nav.ariaLabel` y `header.closeMenu`. [`sidebar.tsx` → `shell.ts` / `sidebar.ts`]
- [ ] Pie del sidebar: tarjeta `rounded-lg bg-secondary/70 border border-border px-2.5 py-2` con icono `building-2` (12px), etiqueta `nav.tenantLabel` en mayúsculas, email del usuario y `shortUuid(tenant_id)` en `font-mono text-[11px]`, con `title` del UUID completo. [`sidebar.tsx` → `shell.ts` / `sidebar.ts`]

### D. Header del panel

Hoy Angular solo alinea a la derecha idioma, pantalla completa, tema y un botón de texto **Salir**. No hay logo, no hay toggle del menú, no hay menú de cuenta, ni modales de información o cambio de contraseña.

- [ ] Izquierda: `IconButton` de `x` / `menu` (size 15) para colapsar o abrir el drawer, con `header.hideSidebar` / `header.showSidebar`. Al lado, recuadro `h-6 w-6 rounded-md bg-primary` con icono `layers` (13px) y el título **TEST001 Admin** (`font-bold tracking-tight text-sm`). [`frt-react/src/shr/cmp/lyt/adm/header.tsx` → `shell.ts` / nuevo `header.ts`]
- [ ] Derecha, en este orden: `LanguageToggle`, `FullscreenToggle`, `ThemeToggle` (ya existen en `header-actions.ts`; el menú de idioma debe usar `bg-popover text-popover-foreground` y `animate-scale-in`, como React) y el menú de usuario (`user`, size 15, `header.accountMenu`). [`header.tsx`, `frt-react/src/shr/cmp/uix/header-actions.tsx` → `header.ts`, `frt-angular/src/app/shr/cmp/uix/header-actions.ts`]
- [ ] Menú de cuenta (`absolute right-0 mt-1.5 w-44 rounded-xl border ... animate-scale-in`): Información (`info` → abre modal), Contraseña (`key-round` → abre modal) y, separado por borde, Salir (`log-out`, texto `text-danger hover:bg-danger/10`). Quita el botón de texto «Salir» del header. Cierra al hacer clic fuera. [`header.tsx` → `header.ts`]
- [ ] Porta los modales de cuenta: información (email, rol con badge, tenant_id mono, `MetadataBox`) y cambio de contraseña (solo si el rol está en `APP_POLICY.adminOnly`, misma regla que React). [`frt-react/src/shr/cmp/lyt/adm/account-modals.tsx` → nuevo componente Angular, usado por el shell]

### E. Barra de la página y toolbar de la tabla (Tasks y CRUD compartido)

Hoy en Angular el título, el buscador siempre visible, el botón de texto «Mostrar activos» y «Nuevo Tarea» están sueltos encima de la tabla. En React el título va aparte (`HeaderActions`, `text-sm font-semibold`) y la toolbar es una franja **dentro** de la tarjeta de la tabla, solo con iconos.

- [ ] Título de página al estilo `HeaderActions`: `mb-1 ... h1 text-sm font-semibold leading-tight`. [`frt-react/src/shr/cmp/uix/header-actions.tsx` (componente `HeaderActions`) → `frt-angular/src/app/shr/cmp/crud-module-page.ts`]
- [ ] La tarjeta de la tabla es `flex flex-col flex-1 min-h-[260px] bg-surface border border-slate-300 dark:border-zinc-700 rounded-lg overflow-hidden`. Dentro, en este orden: toolbar, tabla con scroll, footer. [`frt-react/src/shr/cmp/tbl/crud-page.tsx` → `crud-module-page.ts`]
- [ ] Toolbar (`border-b ... px-2 py-1 bg-surface`), iconos a la derecha en color `primary`, size 14, `aria-label` de i18n, en este orden:
  1. `search` — muestra u oculta el input de búsqueda (`h-[25px]`, en React el input es 26px: en Angular déjalo en 25px). Si hay texto de búsqueda, el input permanece visible.
  2. `toggle-left` / `toggle-right` — activos vs eliminados. Si se ven eliminados, el icono va en `text-danger`. **Corregir el bug de la etiqueta:** hoy Angular muestra `table.showActive` cuando `isActive` es true (al revés). Debe ser como React: si estás viendo activos, el label es `table.showDeleted` («Mostrar eliminados / inactivos»); si estás viendo eliminados, el label es `table.showActive`.
  3. `download` — menú de exportación Excel / PDF / XML / CSV, con opción ZIP (`archive`), igual que React (`table-header.tsx`).
  4. `list-checks` — filtrar por filas seleccionadas (`id=id1,id2`).
  5. `rotate-ccw` — refrescar (y limpiar filtros/selección), con spin si está cargando.
  6. `plus` — crear, solo si `canWrite`, label `table.newRecord`.
  - Si hay filtros o búsqueda, botón «Limpiar» con `x` y badge del recuento.
  - [`frt-react/src/shr/cmp/tbl/table-header.tsx` → `crud-module-page.ts` o un nuevo `table-header.ts`; exportación: porta `useExport` / `export.utl.ts` a Angular]

### F. Tabla: columnas, orden, vacíos, hover, paginación

- [ ] Encabezado `sticky`, fondo `bg-slate-100 dark:bg-zinc-800`, fila `h-[26px]`, bordes verticales `border-slate-200 dark:border-zinc-700`. Indicador de orden: iconos `arrow-up` / `arrow-down` en `text-primary` solo cuando esa columna está ordenada; no uses flechas de texto ↓↑. [`frt-react/src/shr/cmp/tbl/table-thead.tsx` → `crud-module-page.ts` / `table-thead`]
- [ ] Primera columna: checkbox de selección (todas las filas). Segunda: **Acciones** a la izquierda (no a la derecha). Luego las columnas de datos. [`table-thead.tsx`, `table-tbody.tsx` → `crud-module-page.ts`]
- [ ] Filtro por columna (icono `filter`) con el popover de React: texto, select, fecha, exacto, según `column.filter`. [`frt-react/src/shr/cmp/tbl/table-filter-popover.tsx` → nuevo componente Angular; el estado de filtros vive en `crud-table.ts` y **no** envía `order_by` hasta que haya clic en un header]
- [ ] Filas `h-[26px]`, `hover:bg-accent`, seleccionada `bg-primary/5`, eliminada `bg-danger/10 text-muted`. Celdas con `table-cell-scroll overflow-x-auto whitespace-nowrap max-w-[260px]`. [`table-tbody.tsx` → `crud-module-page.ts`]
- [ ] Acciones de fila como `IconButton` size 13, no como links de texto: `eye` (variant `info`), `pencil` (`warning`), `trash-2` (`danger`), `rotate-ccw` (`success`) al restaurar. `aria-label` con el nombre del registro (`row.title` en Tasks). [`frt-react/src/shr/cmp/tbl/crud-action-buttons.tsx` → componente Angular]
- [ ] Loading: spinner (`loader-2`) + `table.loadingRows`, centrado, no solo un texto. Vacío: `table.empty`, `py-8 text-center`. [`table-tbody.tsx`, `loading.tsx` → `crud-module-page.ts`]
- [ ] Footer al estilo React: fondo `bg-slate-100 dark:bg-zinc-800`, `min-h-[26px]`, `text-[11px]`. Selector de tamaño 10/20/50/100/500/1000 (`table.pageSize`), rango `table.range` («1-10 de 3000»), y cuatro `IconButton`: `chevrons-left`, `chevron-left`, `chevron-right`, `chevrons-right` (primera / anterior / siguiente / **última**). Hoy Angular no tiene tamaño de página ni botón de última página, y muestra el total crudo más botones de texto. [`frt-react/src/shr/cmp/tbl/table-footer.tsx` → `crud-module-page.ts`; `setSize` ya existe en `crud-table.ts`]

### G. Columnas y celdas específicas de Tasks

Hoy Angular solo tiene Título, Estado (texto plano), Vencimiento (`YYYY-MM-DD`) y Creado (ISO crudo, p. ej. `2026-12-06T00:07:43.501Z`). Faltan Asignado y Tenant. React formatea fechas y acorta UUIDs.

- [ ] Iguala las columnas de `getTaskColumns` / `taskColumns`:
  - `title` — texto `font-medium`, filtro texto, sortable
  - `status` — `TrafficStatusBadge` (punto de color + etiqueta i18n `status.green|yellow|red`, variantes success/warning/danger), filtro select, sortable
  - `due_date` — `formatDateOnly` (`dd/MM/yyyy`), `text-muted-foreground`, filtro fecha, sortable
  - `user_id` — `shortUuid` en `font-mono text-[11px]` con `title` del UUID, filtro exacto, sortable
  - `tenant_id` — igual, header `tnt.entity`
  - `created_at` — `formatIsoDate` (`dd/MM/yyyy, HH:mm`), filtro fecha, sortable
  - [`frt-react/src/mod/tsk/tsk/tsk.list.tsx`, `status-badge.tsx`, `badge.tsx`, `format.utl.ts` → `frt-angular/src/app/mod/tsk/tsk/tsk.list.ts` y nuevos `badge.ts` / `status-badge.ts`; `ColumnDef` debe permitir `cell` que devuelva un `TemplateRef` o un componente, no solo `string`]

### H. Modal, formulario y detalle de Tasks

El modal de Angular es un `div` centrado, sin cabecera de título + cerrar, sin blur, y los errores de API se pintan **detrás** del modal (`actionError` en la página), así que el usuario no los ve al guardar.

- [ ] Porta `FormModal`: `<dialog>` o equivalente con `showModal`, cabecera `bg-secondary` + título `text-xs font-semibold` + `IconButton` `x`, cuerpo con scroll, overlay `bg-black/60 backdrop-blur-[1px]`, `animate-fade-in`, `max-w-lg` (confirmaciones `max-w-sm`). El error de crear/editar/borrar se muestra **dentro** del modal. [`frt-react/src/shr/cmp/uix/modal.tsx`, `alert.tsx` → nuevo `modal.ts` usado por `crud-module-page.ts`]
- [ ] Formulario de Task, con Signal Forms, pero con el mismo layout y controles que React:
  - Si el rol es `tenant` y es alta: selector buscable de tenant (`SelectFilter`), obligatorio, no un input de UUID «Tenant ID».
  - Título (required, max 150), descripción (`textarea`), usuario asignado con `SelectFilter` buscable y clearable (label email, descripción rol), no un UUID a mano.
  - Estado y fecha límite en `grid grid-cols-1 sm:grid-cols-2`.
  - Acciones: franja `border-t` con Aceptar (primary, con estado loading) y Cancelar (variant `danger`), ambos `h-[25px]`. En React el orden es Aceptar y luego Cancelar en rojo; respétalo.
  - Labels `text-[11px] font-medium text-muted-foreground`, asterisco rojo si es required, mensajes de error visibles.
  - [`frt-react/src/mod/tsk/tsk/tsk.form.tsx`, `frm/input.tsx`, `textarea.tsx`, `select.tsx`, `select-filter.tsx`, `date-input.tsx`, `form-actions.tsx`, `button.tsx` → `frt-angular/src/app/mod/tsk/tsk/tsk.form.ts` y componentes `frm` equivalentes]
- [ ] Detalle al estilo `DetailList` / `DetailField` / `MetadataBox`: título a ancho completo, estado con badge (no el valor crudo `red`), fecha formateada, tenant_id y user_id en mono, descripción, y caja de metadatos (id, activo/eliminado, created_at, updated_at, deleted_at). El detalle debe refrescar por `service.detail` si existe, con spinner `table.updatingDetail`. [`frt-react/src/mod/tsk/tsk/tsk.detail.tsx`, `detail-field.tsx`, `detail-list.tsx`, `metadata-box.tsx` → `frt-angular/src/app/mod/tsk/tsk/tsk.detail.ts` y componentes uix]
- [ ] **Borrar y restaurar deben pedir confirmación** en un modal (`table.confirmDeleteTitle` / `table.confirmRestoreTitle` y el mensaje con `{entity}` y `{label}`). Hoy Angular llama a `remove`/`restore` en el acto: es un bug funcional (en una prueba en la demo se borró una fila al primer clic, sin diálogo). [`crud-page.tsx` `ConfirmActionBody` → `crud-module-page.ts`]

### I. Iconos Lucide que hay que añadir en `icon.ts`

Además de los que ya están (`building-2`, `check`, `eye`, `eye-off`, `languages`, `log-in`, `maximize`, `minimize`, `moon`, `sun`, `user`), agrega al menos:

`archive`, `arrow-down`, `arrow-up`, `check-square`, `chevron-down`, `chevron-left`, `chevron-right`, `chevron-up`, `chevrons-left`, `chevrons-right`, `credit-card`, `download`, `file`, `file-code`, `file-spreadsheet`, `file-text`, `filter`, `info`, `key-round`, `layers`, `list-checks`, `loader-2`, `log-out`, `menu`, `pencil`, `plus`, `rotate-ccw`, `search`, `shield-check`, `toggle-left`, `toggle-right`, `trash-2`, `user-circle`, `users`, `x`.

Usa los paths oficiales de Lucide (stroke 1.75, viewBox 0 0 24 24), iguales a los que ya hay en `icon.ts`.

## Verificación (obligatoria)

Antes de hacer commit:

1. En `frt-angular`: lint, tests y build deben pasar (`ng lint` / el script del `package.json`, Vitest, build de producción). Incluye o actualiza tests de: orden por defecto (no se envía `order_by` al cargar), primer clic de sort, confirmación al borrar, y que el formulario de Task envía el payload correcto.
2. Compara capturas lado a lado de React y Angular (mismo viewport, p. ej. 1440×900 y un móvil ~390×844), modo claro y al menos una en modo oscuro:
   - `/login` (solo para no romper lo que ya está; no es el foco de este trabajo)
   - `/tasks` con sidebar abierto
   - `/tasks` con sidebar colapsado
   - header completo (logo, toggles, menú de cuenta abierto)
   - sidebar (grupos, ítem activo, tarjeta de tenant)
   - drawer móvil
   - modal de crear, de editar, de detalle y de confirmar borrado
3. Pruebas manuales en Tasks (usuario demo `user1@tenant1.com`):
   - Crear una tarea de prueba, editarla, ordenar por Título (asc luego desc), cambiar el tamaño de página y pasar a la última página, exportar al menos un formato si lo implementaste, filtrar una columna, buscar, alternar activos/eliminados (comprueba que la etiqueta no esté invertida).
   - Borrar debe abrir el modal de confirmación; cancélalo. Si llegas a borrar una fila de demo, restáurala.
   - El menú de cuenta abre Información y (si el rol lo permite) Cambio de contraseña. Salir cierra sesión.
   - En móvil, el botón de menú abre el drawer y se puede navegar a Tareas.
4. Commit en `main` (mensajes claros, solo archivos de `frt-angular` y lo estrictamente necesario). El push dispara el deploy en Render. Cuando el servicio `saas-starter-angular` esté en vivo, vuelve a abrir https://saas-starter-angular-zykt.onrender.com/tasks (Ctrl+F5) y confirma que el estilo coincide con React. Si el build de Render falla, corrígelo.

## Resultado esperado

Al terminar, una persona que abra las dos demos en ventanas paralelas debe reconocer el mismo panel: mismo header, mismo sidebar (grupos, iconos, tenant), misma tabla de Tareas (toolbar de iconos, badges, fechas, acciones, footer) y los mismos modales. Angular sigue siendo Angular (signals, Signal Forms, 25px, i18n, sin secretos en el repo).
