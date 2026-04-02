import { http, HttpResponse } from 'msw'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

// Mock user data
const mockUser = {
  id: '1',
  email: 'test@example.com',
  name: 'Test User',
  isPremium: false,
}

// Mock auth response
const mockAuthResponse = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  user: mockUser,
}

// Mock expense data
const mockExpenses = [
  {
    id: '1',
    userId: '1',
    title: 'Grocery Shopping',
    amount: 50.99,
    currency: 'USD',
    category: 'Food',
    date: '2026-04-01',
    description: 'Weekly groceries',
    createdAt: '2026-04-01T10:00:00Z',
    updatedAt: '2026-04-01T10:00:00Z',
  },
  {
    id: '2',
    userId: '1',
    title: 'Gas',
    amount: 45.0,
    currency: 'USD',
    category: 'Transportation',
    date: '2026-03-31',
    description: 'Fuel fill-up',
    createdAt: '2026-03-31T15:30:00Z',
    updatedAt: '2026-03-31T15:30:00Z',
  },
]

// Mock subscription data
const mockSubscriptions = [
  {
    id: '1',
    userId: '1',
    name: 'Netflix',
    description: 'Streaming service',
    planType: 'Premium',
    category: 'Entertainment',
    cost: 15.99,
    currency: 'USD',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    billingCycle: 'monthly' as const,
    website: 'https://netflix.com',
    autoRenew: true,
    notificationEnabled: true,
    notificationDaysBefore: 3,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
]

// Mock market price data
const mockMarketPrices = [
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    currentPrice: 171.4,
    change24h: 2.3,
    changePercent24h: 1.36,
    high24h: 172.5,
    low24h: 169.1,
    volume24h: 45000000,
    currency: 'USD',
    timestamp: new Date().toISOString(),
  },
]

// Mock usage data
const mockUsageEntries = [
  {
    id: '1',
    userId: '1',
    name: 'Chrome',
    type: 'app' as const,
    duration: 3600,
    date: '2026-04-01',
    category: 'Browsers',
    createdAt: '2026-04-01T10:00:00Z',
    updatedAt: '2026-04-01T10:00:00Z',
  },
]

// MSW Handlers (v2 syntax)
export const handlers = [
  // Auth endpoints
  http.post(`${API_URL}/auth/register`, () => {
    return HttpResponse.json({ data: mockAuthResponse })
  }),

  http.post(`${API_URL}/auth/login`, () => {
    return HttpResponse.json({ data: mockAuthResponse })
  }),

  http.post(`${API_URL}/auth/guest-login`, () => {
    return HttpResponse.json({ data: mockAuthResponse })
  }),

  http.get(`${API_URL}/auth/me`, () => {
    return HttpResponse.json({ data: mockAuthResponse })
  }),

  http.post(`${API_URL}/auth/logout`, () => {
    return HttpResponse.json({ data: { success: true } })
  }),

  http.post(`${API_URL}/auth/refresh`, () => {
    return HttpResponse.json({ data: mockAuthResponse })
  }),

  // Expense endpoints
  http.get(`${API_URL}/expenses`, () => {
    return HttpResponse.json({
      data: {
        expenses: mockExpenses,
        total: mockExpenses.length,
        page: 1,
        limit: 10,
      },
    })
  }),

  http.get(`${API_URL}/expenses/:id`, () => {
    return HttpResponse.json({ data: mockExpenses[0] })
  }),

  http.post(`${API_URL}/expenses`, () => {
    return HttpResponse.json({ data: mockExpenses[0] }, { status: 201 })
  }),

  http.put(`${API_URL}/expenses/:id`, () => {
    return HttpResponse.json({ data: mockExpenses[0] })
  }),

  http.delete(`${API_URL}/expenses/:id`, () => {
    return HttpResponse.json({ data: { success: true } })
  }),

  http.get(`${API_URL}/expenses/stats`, () => {
    return HttpResponse.json({
      data: {
        totalSpent: 95.99,
        avgExpense: 47.995,
        categoryBreakdown: {
          Food: 50.99,
          Transportation: 45.0,
        },
      },
    })
  }),

  // Subscription endpoints
  http.get(`${API_URL}/subscriptions`, () => {
    return HttpResponse.json({
      data: {
        subscriptions: mockSubscriptions,
        total: mockSubscriptions.length,
        page: 1,
        limit: 10,
        stats: {
          active: 1,
          expired: 0,
          total: 1,
          monthlySpend: 15.99,
          yearlySpend: 191.88,
        },
      },
    })
  }),

  http.get(`${API_URL}/subscriptions/:id`, () => {
    return HttpResponse.json({ data: mockSubscriptions[0] })
  }),

  http.post(`${API_URL}/subscriptions`, () => {
    return HttpResponse.json({ data: mockSubscriptions[0] }, { status: 201 })
  }),

  http.put(`${API_URL}/subscriptions/:id`, () => {
    return HttpResponse.json({ data: mockSubscriptions[0] })
  }),

  http.delete(`${API_URL}/subscriptions/:id`, () => {
    return HttpResponse.json({ data: { success: true } })
  }),

  // Market Price endpoints
  http.get(`${API_URL}/market-prices`, () => {
    return HttpResponse.json({ data: mockMarketPrices })
  }),

  http.get(`${API_URL}/market-prices/:symbol`, () => {
    return HttpResponse.json({ data: mockMarketPrices[0] })
  }),

  http.get(`${API_URL}/market-prices/:symbol/history`, () => {
    return HttpResponse.json({
      data: {
        symbol: 'AAPL',
        currency: 'USD',
        prices: [
          { date: '2026-03-31', price: 169.1 },
          { date: '2026-04-01', price: 171.4 },
        ],
      },
    })
  }),

  http.get(`${API_URL}/market-prices/symbols`, () => {
    return HttpResponse.json({ data: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'] })
  }),

  http.get(`${API_URL}/market-prices/search`, () => {
    return HttpResponse.json({
      data: [
        { symbol: 'AAPL', name: 'Apple Inc.' },
        { symbol: 'ADBE', name: 'Adobe Inc.' },
      ],
    })
  }),

  // Usage endpoints
  http.get(`${API_URL}/usage`, () => {
    return HttpResponse.json({
      data: {
        entries: mockUsageEntries,
        total: mockUsageEntries.length,
        page: 1,
        limit: 10,
      },
    })
  }),

  http.get(`${API_URL}/usage/:id`, () => {
    return HttpResponse.json({ data: mockUsageEntries[0] })
  }),

  http.post(`${API_URL}/usage`, () => {
    return HttpResponse.json({ data: mockUsageEntries[0] }, { status: 201 })
  }),

  http.put(`${API_URL}/usage/:id`, () => {
    return HttpResponse.json({ data: mockUsageEntries[0] })
  }),

  http.delete(`${API_URL}/usage/:id`, () => {
    return HttpResponse.json({ data: { success: true } })
  }),

  http.get(`${API_URL}/usage/report`, () => {
    return HttpResponse.json({
      data: {
        period: 'monthly',
        totalDuration: 36000,
        topApps: [{ name: 'Chrome', duration: 3600 }],
        topWebsites: [{ name: 'github.com', duration: 1800 }],
        dailyUsage: [{ date: '2026-04-01', totalDuration: 3600 }],
        categoryBreakdown: {
          Browsers: 3600,
        },
        typeBreakdown: {
          app: 3600,
        },
      },
    })
  }),

  http.get(`${API_URL}/usage/daily`, () => {
    return HttpResponse.json({
      data: [{ date: '2026-04-01', totalDuration: 3600 }],
    })
  }),

  http.get(`${API_URL}/usage/stats`, () => {
    return HttpResponse.json({
      data: {
        totalDuration: 36000,
        topApps: [{ name: 'Chrome', duration: 3600 }],
        topWebsites: [{ name: 'github.com', duration: 1800 }],
        averageDailyUsage: 3600,
      },
    })
  }),
]
