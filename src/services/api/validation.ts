import { z } from 'zod';

/**
 * Validation schemas for API responses
 * These provide runtime type checking for all API responses
 */

// Auth Schemas
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().optional(),
  isPremium: z.boolean().optional(),
});

export const authResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string().optional(),
  user: userSchema,
});

export const validatePremiumCodeResponseSchema = z.object({
  valid: z.boolean(),
  message: z.string(),
  user: userSchema.optional(),
});

// Expense Schemas
export const expenseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  description: z.string().optional(),
  amount: z.number(),
  currency: z.string(),
  category: z.string(),
  date: z.string(),
  isRecurring: z.boolean().optional(),
  recurringFrequency: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const expenseListSchema = z.object({
  expenses: z.array(expenseSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

// Market Price Schemas
export const marketPriceSchema = z.object({
  symbol: z.string(),
  name: z.string(),
  currentPrice: z.number(),
  change24h: z.number(),
  changePercent24h: z.number(),
  high24h: z.number(),
  low24h: z.number(),
  volume24h: z.number(),
  marketCap: z.number().optional(),
  currency: z.string(),
  timestamp: z.string(),
});

export const pricePointSchema = z.object({
  timestamp: z.string(),
  price: z.number(),
  volume: z.number().optional(),
});

export const marketPriceHistorySchema = z.object({
  symbol: z.string(),
  currency: z.string(),
  prices: z.array(pricePointSchema),
  startDate: z.string(),
  endDate: z.string(),
});

// Subscription Schemas
export const subscriptionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  description: z.string().optional(),
  planType: z.string(),
  cost: z.number(),
  currency: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  renewalDate: z.string().optional(),
  billingCycle: z.enum(['monthly', 'quarterly', 'semi-annual', 'annual', 'one-time']),
  status: z.enum(['active', 'inactive', 'expired', 'cancelled', 'pending']),
  autoRenew: z.boolean(),
  notificationEnabled: z.boolean(),
  notificationDaysBefore: z.number().optional(),
  category: z.string().optional(),
  website: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const subscriptionListSchema = z.object({
  subscriptions: z.array(subscriptionSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
  stats: z.object({
    active: z.number(),
    expired: z.number(),
    total: z.number(),
    monthlySpend: z.number(),
    yearlySpend: z.number(),
  }).optional(),
});

// Usage Schemas
export const usageEntrySchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  type: z.enum(['app', 'website', 'other']),
  duration: z.number(),
  date: z.string(),
  timestamp: z.string(),
  url: z.string().optional(),
  category: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const usageListSchema = z.object({
  entries: z.array(usageEntrySchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const dailyUsageSchema = z.object({
  date: z.string(),
  totalDuration: z.number(),
  entries: z.array(usageEntrySchema),
});

export const usageReportSchema = z.object({
  period: z.enum(['daily', 'weekly', 'monthly']),
  startDate: z.string(),
  endDate: z.string(),
  totalDuration: z.number(),
  topApps: z.array(z.object({
    name: z.string(),
    type: z.enum(['app', 'website', 'other']),
    totalDuration: z.number(),
    usageCount: z.number(),
    lastUsed: z.string().optional(),
    category: z.string().optional(),
  })),
  topWebsites: z.array(z.object({
    name: z.string(),
    type: z.enum(['app', 'website', 'other']),
    totalDuration: z.number(),
    usageCount: z.number(),
    lastUsed: z.string().optional(),
    category: z.string().optional(),
  })),
  dailyUsage: z.array(z.object({
    date: z.string(),
    duration: z.number(),
  })),
  usageByCategory: z.array(z.object({
    category: z.string(),
    duration: z.number(),
  })).optional(),
  usageByType: z.array(z.object({
    type: z.enum(['app', 'website', 'other']),
    duration: z.number(),
  })).optional(),
});

// Generic API Response Schema
export const apiResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.any(),
});

// Error Response Schema
export const errorResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  error: z.string().optional(),
});

/**
 * Helper function to validate response data
 *
 * @example
 * const data = validateResponse(response.data, expenseSchema);
 */
export function validateResponse<T>(data: unknown, schema: z.ZodSchema<T>): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(`Validation error: ${error.issues.map((issue) => issue.message).join(', ')}`);
    }
    throw error;
  }
}

// Export types
export type User = z.infer<typeof userSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;
export type ValidatePremiumCodeResponse = z.infer<typeof validatePremiumCodeResponseSchema>;
export type Expense = z.infer<typeof expenseSchema>;
export type ExpenseList = z.infer<typeof expenseListSchema>;
export type MarketPrice = z.infer<typeof marketPriceSchema>;
export type MarketPriceHistory = z.infer<typeof marketPriceHistorySchema>;
export type Subscription = z.infer<typeof subscriptionSchema>;
export type SubscriptionList = z.infer<typeof subscriptionListSchema>;
export type UsageEntry = z.infer<typeof usageEntrySchema>;
export type UsageList = z.infer<typeof usageListSchema>;
export type UsageReport = z.infer<typeof usageReportSchema>;
