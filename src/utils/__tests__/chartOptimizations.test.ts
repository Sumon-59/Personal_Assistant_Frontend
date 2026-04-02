import {
  sampleDataPoints,
  aggregateByPeriod,
  getChartDimensions,
  RechartsOptimizations,
} from '@/utils/chartOptimizations'

describe('Chart Optimizations', () => {
  describe('sampleDataPoints', () => {
    it('returns unchanged data if under max points', () => {
      const data = Array.from({ length: 50 }, (_, i) => ({
        date: `2026-01-${i + 1}`,
        value: Math.random() * 100,
      }))

      const sampled = sampleDataPoints(data, 100)
      expect(sampled).toHaveLength(50)
      expect(sampled).toEqual(data)
    })

    it('samples large datasets', () => {
      const data = Array.from({ length: 1000 }, (_, i) => ({
        date: `2026-01-${(i % 31) + 1}`,
        value: Math.random() * 100,
      }))

      const sampled = sampleDataPoints(data, 100)
      expect(sampled.length).toBeLessThanOrEqual(100)
      expect(sampled[sampled.length - 1]).toEqual(data[data.length - 1])
    })
  })

  describe('aggregateByPeriod', () => {
    it('aggregates data by day', () => {
      const data = [
        { date: '2026-01-01T10:00:00Z', value: 10 },
        { date: '2026-01-01T20:00:00Z', value: 20 },
        { date: '2026-01-02T10:00:00Z', value: 30 },
      ]

      const aggregated = aggregateByPeriod(data, 'day', 'value', 'sum')

      expect(aggregated).toHaveLength(2)
      expect(aggregated[0].value).toBe(30) // 10 + 20
      expect(aggregated[1].value).toBe(30)
    })

    it('calculates average values', () => {
      const data = [
        { date: '2026-01-01T10:00:00Z', value: 10 },
        { date: '2026-01-01T20:00:00Z', value: 20 },
      ]

      const aggregated = aggregateByPeriod(data, 'day', 'value', 'avg')
      expect(aggregated[0].value).toBe(15) // (10 + 20) / 2
    })

    it('finds max values', () => {
      const data = [
        { date: '2026-01-01T10:00:00Z', value: 10 },
        { date: '2026-01-01T20:00:00Z', value: 50 },
        { date: '2026-01-01T22:00:00Z', value: 30 },
      ]

      const aggregated = aggregateByPeriod(data, 'day', 'value', 'max')
      expect(aggregated[0].value).toBe(50)
    })
  })

  describe('getChartDimensions', () => {
    it('returns mobile dimensions for small screens', () => {
      const dims = getChartDimensions(375, 'line')

      expect(dims.width).toBeLessThan(375)
      expect(dims.height).toBe(300)
      expect(dims.margin.left).toBe(30)
    })

    it('returns tablet dimensions for medium screens', () => {
      const dims = getChartDimensions(768, 'line')

      expect(dims.width).toBeLessThan(768)
      expect(dims.height).toBeGreaterThan(300)
      expect(dims.margin.left).toBe(40)
    })

    it('returns desktop dimensions for large screens', () => {
      const dims = getChartDimensions(1920, 'line')

      expect(dims.width).toBeLessThan(1920)
      expect(dims.height).toBeGreaterThan(300)
      expect(dims.margin.left).toBe(50)
    })

    it('adjusts dimensions for pie charts', () => {
      const lineDims = getChartDimensions(800, 'line')
      const pieDims = getChartDimensions(800, 'pie')

      expect(pieDims.height).toBeGreaterThan(lineDims.height)
    })
  })

  describe('RechartsOptimizations', () => {
    it('disables animation for large datasets', () => {
      const settings = RechartsOptimizations.getOptimalAnimationSettings(2000)
      expect(settings.isAnimationActive).toBe(false)
      expect(settings.animationDuration).toBe(0)
    })

    it('reduces animation duration for medium datasets', () => {
      const settings = RechartsOptimizations.getOptimalAnimationSettings(600)
      expect(settings.isAnimationActive).toBe(false)
      expect(settings.animationDuration).toBe(300)
    })

    it('enables animation for small datasets', () => {
      const settings = RechartsOptimizations.getOptimalAnimationSettings(100)
      expect(settings.isAnimationActive).toBe(true)
      expect(settings.animationDuration).toBe(500)
    })
  })
})
