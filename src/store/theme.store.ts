import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
  theme: Theme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleDarkMode: () => void;
  initializeTheme: () => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'system',
      isDark: false,

      setTheme: (theme: Theme) => {
        set({ theme });
        const isDark =
          theme === 'dark' ||
          (theme === 'system' &&
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);
        set({ isDark });
        applyTheme(isDark);
      },

      toggleDarkMode: () => {
        const current = get().theme;
        const next = current === 'light' ? 'dark' : current === 'dark' ? 'system' : 'light';
        get().setTheme(next);
      },

      initializeTheme: () => {
        const stored = localStorage.getItem('theme-preference') as Theme | null;
        const theme = stored || 'system';
        
        const isDark =
          theme === 'dark' ||
          (theme === 'system' &&
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

        set({ theme, isDark });
        applyTheme(isDark);

        // Listen for system theme changes
        if (typeof window !== 'undefined') {
          window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (get().theme === 'system') {
              set({ isDark: e.matches });
              applyTheme(e.matches);
            }
          });
        }
      },
    }),
    {
      name: 'theme-preference',
    }
  )
);

function applyTheme(isDark: boolean) {
  if (typeof window === 'undefined') return;
  
  const html = document.documentElement;
  if (isDark) {
    html.classList.add('dark');
    document.body.style.colorScheme = 'dark';
  } else {
    html.classList.remove('dark');
    document.body.style.colorScheme = 'light';
  }
}
