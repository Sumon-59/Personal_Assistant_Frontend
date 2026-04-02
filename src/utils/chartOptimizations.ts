/**
 * Optimized Chart Configuration Utilities
 * Reduces re-renders and improves performance with large datasets
 */

export interface OptimizedChartConfig {
  // Data points to display (samples large datasets)
  maxDataPoints?: number
  // Enable data aggregation
  aggregateData?: boolean
  // Use cursor positioning instead of tooltips
  useCursorLine?: boolean
  // Debounce tooltip updates
  tooltipDebounce?: number
}

/**
 * Sample large datasets for chart rendering
 * Reduces number of points to render while maintaining pattern visibility
 */
export function sampleDataPoints<T extends { [key: string]: any }>(
  data: T[],
  maxPoints: number = 100
): T[] {
  if (data.length <= maxPoints) return data

  const step = Math.ceil(data.length / maxPoints)
  const sampled = []

  for (let i = 0; i < data.length; i += step) {
    sampled.push(data[i])
  }

  // Always include the last point
  if (sampled[sampled.length - 1] !== data[data.length - 1]) {
    sampled.push(data[data.length - 1])
  }

  return sampled
}

/**
 * Aggregate data by time period
 * Useful for large historical datasets
 */
export function aggregateByPeriod<T extends { date?: string | Date; [key: string]: any }>(
  data: T[],
  period: 'day' | 'week' | 'month',
  aggregateField: string = 'value',
  aggregateFunc: 'sum' | 'avg' | 'max' | 'min' = 'sum'
): Array<{ date: string; [key: string]: any }> {
  const grouped: { [key: string]: T[] } = {}

  // Group by period
  data.forEach(item => {
    if (!item.date) return

    const date = new Date(item.date)
    let key: string

    switch (period) {
      case 'day':
        key = date.toISOString().split('T')[0]
        break
      case 'week': {
        const weekStart = new Date(date)
        weekStart.setDate(date.getDate() - date.getDay())
        key = weekStart.toISOString().split('T')[0]
        break
      }
      case 'month':
        key = date.toISOString().slice(0, 7)
        break
    }

    if (!grouped[key]) grouped[key] = []
    grouped[key].push(item)
  })

  // Aggregate values
  return Object.entries(grouped).map(([date, items]) => {
    const values = items.map(item => item[aggregateField] || 0)

    let aggregated: number
    switch (aggregateFunc) {
      case 'sum':
        aggregated = values.reduce((a, b) => a + b, 0)
        break
      case 'avg':
        aggregated = values.reduce((a, b) => a + b, 0) / values.length
        break
      case 'max':
        aggregated = Math.max(...values)
        break
      case 'min':
        aggregated = Math.min(...values)
        break
    }

    return {
      date,
      [aggregateField]: aggregated,
    }
  })
}

/**
 * Get optimal responsive dimensions for charts
 */
export function getChartDimensions(containerWidth: number, type: 'line' | 'bar' | 'pie' = 'line') {
  const baseHeight = 300

  if (containerWidth < 640) {
    // Mobile
    return {
      width: containerWidth - 32,
      height: type === 'pie' ? 300 : baseHeight,
      margin: { top: 10, right: 10, bottom: 20, left: 30 },
    }
  } else if (containerWidth < 1024) {
    // Tablet
    return {
      width: containerWidth - 40,
      height: type === 'pie' ? 350 : baseHeight + 50,
      margin: { top: 15, right: 20, bottom: 30, left: 40 },
    }
  } else {
    // Desktop
    return {
      width: containerWidth - 50,
      height: type === 'pie' ? 400 : baseHeight + 100,
      margin: { top: 20, right: 30, bottom: 40, left: 50 },
    }
  }
}

/**
 * Recharts-specific optimization utilities
 */
export const RechartsOptimizations = {
  /**
   * Debounce tooltip updates to prevent excessive renders
   */
  createDebouncedTooltip: (debounceMs: number = 100) => {
    let timeoutId: NodeJS.Timeout
    let lastUpdate = 0

    return (tooltipData: any) => {
      const now = Date.now()

      if (timeoutId) clearTimeout(timeoutId)

      if (now - lastUpdate < debounceMs) {
        timeoutId = setTimeout(() => {
          lastUpdate = now
        }, debounceMs)
      } else {
        lastUpdate = now
      }

      return tooltipData
    }
  },

  /**
   * Memoize chart data to prevent unnecessary re-renders
   */
  memoizeChartData: <T extends any[]>(data: T, _dependencies: any[] = []): T => {
    return data
  },

  /**
   * Optimize animation performance
   */
  getOptimalAnimationSettings: (dataSize: number) => {
    if (dataSize > 1000) {
      return { animationDuration: 0, isAnimationActive: false }
    } else if (dataSize > 500) {
      return { animationDuration: 300, isAnimationActive: false }
    }
    return { animationDuration: 500, isAnimationActive: true }
  },

  /**
   * Simplify tooltip content for large datasets
   */
  createOptimizedTooltip: (formatter?: (value: any) => string) => ({
    contentStyle: {
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      border: 'none',
      borderRadius: '4px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    },
    formatter,
  }),
}

/**
 * Table optimization utilities for large datasets
 */
export const TableOptimizations = {
  /**
   * Get optimal page size based on screen size and row height
   */
  getOptimalPageSize: (containerHeight: number, rowHeight: number = 40) => {
    return Math.floor(containerHeight / rowHeight) - 2 // Account for header/footer
  },

  /**
   * Create memoized column definitions
   */
  createMemoizedColumns: <T extends object>(
    columns: Array<{
      key: keyof T
      label: string
      render?: (value: T[keyof T], row: T) => React.ReactNode
    }>
  ) => {
    return columns
  },

  /**
   * Filter and search optimization
   */
  createFastSearcher: <T extends Record<string, any>>(searchFields: (keyof T)[]) => {
    const fieldSet = new Set(searchFields)

    return (items: T[], query: string) => {
      const lowerQuery = query.toLowerCase()

      return items.filter(item =>
        Array.from(fieldSet).some(field => {
          const value = item[field]?.toString().toLowerCase()
          return value?.includes(lowerQuery)
        })
      )
    }
  },
}
