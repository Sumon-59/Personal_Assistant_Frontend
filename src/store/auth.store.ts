import { create } from 'zustand';
import { apiClient } from '@/services/api/client';

interface User {
  id: string;
  email: string;
  name?: string;
  isPremium?: boolean;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Auth actions
  register: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  guestLogin: (guestId: string) => Promise<void>;
  validatePremiumCode: (code: string) => Promise<{ valid: boolean; message: string }>;
  redeemPremiumCode: (code: string) => Promise<void>;
  logout: () => Promise<void>;
  
  // Utility actions
  setToken: (token: string | null) => void;
  clearError: () => void;
  updateUser: (user: User) => void;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  register: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.register({ email, password });
      set({
        user: response.user,
        token: response.accessToken,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.login({ email, password });
      set({
        user: response.user,
        token: response.accessToken,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  guestLogin: async (guestId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.guestLogin({ guestId });
      set({
        user: response.user,
        token: response.accessToken,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Guest login failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  validatePremiumCode: async (code: string) => {
    try {
      const response = await apiClient.validatePremiumCode({ code });
      return {
        valid: response.valid,
        message: response.message,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Validation failed';
      set({ error: message });
      throw error;
    }
  },

  redeemPremiumCode: async (code: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.redeemPremiumCode({ code });
      set({
        user: response.user,
        token: response.accessToken,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Premium code redemption failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await apiClient.logout();
      set({
        user: null,
        token: null,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed';
      set({ error: message, isLoading: false });
    }
  },

  setToken: (token: string | null) => {
    set({ token });
  },

  clearError: () => set({ error: null }),

  updateUser: (user: User) => {
    set({ user });
  },

  initializeAuth: async () => {
    if (typeof window === 'undefined') return;
    
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    set({ token, isLoading: true });
    try {
      const user = await apiClient.getCurrentUser();
      set({ user, isLoading: false });
    } catch {
      // Token is invalid, clear it
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ token: null, user: null, isLoading: false });
    }
  },
}));
