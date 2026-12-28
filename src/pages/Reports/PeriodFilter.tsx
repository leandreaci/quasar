import { Segmented } from '../../components/ui';
import { inputClass } from '../../components/ui/styles';
import { presetPeriod, type Period, type Preset } from './period';

const LABELS: Record<Preset, string> = { today: 'Hoje', month: 'Este mês', lastMonth: 'Mês passado', year: 'Este ano' };

interface PeriodFilterProps {
  period: Period;
  presets: readonly Preset[];
  error: string | null;
  onChange: (period: Period) => void;
}

export default function PeriodFilter({ period, presets, error, onChange }: PeriodFilterProps) {
  const selected = presets.find((p) => {
    const { from, to } = presetPeriod(p);
    return from === period.from && to === period.to;
  });
  const field = (label: string, key: keyof Period) => (
    <label>
      <span className="block text-xs font-semibold text-muted mb-1.5">{label}</span>
      <input
        type="date"
        value={period[key]}
        onChange={(e) => onChange({ ...period, [key]: e.target.value })}
        aria-describedby={error ? 'period-error' : undefined}
        className={`${inputClass(!!error)} px-2.5!`}
      />
    </label>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3">
        <Segmented<Preset | ''>
          label="Período"
          value={selected ?? ''}
          options={presets.map((value) => ({ value, label: LABELS[value] }))}
          onChange={(p) => p && onChange(presetPeriod(p))}
        />
        <div className="grid grid-cols-2 max-[359px]:grid-cols-1 gap-3 sm:w-84">
          {field('De', 'from')}
          {field('Até', 'to')}
        </div>
      </div>
      {error && <p id="period-error" role="alert" className="mt-2 text-sm text-rose-300">{error}</p>}
    </div>
  );
}
