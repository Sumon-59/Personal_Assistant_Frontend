import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'

// Custom render function
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      {children}
    </div>
  )
}

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => render(ui, { wrapper: AllTheProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }

// Utility to wait for async operations
export const waitForAsync = () => new Promise(resolve => setTimeout(resolve, 0))

// Mock data generators
export const createMockExpense = (overrides = {}) => ({
  id: '1',
  userId: '1',
  title: 'Test Expense',
  amount: 100,
  currency: 'USD',
  category: 'Food',
  date: '2026-04-01',
  description: 'Test description',
  createdAt: '2026-04-01T00:00:00Z',
  updatedAt: '2026-04-01T00:00:00Z',
  ...overrides,
})

export const createMockSubscription = (overrides = {}) => ({
  id: '1',
  userId: '1',
  name: 'Test Subscription',
  description: 'Test description',
  planType: 'Basic',
  category: 'Software',
  cost: 9.99,
  currency: 'USD',
  startDate: '2026-01-01',
  endDate: '2026-12-31',
  billingCycle: 'monthly' as const,
  website: 'https://example.com',
  autoRenew: true,
  notificationEnabled: true,
  notificationDaysBefore: 3,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  ...overrides,
})

export const createMockUser = (overrides = {}) => ({
  id: '1',
  email: 'test@example.com',
  name: 'Test User',
  isPremium: false,
  ...overrides,
})
