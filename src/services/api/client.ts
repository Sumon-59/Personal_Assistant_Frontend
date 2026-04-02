import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { STORAGE_KEYS } from '@/utils/constants';

export interface ApiResponse<T = any> {
  statusCode: number;
  message: string;
  data: T;
}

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

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: {
    id: string;
    email: string;
    name?: string;
    isPremium?: boolean;
  };
}

export interface ValidatePremiumCodeResponse {
  valid: boolean;
  message: string;
  user?: AuthResponse['user'];
}

export interface ErrorResponse {
  statusCode: number;
  message: string;
  error?: string;
}

class ApiClient {
  private client: AxiosInstance;
  private apiUrl: string;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: string) => void;
    reject: (reason?: any) => void;
  }> = [];

  constructor() {
    this.apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    
    this.client = axios.create({
      baseURL: this.apiUrl,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true, // Include HttpOnly cookies
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor - add token from localStorage or cookies
    this.client.interceptors.request.use((config) => {
      const token = this.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor - handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError<ErrorResponse>) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        // Handle 401 with token refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (!this.isRefreshing) {
            this.isRefreshing = true;

            try {
              const newToken = await this.refreshAccessToken();
              this.isRefreshing = false;

              // Retry original request with new token
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
              }
              return this.client(originalRequest);
            } catch (refreshError) {
              this.isRefreshing = false;
              this.clearTokens();
              if (typeof window !== 'undefined') {
                window.location.href = '/login';
              }
              return Promise.reject(refreshError);
            }
          }

          // Queue failed requests while refresh is in progress
          return new Promise((resolve, reject) => {
            this.failedQueue.push({ resolve, reject });
          }).then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return this.client(originalRequest);
          });
        }

        // Clear tokens and redirect on 401 without retry
        if (error.response?.status === 401) {
          this.clearTokens();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  private getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  }

  private setAccessToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    }
  }

  private setRefreshToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
    }
  }

  private clearTokens(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    }
  }

  private async refreshAccessToken(): Promise<string> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await axios.post<ApiResponse<AuthResponse>>(
        `${this.apiUrl}/auth/refresh`,
        { refreshToken },
        { withCredentials: true }
      );

      const { accessToken, refreshToken: newRefreshToken } = response.data.data;
      this.setAccessToken(accessToken);
      
      if (newRefreshToken) {
        this.setRefreshToken(newRefreshToken);
      }

      // Process queued requests
      this.failedQueue.forEach(({ resolve }) => resolve(accessToken));
      this.failedQueue = [];

      return accessToken;
    } catch (error) {
      this.failedQueue = [];
      throw error;
    }
  }

  // Auth endpoints
  async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await this.client.post<ApiResponse<AuthResponse>>(
        '/auth/register',
        data
      );
      this.storeTokens(response.data.data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await this.client.post<ApiResponse<AuthResponse>>(
        '/auth/login',
        data
      );
      this.storeTokens(response.data.data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async guestLogin(data: GuestLoginRequest): Promise<AuthResponse> {
    try {
      const response = await this.client.post<ApiResponse<AuthResponse>>(
        '/auth/guest-login',
        data
      );
      this.storeTokens(response.data.data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async validatePremiumCode(data: PremiumCodeRequest): Promise<ValidatePremiumCodeResponse> {
    try {
      const response = await this.client.post<ApiResponse<ValidatePremiumCodeResponse>>(
        '/auth/validate-premium-code',
        data
      );
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async redeemPremiumCode(data: PremiumCodeRequest): Promise<AuthResponse> {
    try {
      const response = await this.client.post<ApiResponse<AuthResponse>>(
        '/auth/redeem-premium-code',
        data
      );
      this.storeTokens(response.data.data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async logout(): Promise<void> {
    try {
      await this.client.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearTokens();
    }
  }

  async getCurrentUser() {
    try {
      const response = await this.client.get('/auth/me');
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Generic request methods
  async get<T = any>(url: string) {
    try {
      const response = await this.client.get<ApiResponse<T>>(url);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async post<T = any>(url: string, data?: any) {
    try {
      const response = await this.client.post<ApiResponse<T>>(url, data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async put<T = any>(url: string, data?: any) {
    try {
      const response = await this.client.put<ApiResponse<T>>(url, data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete<T = any>(url: string) {
    try {
      const response = await this.client.delete<ApiResponse<T>>(url);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Expense endpoints
  async getExpenses(params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    startDate?: string;
    endDate?: string;
    sortBy?: 'date' | 'amount' | 'title';
    sortOrder?: 'asc' | 'desc';
  }) {
    try {
      const response = await this.client.get('/expenses', { params });
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getExpenseById(id: string) {
    try {
      const response = await this.client.get(`/expenses/${id}`);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createExpense(data: any) {
    try {
      const response = await this.client.post('/expenses', data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateExpense(id: string, data: any) {
    try {
      const response = await this.client.put(`/expenses/${id}`, data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteExpense(id: string) {
    try {
      const response = await this.client.delete(`/expenses/${id}`);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Market Price endpoints
  async getMarketPrices(params?: {
    symbols?: string[];
    currency?: string;
    limit?: number;
  }) {
    try {
      const response = await this.client.get('/market-prices', { params });
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getMarketPriceHistory(symbol: string, params?: {
    currency?: string;
    timeframe?: string;
    limit?: number;
  }) {
    try {
      const response = await this.client.get(`/market-prices/${symbol}/history`, { params });
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Subscription endpoints
  async getSubscriptions(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    try {
      const response = await this.client.get('/subscriptions', { params });
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getSubscriptionById(id: string) {
    try {
      const response = await this.client.get(`/subscriptions/${id}`);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createSubscription(data: any) {
    try {
      const response = await this.client.post('/subscriptions', data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateSubscription(id: string, data: any) {
    try {
      const response = await this.client.put(`/subscriptions/${id}`, data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteSubscription(id: string) {
    try {
      const response = await this.client.delete(`/subscriptions/${id}`);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Usage tracking endpoints
  async getUsageEntries(params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
    type?: string;
    category?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    try {
      const response = await this.client.get('/usage', { params });
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getUsageEntry(id: string) {
    try {
      const response = await this.client.get(`/usage/${id}`);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getDailyUsage(params?: {
    startDate?: string;
    endDate?: string;
    type?: string;
    category?: string;
  }) {
    try {
      const response = await this.client.get('/usage/daily', { params });
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getUsageReport(params?: {
    startDate?: string;
    endDate?: string;
    period?: string;
    type?: string;
    category?: string;
  }) {
    try {
      const response = await this.client.get('/usage/report', { params });
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createUsageEntry(data: any) {
    try {
      const response = await this.client.post('/usage', data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateUsageEntry(id: string, data: any) {
    try {
      const response = await this.client.put(`/usage/${id}`, data);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteUsageEntry(id: string) {
    try {
      const response = await this.client.delete(`/usage/${id}`);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private storeTokens(response: AuthResponse): void {
    this.setAccessToken(response.accessToken);
    if (response.refreshToken) {
      this.setRefreshToken(response.refreshToken);
    }
  }

  private handleError(error: any): Error {
    if (axios.isAxiosError(error)) {
      const errorData = error.response?.data as ErrorResponse;
      const message = errorData?.message || error.message || 'An error occurred';
      return new Error(message);
    }
    return error instanceof Error ? error : new Error('An unknown error occurred');
  }
}

export const apiClient = new ApiClient();
