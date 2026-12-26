import { useRef, type ReactNode } from 'react';
import { Dialog } from '@base-ui/react';
import { Icon } from '.';
import { iconButtonClass } from './styles';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** Mantém aberto ao tocar fora, para não perder o que foi digitado. */
  keepOnOutsideClick?: boolean;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const SIZES = { sm: 'sm:max-w-sm', md: 'sm:max-w-md', lg: 'sm:max-w-xl' };

/** Popup de ação. O campo com `data-autofocus` recebe o foco ao abrir. */
export default function Modal({ open, onClose, title, description, keepOnOutsideClick, size = 'md', children }: ModalProps) {
  const popupRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }} disablePointerDismissal={keepOnOutsideClick}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-ink/80" />
        <Dialog.Popup
          ref={popupRef}
          initialFocus={() => popupRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? true}
          className={`sealed fixed z-50 inset-x-4 top-1/2 -translate-y-1/2 mx-auto max-w-lg ${SIZES[size]} max-h-[calc(100dvh-3rem)] flex flex-col bg-surface text-fg font-sans rounded-b-2xl focus:outline-none`}
        >
          <div className="flex items-start gap-3 px-5 sm:px-6 pt-5 pb-4">
            <div className="flex-1 min-w-0">
              <Dialog.Title className="text-lg font-bold">{title}</Dialog.Title>
              {description && <Dialog.Description className="text-sm text-muted mt-1">{description}</Dialog.Description>}
            </div>
            <Dialog.Close aria-label="Fechar" title="Fechar" className={`${iconButtonClass} -mt-1.5 -mr-2`}><Icon name="fa-xmark" /></Dialog.Close>
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 pt-1 pb-5 sm:pb-6">{children}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
