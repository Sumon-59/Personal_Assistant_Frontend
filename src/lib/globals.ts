/**
 * Global frontend features and utilities
 * 
 * This file exports all commonly used hooks and utilities for the application
 */

// Toast Notifications
export { useToast, useToastStore } from '@/store/toast.store';
export type { Toast, ToastType } from '@/store/toast.store';

// Theme Management
export { useThemeStore } from '@/store/theme.store';
export type { Theme } from '@/store/theme.store';

// Auth
export { useAuth } from '@/contexts/AuthContext';
export { useAuthStore } from '@/store/auth.store';

/**
 * Usage Examples:
 * 
 * 1. Toast Notifications:
 * 
 *    import { useToast } from '@/lib/globals';
 * 
 *    export function MyComponent() {
 *      const { success, error, info, warning } = useToast();
 * 
 *      return (
 *        <button onClick={() => success('Operation successful!')}>
 *          Show Success
 *        </button>
 *      );
 *    }
 * 
 * 2. Dark Mode Toggle:
 * 
 *    import { useThemeStore } from '@/lib/globals';
 * 
 *    export function MyComponent() {
 *      const { theme, setTheme, isDark } = useThemeStore();
 * 
 *      return (
 *        <button onClick={() => setTheme(isDark ? 'light' : 'dark')}>
 *          Toggle Dark Mode
 *        </button>
 *      );
 *    }
 * 
 * 3. Protected Pages:
 * 
 *    Use the ProtectedRoute component wrapper or check isAuthenticated
 *    from useAuth() hook.
 * 
 *    import { useAuth } from '@/lib/globals';
 * 
 *    export function ProtectedPage() {
 *      const { isAuthenticated } = useAuth();
 * 
 *      if (!isAuthenticated) {
 *        return <div>Not authenticated</div>;
 *      }
 * 
 *      return <div>Protected content</div>;
 *    }
 */
