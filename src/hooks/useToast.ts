import { useUIStore, type ToastItem } from '../stores/uiStore';

export function useToast() {
  const addToast = useUIStore((s) => s.addToast);
  const removeToast = useUIStore((s) => s.removeToast);

  const showToast = (message: string, type: ToastItem['type'] = 'info') => {
    addToast(message, type);
  };

  return { showToast, removeToast };
}
