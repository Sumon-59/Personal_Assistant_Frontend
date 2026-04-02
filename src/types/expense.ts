import { z } from 'zod';

// Expense API Response Types
export interface Expense {
  id: string;
  userId: string;
  title: string;
  description?: string;
  amount: number;
  category: string;
  date: string; // ISO date string
  paymentMethod?: string;
  isRecurring?: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseListResponse {
  expenses: Expense[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Query Parameters
export interface ExpenseQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'date' | 'amount' | 'title';
  sortOrder?: 'asc' | 'desc';
}

// Form Validation Schemas
export const expenseFormSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),
  
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional()
    .or(z.literal('')),
  
  amount: z.preprocess(
    (val) => {
      if (typeof val === 'string') return parseFloat(val);
      return val;
    },
    z.number()
      .positive('Amount must be greater than 0')
      .max(999999.99, 'Amount must be less than 999,999.99')
  ),
  
  category: z.string()
    .min(1, 'Category is required'),
  
  date: z.string()
    .min(1, 'Date is required'),
  
  paymentMethod: z.string()
    .optional()
    .or(z.literal('')),
  
  isRecurring: z.boolean().default(false),
  
  recurringFrequency: z.enum(['daily', 'weekly', 'monthly', 'yearly'])
    .optional(),
});

export type ExpenseFormData = z.infer<typeof expenseFormSchema>;

// Filter Form
export const expenseFilterSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sortBy: z.enum(['date', 'amount', 'title']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export type ExpenseFilterData = z.infer<typeof expenseFilterSchema>;

// Constants
export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Personal Care',
  'Other',
];

export const PAYMENT_METHODS = [
  'Cash',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
  'Digital Wallet',
  'Check',
  'Other',
];
