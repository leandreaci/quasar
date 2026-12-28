import { formatCurrency, roundMoney } from '../../utils/format';

/** "2026-12-28" → "28/12"; "2026-12" → "dez. de 26". No formato longo, com ano ou mês por extenso. */
export const pointLabel = (date: string, style: 'short' | 'long' = 'short'): string => {
  const [year, month, day] = date.split('-').map(Number);
  const value = new Date(year, month - 1, day ?? 1);
  if (day) {
    return value.toLocaleDateString('pt-BR', style === 'short' ? { day: '2-digit', month: '2-digit' } : { weekday: 'long', day: 'numeric', month: 'long' });
  }
  return style === 'short'
    ? `${value.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}/${String(year).slice(2)}`
    : value.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
};

/** Valor sem "R$", para as colunas da tabela. */
export const plain = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const signed = (value: number, format: (v: number) => string): string => {
  const rounded = roundMoney(value);
  if (!rounded) return format(0);
  return `${rounded > 0 ? '+' : '−'}\u00a0${format(Math.abs(rounded))}`;
};

export const signedCurrency = (value: number): string => signed(value, formatCurrency);
export const signedPlain = (value: number): string => signed(value, plain.format);

/** Marcas do eixo em números redondos (1, 2 ou 5 × 10ⁿ), sempre passando pelo zero. */
export const roundTicks = (min: number, max: number): number[] => {
  const span = Math.max(max, 0) - Math.min(min, 0) || 1;
  const magnitude = 10 ** Math.floor(Math.log10(span / 4));
  const step = [1, 2, 5, 10].map((n) => n * magnitude).find((s) => span / s <= 5) ?? 10 * magnitude;
  const first = Math.floor(Math.min(min, 0) / step);
  const last = Math.ceil(Math.max(max, 0) / step);
  return Array.from({ length: last - first + 1 }, (_, i) => roundMoney((first + i) * step));
};
