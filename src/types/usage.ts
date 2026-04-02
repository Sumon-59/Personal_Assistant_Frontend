import { z } from 'zod';

// Usage Types
export type UsageType = 'app' | 'website' | 'other';
export type TimePeriod = 'daily' | 'weekly' | 'monthly';

// Usage API Response Types
export interface UsageEntry {
  id: string;
  userId: string;
  name: string; // App or website name
  type: UsageType;
  duration: number; // Duration in minutes
  date: string; // ISO date string (YYYY-MM-DD)
  timestamp: string; // ISO timestamp
  url?: string; // URL for websites
  category?: string; // Category (work, social, entertainment, etc.)
  createdAt: string;
  updatedAt: string;
}

export interface DailyUsage {
  date: string;
  totalDuration: number; // Total minutes for the day
  entries: UsageEntry[];
}

export interface UsageStats {
  name: string;
  type: UsageType;
  totalDuration: number; // Total minutes
  usageCount: number; // Number of times used
  lastUsed?: string; // ISO timestamp
  category?: string;
}

export interface UsageReportData {
  period: TimePeriod;
  startDate: string;
  endDate: string;
  totalDuration: number;
  topApps: UsageStats[];
  topWebsites: UsageStats[];
  dailyUsage: Array<{
    date: string;
    duration: number;
  }>;
  usageByCategory?: Array<{
    category: string;
    duration: number;
  }>;
  usageByType?: Array<{
    type: UsageType;
    duration: number;
  }>;
}

export interface UsageListResponse {
  entries: UsageEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UsageDailyResponse {
  daily: DailyUsage[];
  startDate: string;
  endDate: string;
}

// Query Parameters
export interface UsageQueryParams {
  page?: number;
  limit?: number;
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  type?: UsageType | 'all';
  category?: string;
  sortBy?: 'date' | 'duration' | 'name';
  sortOrder?: 'asc' | 'desc';
}

// Form Validation Schemas
export const usageFormSchema = z.object({
  name: z.string()
    .min(1, 'App/Website name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),

  type: z.enum(['app', 'website', 'other']),

  duration: z.preprocess(
    (val) => {
      if (typeof val === 'string') return parseInt(val, 10);
      return val;
    },
    z.number()
      .positive('Duration must be greater than 0')
      .max(1440, 'Duration cannot exceed 1440 minutes (24 hours)')
  ),

  date: z.string()
    .min(1, 'Date is required'),

  url: z.string()
    .url('Must be a valid URL')
    .optional()
    .or(z.literal('')),

  category: z.string()
    .optional()
    .or(z.literal('')),
});

export type UsageFormData = z.infer<typeof usageFormSchema>;

// Filter Schema
export const usageFilterSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  type: z.string().default('all'),
  category: z.string().optional(),
  period: z.enum(['daily', 'weekly', 'monthly']).default('daily'),
});

// Constants
export const USAGE_TYPES = [
  { value: 'app', label: 'Application' },
  { value: 'website', label: 'Website' },
  { value: 'other', label: 'Other' },
];

export const USAGE_CATEGORIES = [
  'Work',
  'Social Media',
  'Entertainment',
  'Development',
  'Learning',
  'Communication',
  'Productivity',
  'Shopping',
  'News',
  'Gaming',
  'Health',
  'Other',
];

export const TIME_PERIODS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

// Utility Functions
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}m`;
};

export const getUsageTypeColor = (type: UsageType): string => {
  const colors: Record<UsageType, string> = {
    app: 'bg-blue-100 text-blue-800',
    website: 'bg-purple-100 text-purple-800',
    other: 'bg-gray-100 text-gray-800',
  };
  return colors[type] || colors.other;
};

export const getCategoryColor = (category?: string): string => {
  const colors: Record<string, string> = {
    'Work': 'bg-red-100 text-red-800',
    'Social Media': 'bg-pink-100 text-pink-800',
    'Entertainment': 'bg-yellow-100 text-yellow-800',
    'Development': 'bg-green-100 text-green-800',
    'Learning': 'bg-cyan-100 text-cyan-800',
    'Communication': 'bg-indigo-100 text-indigo-800',
    'Productivity': 'bg-orange-100 text-orange-800',
    'Shopping': 'bg-teal-100 text-teal-800',
    'News': 'bg-lime-100 text-lime-800',
    'Gaming': 'bg-violet-100 text-violet-800',
    'Health': 'bg-emerald-100 text-emerald-800',
  };
  return colors[category || 'Other'] || 'bg-gray-100 text-gray-800';
};

export const getTotalHours = (minutes: number): number => {
  return Math.round((minutes / 60) * 10) / 10;
};

export const getDateRange = (days: number): { startDate: string; endDate: string } => {
  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - days);
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  };
};

export const isToday = (dateString: string): boolean => {
  const today = new Date().toISOString().split('T')[0];
  return dateString === today;
};

export const getDaysAgo = (dateString: string): number => {
  const date = new Date(dateString);
  const today = new Date();
  const diffTime = today.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};
