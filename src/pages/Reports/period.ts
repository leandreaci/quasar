import { localDay } from '../../utils/format';

export interface Period {
  from: string;
  to: string;
}

export type Preset = 'today' | 'month' | 'lastMonth' | 'year';

export const presetPeriod = (preset: Preset): Period => {
  const now = new Date();
  const [year, month] = [now.getFullYear(), now.getMonth()];
  switch (preset) {
    case 'today': return { from: localDay(now), to: localDay(now) };
    case 'month': return { from: localDay(new Date(year, month, 1)), to: localDay(now) };
    case 'lastMonth': return { from: localDay(new Date(year, month - 1, 1)), to: localDay(new Date(year, month, 0)) };
    case 'year': return { from: localDay(new Date(year, 0, 1)), to: localDay(now) };
  }
};

export const parseDay = (day: string): Date => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
};

export const addDays = (day: string, count: number): string => {
  const date = parseDay(day);
  date.setDate(date.getDate() + count);
  return localDay(date);
};

/** Mesmas regras da API. Enquanto o ano é digitado, o campo passa por datas como 0002-01-01. */
export const periodError = ({ from, to }: Period, max: { years: number } | { days: number }): string | null => {
  if (!from || !to) return 'Preencha as duas datas.';
  if (from < '2000-01-01') return 'Confira o ano da data inicial.';
  if (from > to) return 'A data inicial precisa vir antes da final.';
  if ('years' in max) {
    return to > `${Number(from.slice(0, 4)) + max.years}${from.slice(4)}` ? `Escolha um período de até ${max.years} anos.` : null;
  }
  return to > addDays(from, max.days - 1) ? `Escolha um período de até ${max.days} dias.` : null;
};
