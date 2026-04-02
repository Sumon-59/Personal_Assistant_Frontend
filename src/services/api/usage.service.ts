import axios from 'axios';
import { apiClient } from './client';
import {
  usageEntrySchema,
  usageListSchema,
  usageReportSchema,
  type UsageEntry,
  type UsageList,
  type UsageReport,
} from './validation';
import { parseApiError } from './error';

export interface CreateUsageEntryRequest {
  name: string;
  type: 'app' | 'website' | 'other';
  duration: number;
  date: string;
  url?: string;
  category?: string;
}

export interface UpdateUsageEntryRequest extends Partial<CreateUsageEntryRequest> {}

export interface GetUsageEntriesParams {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
  type?: string;
  category?: string;
  sortBy?: string;
  sortOrder?: string;
}

export interface GetUsageReportParams {
  startDate?: string;
  endDate?: string;
  period?: 'daily' | 'weekly' | 'monthly';
  type?: string;
  category?: string;
}

/**
 * Usage Tracking Service - handles all usage tracking related API calls
 */
export const usageService = {
  /**
   * Get paginated list of usage entries with optional filters
   */
  async getEntries(params?: GetUsageEntriesParams): Promise<UsageList> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get<UsageList>(`${baseURL}/usage`, { params });
      return usageListSchema.parse(response.data);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get single usage entry by ID
   */
  async getEntry(id: string): Promise<UsageEntry> {
    try {
      const response = await apiClient.get<UsageEntry>(`/usage/${id}`);
      return usageEntrySchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Create new usage entry
   */
  async createEntry(data: CreateUsageEntryRequest): Promise<UsageEntry> {
    try {
      const response = await apiClient.post<UsageEntry>('/usage', data);
      return usageEntrySchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Update existing usage entry
   */
  async updateEntry(id: string, data: UpdateUsageEntryRequest): Promise<UsageEntry> {
    try {
      const response = await apiClient.put<UsageEntry>(`/usage/${id}`, data);
      return usageEntrySchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Delete usage entry
   */
  async deleteEntry(id: string): Promise<void> {
    try {
      await apiClient.delete(`/usage/${id}`);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get detailed usage report with analytics
   */
  async getReport(params?: GetUsageReportParams): Promise<UsageReport> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get<UsageReport>(`${baseURL}/usage/report`, { params });
      return usageReportSchema.parse(response.data);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get daily usage aggregates
   */
  async getDailyUsage(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<Array<{ date: string; totalDuration: number }>> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get<Array<{ date: string; totalDuration: number }>>(
        `${baseURL}/usage/daily`,
        { params }
      );
      return response.data;
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get usage statistics
   */
  async getStats(params?: { startDate?: string; endDate?: string }): Promise<{
    totalDuration: number;
    topApps: Array<{ name: string; duration: number }>;
    topWebsites: Array<{ name: string; duration: number }>;
    averageDailyUsage: number;
  }> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get(`${baseURL}/usage/stats`, { params });
      return response.data;
    } catch (error) {
      throw parseApiError(error);
    }
  },
};
