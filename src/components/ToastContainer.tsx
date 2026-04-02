import { useToastStore, type Toast } from '@/store/toast.store';

const toastStyles = {
  success: {
    bg: 'bg-green-50 dark:bg-green-900',
    border: 'border-green-200 dark:border-green-700',
    text: 'text-green-800 dark:text-green-100',
    icon: '✓',
    iconColor: 'text-green-600 dark:text-green-300',
  },
  error: {
    bg: 'bg-red-50 dark:bg-red-900',
    border: 'border-red-200 dark:border-red-700',
    text: 'text-red-800 dark:text-red-100',
    icon: '✕',
    iconColor: 'text-red-600 dark:text-red-300',
  },
  info: {
    bg: 'bg-blue-50 dark:bg-blue-900',
    border: 'border-blue-200 dark:border-blue-700',
    text: 'text-blue-800 dark:text-blue-100',
    icon: 'ℹ',
    iconColor: 'text-blue-600 dark:text-blue-300',
  },
  warning: {
    bg: 'bg-yellow-50 dark:bg-yellow-900',
    border: 'border-yellow-200 dark:border-yellow-700',
    text: 'text-yellow-800 dark:text-yellow-100',
    icon: '⚠',
    iconColor: 'text-yellow-600 dark:text-yellow-300',
  },
};

function ToastItem({ toast }: { toast: Toast }) {
  const { removeToast } = useToastStore();
  const style = toastStyles[toast.type];

  return (
    <div
      className={`${style.bg} border ${style.border} px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slideIn`}
      role="status"
      aria-live="polite"
    >
      <div className={`text-xl font-bold ${style.iconColor}`}>{style.icon}</div>
      <p className={`text-sm font-medium flex-1 ${style.text}`}>{toast.message}</p>
      <button
        onClick={() => removeToast(toast.id)}
        className={`${style.text} hover:opacity-70 transition text-lg leading-none`}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}

export function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts);

  return (
    <div
      className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} />
        </div>
      ))}
    </div>
  );
}
