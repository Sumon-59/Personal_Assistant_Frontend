import axios from 'axios';
import { apiClient } from './client';
import {
  expenseSchema,
  expenseListSchema,
  type Expense,
  type ExpenseList,
} from './validation';
import { parseApiError } from './error';

export interface CreateExpenseRequest {
  title: string;
  description?: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
  isRecurring?: boolean;
  recurringFrequency?: string;
}

export interface UpdateExpenseRequest extends Partial<CreateExpenseRequest> {}

export interface GetExpensesParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'date' | 'amount' | 'title';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Expenses Service - handles all expense related API calls
 */
export const expensesService = {
  /**
   * Get paginated list of expenses with optional filters
   */
  async getList(params?: GetExpensesParams): Promise<ExpenseList> {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get<ExpenseList>(`${baseURL}/expenses`, { params });
      return expenseListSchema.parse(response.data);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get single expense by ID
   */
  async getById(id: string): Promise<Expense> {
    try {
      const response = await apiClient.get<Expense>(`/expenses/${id}`);
      return expenseSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Create new expense
   */
  async create(data: CreateExpenseRequest): Promise<Expense> {
    try {
      const response = await apiClient.post<Expense>('/expenses', data);
      return expenseSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Update existing expense
   */
  async update(id: string, data: UpdateExpenseRequest): Promise<Expense> {
    try {
      const response = await apiClient.put<Expense>(`/expenses/${id}`, data);
      return expenseSchema.parse(response);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Delete expense
   */
  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete(`/expenses/${id}`);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  /**
   * Get expense statistics
   */
  async getStats(params?: { startDate?: string; endDate?: string; category?: string }) {
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const response = await axios.get(`${baseURL}/expenses/stats`, { params });
      return response.data;
    } catch (error) {
      throw parseApiError(error);
    }
  },
};
