/**
 * Next.js Dynamic Module Loading Configuration
 * Enables code splitting and lazy loading for modules
 */

export const DYNAMIC_MODULE_IMPORTS = {
  // Expense module - lazy load form and table
  expenses: {
    form: () => import('@/components/expense/ExpenseForm'),
    table: () => import('@/components/expense/ExpenseTable'),
    page: () => import('@/pages/expenses'),
  },

  // Subscription module
  subscriptions: {
    form: () => import('@/components/subscription/SubscriptionForm'),
    card: () => import('@/components/subscription/SubscriptionCard'),
    table: () => import('@/components/subscription/SubscriptionTable'),
    page: () => import('@/pages/subscriptions'),
  },

  // Market Prices module
  marketPrices: {
    chart: () => import('@/components/market-price/MarketPriceChart'),
    table: () => import('@/components/market-price/MarketPriceTable'),
    page: () => import('@/pages/market-prices'),
  },

  // Usage module
  usage: {
    chart: () => import('@/components/usage/UsageChart'),
    table: () => import('@/components/usage/UsageTable'),
    page: () => import('@/pages/usage'),
    report: () => import('@/pages/usage/report'),
  },
}

/**
 * Route-based code splitting strategy
 * Import component dynamically based on current route
 */
export const ROUTE_BASED_SPLITS = {
  '/expenses': () => import('@/pages/expenses'),
  '/expenses/create': () => import('@/pages/expenses/create'),
  '/expenses/[id]/edit': () => import('@/pages/expenses/[id]/edit'),
  '/subscriptions': () => import('@/pages/subscriptions'),
  '/subscriptions/create': () => import('@/pages/subscriptions/create'),
  '/subscriptions/[id]/edit': () => import('@/pages/subscriptions/[id]/edit'),
  '/market-prices': () => import('@/pages/market-prices'),
  '/usage': () => import('@/pages/usage'),
  '/usage/report': () => import('@/pages/usage/report'),
  '/usage/create': () => import('@/pages/usage/create'),
}

/**
 * Chunk-aware bundle strategy
 * Groups related components into chunks for better caching
 */
export const CHUNK_STRATEGY = {
  // Auth-related components chunk
  auth: [
    '@/components/auth/LoginForm',
    '@/components/auth/RegisterForm',
    '@/components/auth/ProtectedRoute',
  ],

  // Data visualization chunk
  charts: [
    '@/components/MarketPrice/MarketPriceChart',
    '@/components/Usage/UsageChart',
    'recharts',
  ],

  // Data table chunk
  tables: [
    '@/components/Expense/ExpenseTable',
    '@/components/Subscription/SubscriptionTable',
    '@/components/MarketPrice/MarketPriceTable',
    '@/components/Usage/UsageTable',
  ],

  // Form handling chunk
  forms: [
    '@/components/Expense/ExpenseForm',
    '@/components/Subscription/SubscriptionForm',
    'react-hook-form',
    'zod',
  ],

  // API communication chunk
  api: [
    '@/services/api',
    '@/hooks/useApiError',
    'axios',
  ],

  // State management chunk
  state: [
    '@/store/auth.store',
    '@/store/theme.store',
    '@/store/toast.store',
    'zustand',
  ],
}
