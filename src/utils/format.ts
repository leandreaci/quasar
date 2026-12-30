/**
 * Formats a raw numeric string into Brazilian Real currency format (e.g., 1.234,56).
 */
export const formatCurrencyInput = (value: string): string => {
  const cleanValue = value.replace(/\D/g, '');
  if (!cleanValue) return '';
  const numberValue = parseFloat(cleanValue) / 100;
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numberValue);
};

/**
 * Parses a BRL currency string (e.g., 1.234,56) back into a standard JS float number.
 */
export const parseCurrencyString = (value: string): number => {
  const cleanValue = value.replace(/\./g, '').replace(',', '.');
  const parsed = parseFloat(cleanValue);
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Formats a number to a Brazilian Real (BRL) currency string with the R$ symbol.
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

/** Avoids float leftovers such as 0.30000000000000004. */
export const roundMoney = (value: number): number => Math.round(value * 100) / 100;

/** Lowercase without accents, so "jose" finds "José". */
export const normalizeText = (text: string): string => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export const onlyDigits = (value: string): string => value.replace(/\D/g, '');

/**
 * Applies the Brazilian phone mask while typing: (11) 3456-7890 or (11) 98765-4321.
 */
export const formatPhone = (value: string): string => {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits;
  const split = digits.length > 10 ? 7 : 6;
  const suffix = digits.slice(split);
  return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}${suffix && `-${suffix}`}`;
};

/** Local day as YYYY-MM-DD (toISOString would shift to UTC at night). */
export const localDay = (date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** Data e hora curtas, no horário de quem está vendo: "30/12/2026, 19:31". */
export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
