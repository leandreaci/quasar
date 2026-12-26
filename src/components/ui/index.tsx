import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router';
import type { ToastState } from '../../hooks/useToast';
import { iconButtonClass, linkClass } from './styles';

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <i className={`fa-solid ${name} ${className}`} aria-hidden="true"></i>;
}

export type Rarity = 'mythic' | 'rare' | 'uncommon' | 'common';

const GEM_COLORS: Record<Rarity, string> = {
  mythic: 'bg-mythic',
  rare: 'bg-rare',
  uncommon: 'bg-uncommon',
  common: 'bg-common',
};

/** Gema de raridade. É sempre acompanhada de texto: a cor nunca informa sozinha. */
export function Gem({ rarity }: { rarity: Rarity }) {
  return <i className={`gem ${GEM_COLORS[rarity]}`} aria-hidden="true"></i>;
}

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  back?: { to: string; label: string };
  children?: ReactNode;
}

export function PageHeader({ title, description, back, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
      <div className="flex items-start gap-2 min-w-0">
        {back && (
          <Link to={back.to} aria-label={back.label} title={back.label} className={`${iconButtonClass} -ml-2`}>
            <Icon name="fa-arrow-left" />
          </Link>
        )}
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight text-balance break-words">{title}</h1>
          {description && <p className="text-muted mt-1">{description}</p>}
        </div>
      </div>
      {children}
    </header>
  );
}

export function Stats({ children }: { children: ReactNode }) {
  return <dl className="flex flex-wrap gap-x-10 gap-y-4">{children}</dl>;
}

export function Stat({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`text-2xl font-bold ${className}`}>{children}</dd>
    </div>
  );
}

/** Painel lacrado: no máximo um por tela, sempre com a ação principal. */
export function SealedPanel({ children, ref, label }: { children: ReactNode; ref?: Ref<HTMLElement>; label?: string }) {
  return (
    <aside ref={ref} aria-label={label} className="sealed bg-surface rounded-b-2xl p-5 sm:p-6 mt-2.5 scroll-mt-24 xl:sticky xl:top-24">
      {children}
    </aside>
  );
}

export function PanelHeading({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <div>
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="text-sm text-muted mt-1">{description}</p>}
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-xs text-rose-300 font-medium flex items-center gap-1.5 mt-1.5">
      <Icon name="fa-circle-exclamation" />
      {message}
    </p>
  );
}

export function Field({ label, children, error, hint }: { label: string; children: ReactNode; error?: string; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-muted mb-1.5">{label}</span>
      {children}
      {hint && !error && <span className="block text-xs text-muted mt-1.5">{hint}</span>}
      <FieldError message={error} />
    </label>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="py-12 px-4 text-center">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="py-12 px-4 text-center">
      <p className="font-semibold text-rose-300">{message}</p>
      <p className="mt-1 text-sm text-muted">Confira a conexão com o servidor.</p>
      <button type="button" onClick={onRetry} className={`mt-3 ${linkClass}`}>Tentar de novo</button>
    </div>
  );
}

export function ListSkeleton({ rows = 5, label }: { rows?: number; label: string }) {
  return (
    <div role="status" className="divide-y divide-line-soft">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 py-4 motion-safe:animate-pulse">
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-2/5 rounded bg-raised" />
            <div className="h-3 w-1/4 rounded bg-surface" />
          </div>
          <div className="h-3.5 w-20 rounded bg-raised" />
        </div>
      ))}
    </div>
  );
}

export function Toast({ toast }: { toast: ToastState | null }) {
  return (
    <div aria-live="polite" className="fixed top-20 inset-x-4 sm:left-auto sm:right-8 sm:max-w-md z-60 pointer-events-none">
      {toast && (
        <p className={`px-4 py-3 rounded-xl bg-raised border text-sm font-semibold flex items-center gap-2.5 ${toast.type === 'success' ? 'border-emerald-500/40 text-emerald-300' : 'border-rose-500/40 text-rose-300'}`}>
          <Icon name={toast.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'} />
          {toast.message}
        </p>
      )}
    </div>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex h-11 rounded-xl bg-surface border border-line">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`flex-1 px-3.5 rounded-[11px] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${o.value === value ? 'bg-void text-white' : 'text-muted hover:text-fg'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
