import axios from 'axios';
import { apiClient } from './client';
import {
  subscriptionSchema,
  subscriptionListSchema,
  type Subscription,
  type SubscriptionList,
} from './validation';
import { parseApiError } from './error';

export interface CreateSubscriptionRequest {
  name: string;
  description?: string;
  planType: string;
  category?: string;
  cost: number;
  currency: string;
  startDate: string;
  endDate?: string;
  billingCycle: 'monthly' | 'quarterly' | 'semi-annual' | 'annual' | 'one-time';
  website?: string;
  autoRenew?: boolean;
  notificationEnabled?: boolean;
  notificationDaysBefore?: number;
  notes?: string;
}

export interface UpdateSubscriptionRequest extends Partial<CreateSubscriptionRequest> {}

export interface GetSubscriptionsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: string;
}

/**
 * Subscriptions Service - handles all subscription related API calls
 */
export const subscriptionsService = {
  /**
   * Get paginated list of subscriptions with optional filters
   */
  async getList(params?: GetSubscriptionsParams): Promise<SubscriptionList> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get<SubscriptionList>(`${baseURL}/subscriptions`, { params });
      return subscriptionListSchema.parse(response.data);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get single subscription by ID
   */
  async getById(id: string): Promise<Subscription> {
    try {
      const response = await apiClient.get<Subscription>(`/subscriptions/${id}`);
      return subscriptionSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Create new subscription
   */
  async create(data: CreateSubscriptionRequest): Promise<Subscription> {
    try {
      const response = await apiClient.post<Subscription>('/subscriptions', data);
      return subscriptionSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Update existing subscription
   */
  async update(id: string, data: UpdateSubscriptionRequest): Promise<Subscription> {
    try {
      const response = await apiClient.put<Subscription>(`/subscriptions/${id}`, data);
      return subscriptionSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Delete subscription
   */
  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete(`/subscriptions/${id}`);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get subscription statistics
   */
  async getStats(params?: { status?: string }): Promise<{
    active: number;
    expired: number;
    total: number;
    monthlySpend: number;
    yearlySpend: number;
  }> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get(`${baseURL}/subscriptions/stats`, { params });
      return response.data;
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Set reminder for subscription
   */
  async setReminder(
    id: string,
    daysBeforeExpiry: number
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{ success: boolean; message: string }>(
        `/subscriptions/${id}/reminder`,
        { daysBeforeExpiry }
      );
      return response;
    } catch (error) {
      throw parseApiError(error);
    }
  },
};
