export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-void hover:bg-void-strong text-white disabled:bg-raised disabled:text-faint',
  secondary: 'bg-raised hover:bg-line text-fg disabled:text-faint disabled:hover:bg-raised',
  quiet: 'text-muted hover:text-fg hover:bg-raised disabled:text-faint disabled:hover:bg-transparent',
  danger: 'bg-rose-700 hover:bg-rose-800 text-white disabled:bg-raised disabled:text-faint',
};

const BUTTON_SIZES = {
  sm: 'h-10 px-3 text-xs',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-5 text-base w-full',
};

/** Classe única de botão; também serve para <Link> com aparência de botão. */
export const buttonClass = (variant: ButtonVariant = 'primary', size: keyof typeof BUTTON_SIZES = 'md') =>
  `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]}`;

export const iconButtonClass =
  'h-10 w-10 inline-flex items-center justify-center rounded-lg text-muted hover:bg-raised hover:text-fg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0';

export const linkClass = 'inline-flex items-center min-h-10 text-sm font-semibold text-void-soft hover:underline underline-offset-4 cursor-pointer';

export const inputClass = (hasError?: boolean) =>
  `w-full h-11 px-3.5 bg-ink border rounded-xl text-base sm:text-sm font-medium placeholder:text-faint focus:outline-none focus:ring-2 focus:ring-void/40 focus:border-void-soft transition-colors ${hasError ? 'border-rose-500' : 'border-line'}`;
