import { useCallback, useEffect, useRef, useState } from 'react';

export interface ToastState {
  message: string;
  type: 'success' | 'error';
}

export function useToast(duration = 4000) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const showToast = useCallback((message: string, type: ToastState['type'] = 'success') => {
    clearTimeout(timer.current);
    setToast({ message, type });
    timer.current = setTimeout(() => setToast(null), duration);
  }, [duration]);

  return { toast, showToast };
}
