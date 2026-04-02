import { usePagination, useSorting, useFiltering, useTableData } from '@/hooks/useTableOptimization'
import { renderHook, act } from '@testing-library/react'

describe('Table Optimization Hooks', () => {
  describe('usePagination', () => {
    it('paginates items correctly', () => {
      const items = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }))

      const { result } = renderHook(() => usePagination(items, 10))

      expect(result.current.currentItems).toHaveLength(10)
      expect(result.current.totalPages).toBe(3)
      expect(result.current.currentPage).toBe(1)

      act(() => {
        result.current.nextPage()
      })

      expect(result.current.currentPage).toBe(2)
      expect(result.current.currentItems).toHaveLength(10)
    })

    it('goes to specific page', () => {
      const items = Array.from({ length: 50 }, (_, i) => ({ id: i + 1 }))

      const { result } = renderHook(() => usePagination(items, 10))

      act(() => {
        result.current.goToPage(3)
      })

      expect(result.current.currentPage).toBe(3)
    })
  })

  describe('useSorting', () => {
    it('sorts items by key', () => {
      const items = [
        { id: 1, name: 'Charlie' },
        { id: 2, name: 'Alice' },
        { id: 3, name: 'Bob' },
      ]

      const { result } = renderHook(() => useSorting(items))

      act(() => {
        result.current.toggleSort('name')
      })

      expect(result.current.sortedItems[0].name).toBe('Alice')
      expect(result.current.sortedItems[1].name).toBe('Bob')
      expect(result.current.sortedItems[2].name).toBe('Charlie')
    })

    it('reverses sort order on second click', () => {
      const items = [
        { id: 1, name: 'Charlie' },
        { id: 2, name: 'Alice' },
      ]

      const { result } = renderHook(() => useSorting(items))

      act(() => {
        result.current.toggleSort('name')
      })

      expect(result.current.sortOrder).toBe('asc')

      act(() => {
        result.current.toggleSort('name')
      })

      expect(result.current.sortOrder).toBe('desc')
      expect(result.current.sortedItems[0].name).toBe('Charlie')
    })
  })

  describe('useFiltering', () => {
    it('filters items by search query', () => {
      const items = [
        { id: 1, title: 'Grocery', category: 'Food' },
        { id: 2, title: 'Gas', category: 'Transport' },
        { id: 3, title: 'Grapes', category: 'Food' },
      ]

      const { result } = renderHook(() =>
        useFiltering(items, ['title', 'category'])
      )

      act(() => {
        result.current.setSearchQuery('Gr')
      })

      expect(result.current.filteredItems).toHaveLength(2)
    })

    it('handles empty search query', () => {
      const items = [{ id: 1, title: 'Test' }]

      const { result } = renderHook(() =>
        useFiltering(items, ['title'])
      )

      expect(result.current.filteredItems).toEqual(items)
    })
  })

  describe('useTableData', () => {
    it('combines pagination, sorting, and filtering', () => {
      const items = [
        { id: 1, title: 'Apple', category: 'Fruit', price: 1.5 },
        { id: 2, title: 'Bread', category: 'Bakery', price: 2.0 },
        { id: 3, title: 'Apricot', category: 'Fruit', price: 2.5 },
        { id: 4, title: 'Banana', category: 'Fruit', price: 0.5 },
      ]

      const { result } = renderHook(() =>
        useTableData(items, {
          pageSize: 2,
          searchFields: ['title', 'category'],
        })
      )

      // Initial state
      expect(result.current.currentItems).toHaveLength(2)
      expect(result.current.totalPages).toBe(2)

      // Apply filter
      act(() => {
        result.current.setSearchQuery('Fruit')
      })

      expect(result.current.filteredItems).toHaveLength(3)

      // Sort by price
      act(() => {
        result.current.toggleSort('price')
      })

      expect(result.current.sortedItems[0].id).toBe(4) // Banana - 0.5
    })
  })
})
