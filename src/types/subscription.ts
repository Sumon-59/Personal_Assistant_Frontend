import { z } from 'zod';

// Subscription Status Types
export type SubscriptionStatus = 'active' | 'inactive' | 'expired' | 'cancelled' | 'pending';

// Subscription API Response Types
export interface Subscription {
  id: string;
  userId: string;
  name: string;
  description?: string;
  planType: string;
  cost: number;
  currency: string;
  startDate: string; // ISO date string
  endDate?: string; // ISO date string (optional for recurring)
  renewalDate?: string; // ISO date string
  billingCycle: 'monthly' | 'quarterly' | 'semi-annual' | 'annual' | 'one-time';
  status: SubscriptionStatus;
  autoRenew: boolean;
  notificationEnabled: boolean;
  notificationDaysBefore?: number; // Days before expiration to notify
  category?: string;
  website?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionListResponse {
  subscriptions: Subscription[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats?: {
    active: number;
    expired: number;
    total: number;
    monthlySpend: number;
    yearlySpend: number;
  };
}

// Query Parameters
export interface SubscriptionQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: SubscriptionStatus | 'all';
  sortBy?: 'name' | 'cost' | 'startDate' | 'endDate';
  sortOrder?: 'asc' | 'desc';
}

// Form Validation Schemas
export const subscriptionFormSchema = z.object({
  name: z.string()
    .min(1, 'Subscription name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),

  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional()
    .or(z.literal('')),

  planType: z.string()
    .min(1, 'Plan type is required'),

  cost: z.preprocess(
    (val) => {
      if (typeof val === 'string') return parseFloat(val);
      return val;
    },
    z.number()
      .positive('Cost must be greater than 0')
      .max(999999.99, 'Cost must be less than 999,999.99')
  ),

  currency: z.string()
    .min(1, 'Currency is required')
    .length(3, 'Currency must be a 3-letter code'),

  startDate: z.string()
    .min(1, 'Start date is required'),

  endDate: z.string()
    .optional()
    .or(z.literal('')),

  billingCycle: z.enum(['monthly', 'quarterly', 'semi-annual', 'annual', 'one-time']),

  autoRenew: z.boolean().default(true),

  notificationEnabled: z.boolean().default(true),

  notificationDaysBefore: z.preprocess(
    (val) => {
      if (typeof val === 'string') return parseInt(val, 10);
      return val;
    },
    z.number()
      .min(0, 'Must be 0 or more')
      .max(365, 'Must be 365 or less')
      .optional()
  ),

  category: z.string()
    .optional()
    .or(z.literal('')),

  website: z.string()
    .url('Must be a valid URL')
    .optional()
    .or(z.literal('')),

  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
    .or(z.literal('')),
});

export type SubscriptionFormData = z.infer<typeof subscriptionFormSchema>;

// Filter Schema
export const subscriptionFilterSchema = z.object({
  search: z.string().optional(),
  status: z.string().default('all'),
  sortBy: z.enum(['name', 'cost', 'startDate', 'endDate']).default('startDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Constants
export const PLAN_TYPES = [
  'Basic',
  'Standard',
  'Premium',
  'Pro',
  'Enterprise',
  'Trial',
  'Free',
  'Custom',
];

export const SUBSCRIPTION_CATEGORIES = [
  'Software',
  'Streaming',
  'Cloud Storage',
  'Email',
  'Productivity',
  'Design',
  'Development',
  'Analytics',
  'Security',
  'Entertainment',
  'Education',
  'Other',
];

export const CURRENCY_CODES = [
  'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY',
  'INR', 'MXN', 'ZAR', 'SGD', 'HKD', 'NOK', 'SEK', 'DKK',
];

export const BILLING_CYCLES = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly (3 months)' },
  { value: 'semi-annual', label: 'Semi-Annual (6 months)' },
  { value: 'annual', label: 'Annual (12 months)' },
  { value: 'one-time', label: 'One-Time' },
];

// Utility functions
export const getSubscriptionStatusColor = (status: SubscriptionStatus): string => {
  const colors: Record<SubscriptionStatus, string> = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    expired: 'bg-red-100 text-red-800',
    cancelled: 'bg-orange-100 text-orange-800',
    pending: 'bg-yellow-100 text-yellow-800',
  };
  return colors[status] || colors.inactive;
};

export const isSubscriptionExpired = (subscription: Subscription): boolean => {
  if (subscription.status === 'expired' || subscription.status === 'cancelled') return true;
  if (!subscription.endDate) return false;
  return new Date(subscription.endDate) < new Date();
};

export const isSubscriptionActive = (subscription: Subscription): boolean => {
  return subscription.status === 'active' && !isSubscriptionExpired(subscription);
};

export const getDaysUntilExpiration = (subscription: Subscription): number | null => {
  if (!subscription.endDate) return null;
  const now = new Date();
  const end = new Date(subscription.endDate);
  const diffTime = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const getMonthlyEquivalentCost = (
  cost: number,
  billingCycle: Subscription['billingCycle']
): number => {
  const cycles: Record<Subscription['billingCycle'], number> = {
    monthly: 1,
    quarterly: 3,
    'semi-annual': 6,
    annual: 12,
    'one-time': 12, // Treat one-time as annual for display
  };
  return cost / cycles[billingCycle];
};
