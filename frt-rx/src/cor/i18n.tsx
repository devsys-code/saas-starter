import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { ENV } from './env.ts';
import { I18nContext, type I18nContextValue, type Locale } from './i18n-context.ts';

const STORAGE_KEY = 'app_locale';

const MESSAGES: Record<Locale, Record<string, string>> = {
  es: {
    'app.title': 'Panel de Gestión',
    'nav.tasks': 'Tarea',
    'common.loading': 'Cargando...',
    'common.save': 'Guardar',
    'common.saving': 'Guardando...',
    'common.cancel': 'Cancelar',
    'common.create': 'Crear',
    'common.edit': 'Editar',
    'common.detail': 'Detalle',
    'common.delete': 'Eliminar',
    'common.restore': 'Restaurar',
    'common.refresh': 'Actualizar',
    'common.export': 'Exportar',
    'common.exportCsv': 'Exportar CSV',
    'common.exportXml': 'Exportar XML',
    'common.search': 'Buscar...',
    'common.filters': 'Filtros',
    'common.clearFilters': 'Limpiar filtros',
    'common.actions': 'Acciones',
    'common.noData': 'No se encontraron registros.',
    'common.active': 'Activo',
    'common.inactive': 'Inactivo',
    'common.all': 'Todos',
    'common.yes': 'Sí',
    'common.no': 'No',
    'common.theme': 'Cambiar tema',
    'common.language': 'Idioma',
    'common.confirmDelete': '¿Deseas desactivar este registro?',
    'common.confirmRestore': '¿Deseas restaurar este registro?',
    'common.clear': 'Limpiar',
    'common.apply': 'Aplicar',
    'common.close': 'Cerrar',
    'common.confirm': 'Confirmar',
    'common.confirmTitle': 'Confirmar acción',
    'table.filterColumn': 'Filtrar {column}',
    'table.filterMode.contains': 'Contiene',
    'table.filterMode.startswith': 'Empieza por',
    'table.filterMode.endswith': 'Termina en',
    'table.filterMode.exact': 'Exacto',
    'table.filterValuePlaceholder': 'Valor...',
    'table.dateExact': 'Fecha exacta',
    'table.dateFrom': 'Desde',
    'table.dateTo': 'Hasta',
    'table.viewDeleted': 'Ver eliminados',
    'table.viewActive': 'Ver activos',
    'table.selectedCount': '{count} seleccionados',
    'table.allRecords': 'Todos los registros',
    'table.closeExport': 'Cerrar exportación',
    'table.downloadFiles': 'Descargar archivos',
    'table.downloadSingle': 'Descargar individual',
    'table.downloadZip': 'Descargar ZIP',
    'table.compressZip': 'Comprimir en ZIP',
    'table.filterSelected': 'Filtrar {count} seleccionados',
    'table.clearIdFilter': 'Quitar filtro por selección',
    'table.selectRowsToFilter': 'Selecciona filas para filtrar',
    'table.selectRow': 'Seleccionar fila',
    'table.exportLimitExceeded': 'La exportación supera el máximo de {max} registros ({total}). Aplica filtros para reducir el resultado.',
    'pagination.showing': 'Mostrando {from}-{to} de {total}',
    'pagination.range': '{from}-{to} de {total}',
    'pagination.page': 'Página {page} de {last}',
    'pagination.size': 'Filas',
    'pagination.first': 'Primera página',
    'pagination.prev': 'Anterior',
    'pagination.next': 'Siguiente',
    'pagination.last': 'Última página',
    'task.module': 'Módulo TSK',
    'task.titlePage': 'Gestión de Tareas',
    'task.subtitle': 'Administra tareas, estados, filtros avanzados y borrado lógico.',
    'task.new': 'Nueva tarea',
    'task.editTitle': 'Editar tarea',
    'task.detailTitle': 'Detalle de tarea',
    'task.field.id': 'ID',
    'task.field.title': 'Título',
    'task.field.description': 'Descripción',
    'task.field.status': 'Estado',
    'task.field.isActive': 'Estado registro',
    'task.field.createdAt': 'Creado',
    'task.field.updatedAt': 'Actualizado',
    'task.field.deletedAt': 'Eliminado',
    'task.status.red': 'Rojo (Urgente)',
    'task.status.yellow': 'Amarillo (En progreso)',
    'task.status.green': 'Verde (Completado)',
    'task.validation.titleRequired': 'El título es obligatorio (1 a 200 caracteres).',
    'task.validation.descriptionMax': 'La descripción no puede superar 2000 caracteres.',
    'task.exportEmpty': 'No hay tareas para exportar.',
    'error.generic': 'Ocurrió un error al procesar la solicitud.',
  },
  en: {
    'app.title': 'Management Console',
    'nav.tasks': 'Task',
    'common.loading': 'Loading...',
    'common.save': 'Save',
    'common.saving': 'Saving...',
    'common.cancel': 'Cancel',
    'common.create': 'Create',
    'common.edit': 'Edit',
    'common.detail': 'Detail',
    'common.delete': 'Delete',
    'common.restore': 'Restore',
    'common.refresh': 'Refresh',
    'common.export': 'Export',
    'common.exportCsv': 'Export CSV',
    'common.exportXml': 'Export XML',
    'common.search': 'Search...',
    'common.filters': 'Filters',
    'common.clearFilters': 'Clear filters',
    'common.actions': 'Actions',
    'common.noData': 'No records found.',
    'common.active': 'Active',
    'common.inactive': 'Inactive',
    'common.all': 'All',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.theme': 'Toggle theme',
    'common.language': 'Language',
    'common.confirmDelete': 'Do you want to deactivate this record?',
    'common.confirmRestore': 'Do you want to restore this record?',
    'common.clear': 'Clear',
    'common.apply': 'Apply',
    'common.close': 'Close',
    'common.confirm': 'Confirm',
    'common.confirmTitle': 'Confirm action',
    'table.filterColumn': 'Filter {column}',
    'table.filterMode.contains': 'Contains',
    'table.filterMode.startswith': 'Starts with',
    'table.filterMode.endswith': 'Ends with',
    'table.filterMode.exact': 'Exact',
    'table.filterValuePlaceholder': 'Value...',
    'table.dateExact': 'Exact date',
    'table.dateFrom': 'From',
    'table.dateTo': 'To',
    'table.viewDeleted': 'View deleted',
    'table.viewActive': 'View active',
    'table.selectedCount': '{count} selected',
    'table.allRecords': 'All records',
    'table.closeExport': 'Close export',
    'table.downloadFiles': 'Download files',
    'table.downloadSingle': 'Download individually',
    'table.downloadZip': 'Download ZIP',
    'table.compressZip': 'Compress as ZIP',
    'table.filterSelected': 'Filter {count} selected',
    'table.clearIdFilter': 'Clear selection filter',
    'table.selectRowsToFilter': 'Select rows to filter',
    'table.selectRow': 'Select row',
    'table.exportLimitExceeded': 'Export exceeds the maximum of {max} records ({total}). Apply filters to narrow down the results.',
    'pagination.showing': 'Showing {from}-{to} of {total}',
    'pagination.range': '{from}-{to} of {total}',
    'pagination.page': 'Page {page} of {last}',
    'pagination.size': 'Rows',
    'pagination.first': 'First page',
    'pagination.prev': 'Previous',
    'pagination.next': 'Next',
    'pagination.last': 'Last page',
    'task.module': 'TSK Module',
    'task.titlePage': 'Task Management',
    'task.subtitle': 'Manage tasks, statuses, advanced filters and soft deletes.',
    'task.new': 'New task',
    'task.editTitle': 'Edit task',
    'task.detailTitle': 'Task detail',
    'task.field.id': 'ID',
    'task.field.title': 'Title',
    'task.field.description': 'Description',
    'task.field.status': 'Status',
    'task.field.isActive': 'Record state',
    'task.field.createdAt': 'Created',
    'task.field.updatedAt': 'Updated',
    'task.field.deletedAt': 'Deleted',
    'task.status.red': 'Red (Urgent)',
    'task.status.yellow': 'Yellow (In progress)',
    'task.status.green': 'Green (Completed)',
    'task.validation.titleRequired': 'Title is required (1 to 200 characters).',
    'task.validation.descriptionMax': 'Description cannot exceed 2000 characters.',
    'task.exportEmpty': 'There are no tasks to export.',
    'error.generic': 'An error occurred while processing the request.',
  },
};

function readInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'es' || stored === 'en') return stored;
  } catch {
    // ignore storage errors
  }
  return ENV.defaultLocale;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      let text = MESSAGES[locale][key] ?? key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          text = text.replaceAll(`{${k}}`, String(v));
        }
      }
      return text;
    },
    [locale],
  );

  const formatDate = useCallback(
    (iso: string | null | undefined) => {
      if (!iso) return '—';
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return iso;
      return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
    },
    [locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, formatDate }),
    [locale, setLocale, t, formatDate],
  );

  return <I18nContext value={value}>{children}</I18nContext>;
}
