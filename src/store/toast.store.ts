import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number; // in milliseconds, 0 = persistent
}

interface ToastStore {
  toasts: Toast[];
  addToast: (type: ToastType, message: string, duration?: number) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  success: (message: string, duration?: number) => string;
  error: (message: string, duration?: number) => string;
  info: (message: string, duration?: number) => string;
  warning: (message: string, duration?: number) => string;
}

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],

  addToast: (type: ToastType, message: string, duration = 5000) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    
    set((state) => ({
      toasts: [...state.toasts, { id, type, message, duration }],
    }));

    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }

    return id;
  },

  removeToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },

  success: (message: string, duration?: number) => {
    return get().addToast('success', message, duration);
  },

  error: (message: string, duration?: number) => {
    return get().addToast('error', message, duration);
  },

  info: (message: string, duration?: number) => {
    return get().addToast('info', message, duration);
  },

  warning: (message: string, duration?: number) => {
    return get().addToast('warning', message, duration);
  },
}));

// Custom hook for easier usage
export const useToast = () => {
  const { success, error, info, warning } = useToastStore();

  return {
    success,
    error,
    info,
    warning,
  };
};
