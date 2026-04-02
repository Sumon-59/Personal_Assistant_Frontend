import { useMemo, useState, useCallback } from 'react'

/**
 * Virtualization hook for large datasets
 * Only renders visible rows to optimize performance
 */
export function useVirtualization<T>(
  items: T[],
  options: {
    itemHeight: number
    containerHeight: number
    overscan?: number
  }
) {
  const { itemHeight, containerHeight, overscan = 5 } = options
  const [scrollOffset, setScrollOffset] = useState(0)

  const visibleRange = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollOffset / itemHeight) - overscan)
    const endIndex = Math.min(
      items.length,
      Math.ceil((scrollOffset + containerHeight) / itemHeight) + overscan
    )

    return { startIndex, endIndex, visibleItems: items.slice(startIndex, endIndex) }
  }, [scrollOffset, items, itemHeight, containerHeight, overscan])

  const offsetY = visibleRange.startIndex * itemHeight

  return {
    ...visibleRange,
    offsetY,
    handleScroll: setScrollOffset,
    totalHeight: items.length * itemHeight,
  }
}

/**
 * Pagination hook for tables and lists
 */
export function usePagination<T>(items: T[], pageSize: number = 10) {
  const [currentPage, setCurrentPage] = useState(1)

  const totalPages = Math.ceil(items.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const currentItems = items.slice(startIndex, endIndex)

  const goToPage = useCallback((page: number) => {
    const pageNum = Math.max(1, Math.min(page, totalPages))
    setCurrentPage(pageNum)
  }, [totalPages])

  return {
    currentPage,
    totalPages,
    currentItems,
    goToPage,
    nextPage: () => goToPage(currentPage + 1),
    prevPage: () => goToPage(currentPage - 1),
  }
}

/**
 * Sorting hook for tables
 */
export function useSorting<T extends Record<string, any>>(items: T[]) {
  const [sortKey, setSortKey] = useState<keyof T | null>(null)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  const sortedItems = useMemo(() => {
    if (!sortKey) return items

    return [...items].sort((a, b) => {
      const valueA = a[sortKey]
      const valueB = b[sortKey]

      if (valueA < valueB) return sortOrder === 'asc' ? -1 : 1
      if (valueA > valueB) return sortOrder === 'asc' ? 1 : -1
      return 0
    })
  }, [items, sortKey, sortOrder])

  const toggleSort = useCallback((key: keyof T) => {
    if (sortKey === key) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortOrder('asc')
    }
  }, [sortKey])

  return { sortedItems, sortKey, sortOrder, toggleSort }
}

/**
 * Filtering hook for tables and lists
 */
export function useFiltering<T extends Record<string, any>>(
  items: T[],
  searchFields: (keyof T)[]
) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredItems = useMemo(() => {
    if (!searchQuery) return items

    const query = searchQuery.toLowerCase()
    return items.filter(item =>
      searchFields.some(field => {
        const value = item[field]
        return value?.toString().toLowerCase().includes(query)
      })
    )
  }, [items, searchQuery, searchFields])

  return { filteredItems, searchQuery, setSearchQuery }
}

/**
 * Combined hook for table operations: pagination, sorting, filtering
 */
export function useTableData<T extends Record<string, any>>(
  items: T[],
  options: {
    pageSize?: number
    searchFields?: (keyof T)[]
  } = {}
) {
  const { pageSize = 10, searchFields = [] } = options

  const { filteredItems, searchQuery, setSearchQuery } = useFiltering(items, searchFields)
  const { sortedItems, sortKey, sortOrder, toggleSort } = useSorting(filteredItems)
  const { currentItems, currentPage, totalPages, goToPage, nextPage, prevPage } =
    usePagination(sortedItems, pageSize)

  return {
    // Data
    currentItems,
    filteredItems,
    sortedItems,

    // Pagination
    currentPage,
    totalPages,
    goToPage,
    nextPage,
    prevPage,

    // Sorting
    sortKey,
    sortOrder,
    toggleSort,

    // Filtering
    searchQuery,
    setSearchQuery,
  }
}
