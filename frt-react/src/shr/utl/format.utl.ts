const ISO_DATE_TIME_FORMATTER = new Intl.DateTimeFormat('es-ES', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

const DATE_ONLY_FORMATTER = new Intl.DateTimeFormat('es-ES', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'UTC',
});

/** Formats an ISO timestamp in local `es-ES` date + time (`DD/MM/YYYY, HH:mm`). */
export const formatIsoDate = (iso: string | null | undefined): string => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return ISO_DATE_TIME_FORMATTER.format(date);
};

/** Formats an ISO date string as UTC calendar date (`DD/MM/YYYY`). */
export const formatDateOnly = (iso: string | null | undefined): string => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return DATE_ONLY_FORMATTER.format(date);
};

/** Extracts `YYYY-MM-DD` for `<input type="date">` controls. */
export const toDateInputValue = (iso: string | null | undefined): string => {
  if (!iso) return '';
  return iso.slice(0, 10);
};

/** Normalizes a `<input type="date">` value to `YYYY-MM-DD` or `null` when empty. */
// Contrato de la API (NestJS y Django): fechas como YYYY-MM-DD estricto.
export const fromDateInputValue = (dateStr: string): string | null => {
  const trimmed = dateStr.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, 10);
};

/** Formats a numeric/decimal string amount in the given ISO currency code. */
export const formatCurrency = (amount: string | number, currency = 'USD'): string => {
  const numeric = typeof amount === 'string' ? Number(amount) : amount;
  if (Number.isNaN(numeric)) return `${amount} ${currency}`;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numeric);
  } catch {
    return `${numeric.toFixed(2)} ${currency}`;
  }
};

/** Truncates a UUID to its first 8 characters with ellipsis for table display. */
export const shortUuid = (uuid: string | null | undefined): string => {
  if (!uuid) return '—';
  if (uuid.length <= 8) return uuid;
  return `${uuid.slice(0, 8)}…`;
};
