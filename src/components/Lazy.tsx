import React, { Suspense } from 'react'

interface LazyLoadConfig {
  fallback?: React.ReactNode
  ssr?: boolean
}

/**
 * Create a lazy-loaded component with optional fallback
 * @param componentImport - Dynamic import of the component (use .then() to extract named export)
 * @param config - Configuration for lazy loading
 * @returns Lazy-loaded component with Suspense
 */
export function createLazyComponent<P extends Record<string, any>>(
  componentImport: () => Promise<any>,
  config: LazyLoadConfig = {}
) {
  const { fallback = <div className="p-4 text-center">Loading...</div>, ssr = true } = config

  const LazyComponent = React.lazy(componentImport as any)

  return function LazyComponentWrapper(props: P): JSX.Element {
    if (!ssr && typeof window === 'undefined') {
      return <>{fallback}</>
    }

    return (
      <Suspense fallback={fallback}>
        <LazyComponent {...(props as any)} />
      </Suspense>
    )
  }
}

/**
 * Preset lazy components for heavy modules
 */
export const LazyExpenseTable = React.lazy(() => import('@/components/expense/ExpenseTable').then(m => ({ default: m.ExpenseTable })))

export const LazyExpenseForm = React.lazy(() => import('@/components/expense/ExpenseForm').then(m => ({ default: m.ExpenseForm })))

export const LazyMarketPriceChart = React.lazy(() => import('@/components/market-price/MarketPriceChart').then(m => ({ default: m.MarketPriceChart })))

export const LazyUsageChart = React.lazy(() => import('@/components/usage/UsageChart').then(m => ({ default: m.UsageChart })))

export const LazySubscriptionForm = React.lazy(() => import('@/components/subscription/SubscriptionForm').then(m => ({ default: m.SubscriptionForm })))
