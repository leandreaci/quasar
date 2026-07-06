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
