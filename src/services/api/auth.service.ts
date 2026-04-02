import { apiClient } from './client';
import {
  authResponseSchema,
  validatePremiumCodeResponseSchema,
  type AuthResponse,
  type ValidatePremiumCodeResponse,
} from './validation';
import { parseApiError } from './error';

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface GuestLoginRequest {
  guestId: string;
}

export interface PremiumCodeRequest {
  code: string;
}

/**
 * Auth Service - handles all authentication related API calls
 */
export const authService = {
  /**
   * Register a new user
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/register', data);
      return authResponseSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Login with email and password
   */
  async login(data: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', data);
      return authResponseSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Login as guest
   */
  async guestLogin(data: GuestLoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/guest-login', data);
      return authResponseSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Validate premium code without redeeming
   */
  async validatePremiumCode(data: PremiumCodeRequest): Promise<ValidatePremiumCodeResponse> {
    try {
      const response = await apiClient.post<ValidatePremiumCodeResponse>(
        '/auth/validate-premium-code',
        data
      );
      return validatePremiumCodeResponseSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Redeem a premium code
   */
  async redeemPremiumCode(data: PremiumCodeRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(
        '/auth/redeem-premium-code',
        data
      );
      return authResponseSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Logout and clear session
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout', {});
    } catch (error) {
      // Log error but don't throw - logout should always clear tokens
      console.error('Logout error:', error);
    }
  },

  /**
   * Get current authenticated user
   */
  async getCurrentUser() {
    try {
      const response = await apiClient.get<AuthResponse>('/auth/me');
      return response.user;
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get access token (for manual token management if needed)
   */
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  },

  /**
   * Clear tokens (for logout)
   */
  clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
};
