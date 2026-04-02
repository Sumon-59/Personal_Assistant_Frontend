# Frontend Testing & Optimization Guide

## Testing Setup

### Jest + React Testing Library

We've configured Jest with React Testing Library for comprehensive component and integration testing.

#### Running Tests

```bash
# Run all tests
npm test

# Watch mode with --watch flag
npm run test:watch

# Generate coverage report
npm run test:coverage

# Debug mode
npm run test:debug
```

#### Test Organization

Tests are organized alongside source files:
- `src/components/__tests__/` - Component unit tests
- `src/hooks/__tests__/` - Hook tests
- `src/pages/__tests__/` - Page tests
- `src/services/__tests__/` - Service tests

#### Writing Tests

```typescript
import { render, screen } from '@/__tests__/test-utils'
import { MyComponent } from '@/components/MyComponent'

describe('MyComponent', () => {
  it('renders with text content', () => {
    render(<MyComponent title="Test" />)
    expect(screen.getByText('Test')).toBeInTheDocument()
  })

  it('handles user interactions', () => {
    const handleClick = jest.fn()
    render(<MyComponent onClick={handleClick} />)
    
    screen.getByRole('button').click()
    expect(handleClick).toHaveBeenCalled()
  })
})
```

### API Mocking with MSW (Mock Service Worker)

MSW intercepts API requests at the network level for testing without a real backend.

#### Mock Handlers

Handlers are defined in `src/__mocks__/handlers.ts`:
- Auth endpoints (login, register, logout)
- Expense endpoints (CRUD operations)
- Subscription endpoints (CRUD + stats)
- Market price endpoints (quotes, history, search)
- Usage endpoints (entries, reports, analytics)

#### Using Mocked APIs

```typescript
import { render, screen, waitFor } from '@/__tests__/test-utils'
import { MyApiComponent } from '@/components/MyApiComponent'

describe('MyApiComponent', () => {
  it('fetches and displays data', async () => {
    render(<MyApiComponent />)
    
    // Wait for API call and rendering
    await waitFor(() => {
      expect(screen.getByText(/loaded/i)).toBeInTheDocument()
    })
  })

  it('handles API errors', async () => {
    // Override handler for error scenario
    server.use(
      rest.get('/api/expenses', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Server error' }))
      })
    )

    render(<MyApiComponent />)
    
    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument()
    })
  })
})
```

## Responsive Design

### Responsive Components

Pre-built responsive components ensure consistent behavior across devices:

```typescript
import {
  ResponsiveContainer,
  ResponsiveGrid,
  ResponsiveStack,
  MobileOnly,
  DesktopOnly,
  ResponsiveText,
} from '@/components/Responsive'

export function MyPage() {
  return (
    <ResponsiveContainer>
      <ResponsiveText as="h1" size="2xl">Mobile & Desktop Heading</ResponsiveText>
      
      <ResponsiveGrid cols={{ default: 1, md: 2, lg: 3 }} gap={4}>
        {items.map(item => (
          <div key={item.id}>{item.name}</div>
        ))}
      </ResponsiveGrid>

      <MobileOnly>
        <MobileMenu />
      </MobileOnly>

      <DesktopOnly>
        <DesktopSidebar />
      </DesktopOnly>
    </ResponsiveContainer>
  )
}
```

### Responsive Breakpoints (from Tailwind)

- `sm`: 640px (small devices)
- `md`: 768px (tablets)
- `lg`: 1024px (desktops)
- `xl`: 1280px (large desktops)
- `2xl`: 1536px (extra large)

**Usage in components:**
```tsx
// Shows on mobile, text-lg on tablet+
<div className="text-base sm:text-lg md:text-xl">
  Responsive text
</div>

// Grid: 1 col mobile, 2 cols tablet, 3 cols desktop
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {items}
</div>
```

## Lazy Loading

### Component Lazy Loading

Lazy load heavy components (forms, charts, tables) that aren't immediately visible:

```typescript
import {
  LazyExpenseTable,
  LazyMarketPriceChart,
  LazyUsageChart,
  LazySubscriptionForm,
} from '@/components/Lazy'

export function Dashboard() {
  const [showTable, setShowTable] = useState(false)

  return (
    <>
      <button onClick={() => setShowTable(true)}>Load History</button>
      
      {showTable && <LazyExpenseTable />}
    </>
  )
}
```

### Custom Lazy Component Creation

```typescript
import { createLazyComponent } from '@/components/Lazy'

const LazyHeavyFeature = createLazyComponent(
  () => import('@/components/HeavyFeature'),
  { fallback: <div>Loading feature...</div>, ssr: false }
)

export function MyPage() {
  return <LazyHeavyFeature prop1="value" />
}
```

## Code Splitting

### Dynamic Module Loading

Route-based automatic code splitting with Next.js:

```typescript
// In next.config.js - Already configured
module.exports = {
  swcMinify: true,
  reactStrictMode: true,
}
```

### Module-level Code Splitting

```typescript
// Lazy load entire modules
const ExpenseModule = dynamic(
  () => import('@/pages/expenses'),
  { loading: () => <LoadingSpinner /> }
)

export function DynamicRouter() {
  return <ExpenseModule />
}
```

### Chunk Strategy

Pre-defined chunk groupings optimize caching:
- **auth chunk**: Login, register, protected routes
- **charts chunk**: Visualizations (Recharts)
- **tables chunk**: Data tables
- **forms chunk**: Form handling
- **api chunk**: API communication
- **state chunk**: State management

Access via: `src/config/codeSplitting.ts`

## Chart Optimization

### Dataset Sampling

For large historical datasets, automatically sample data points:

```typescript
import { sampleDataPoints } from '@/utils/chartOptimizations'

const allData = [...1000 data points...]
const sampledData = sampleDataPoints(allData, 100) // Max 100 points rendered

<LineChart data={sampledData} width={800} height={300}>
  <Line dataKey="value" />
</LineChart>
```

### Data Aggregation

Aggregate data by time period (day/week/month):

```typescript
import { aggregateByPeriod } from '@/utils/chartOptimizations'

const hourlyData = [...]
const dailyAggregated = aggregateByPeriod(
  hourlyData,
  'day',
  'amount',
  'sum'
)
```

### Responsive Chart Dimensions

Get optimal dimensions based on container size:

```typescript
import { getChartDimensions } from '@/utils/chartOptimizations'

const { width, height, margin } = getChartDimensions(
  containerWidth,
  'line' // or 'bar', 'pie'
)

<LineChart width={width} height={height} margin={margin}>
  ...
</LineChart>
```

### Recharts-Specific Optimizations

```typescript
import { RechartsOptimizations } from '@/utils/chartOptimizations'

const animationSettings = RechartsOptimizations.getOptimalAnimationSettings(
  dataArray.length
)

<LineChart data={data} {...animationSettings}>
  <Line dataKey="value" />
</LineChart>
```

## Table Optimization

### Virtual Scrolling

Large tables use virtual scrolling to render only visible rows:

```typescript
import { useVirtualization } from '@/hooks/useTableOptimization'

export function LargeTable({ data }) {
  const {
    visibleItems,
    offsetY,
    totalHeight,
    handleScroll,
  } = useVirtualization(data, {
    itemHeight: 40,
    containerHeight: 600,
    overscan: 5,
  })

  return (
    <div
      style={{ height: 600, overflow: 'auto' }}
      onScroll={e => handleScroll(e.currentTarget.scrollTop)}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleItems.map(row => (
            <TableRow key={row.id} data={row} />
          ))}
        </div>
      </div>
    </div>
  )
}
```

### Pagination

Built-in pagination for easier UX on smaller datasets:

```typescript
import { usePagination } from '@/hooks/useTableOptimization'

export function PaginatedTable({ data }) {
  const { currentItems, currentPage, totalPages, goToPage, nextPage, prevPage } =
    usePagination(data, 20) // 20 items per page

  return (
    <>
      <Table data={currentItems} />
      
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onNext={nextPage}
        onPrev={prevPage}
        onGoToPage={goToPage}
      />
    </>
  )
}
```

### Table Data Operations

Combined hook for sorting, filtering, and pagination:

```typescript
import { useTableData } from '@/hooks/useTableOptimization'

export function AdvancedTable({ data }) {
  const {
    currentItems,
    currentPage,
    totalPages,
    sortKey,
    sortOrder,
    toggleSort,
    searchQuery,
    setSearchQuery,
    goToPage,
  } = useTableData(data, {
    pageSize: 20,
    searchFields: ['title', 'category', 'description'],
  })

  return (
    <>
      <SearchInput
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        placeholder="Search expenses..."
      />

      <Table
        data={currentItems}
        onSort={toggleSort}
        sortKey={sortKey}
        sortOrder={sortOrder}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onGoToPage={goToPage}
      />
    </>
  )
}
```

## Performance Monitoring

### Coverage Reports

```bash
npm run test:coverage
```

Generates HTML coverage report in `coverage/` directory.

### Bundle Analysis

```bash
npm run build
# Check .next/static/chunks for bundle sizes
```

## Best Practices

1. **Use lazy loading** for components not immediately visible
2. **Sample large datasets** in charts (1000+ points)
3. **Paginate tables** with 10-50 items per page
4. **Virtualize scrolling** for 1000+ rows
5. **Test API calls** with MSW instead of real backends
6. **Use responsive components** for mobile-first design
7. **Implement code splitting** for faster initial load
8. **Monitor bundle sizes** to prevent bloat

## Configuration Files

- **jest.config.js** - Jest configuration
- **jest.setup.js** - Testing environment setup
- **next.config.js** - Next.js optimization settings
- **src/__mocks__/handlers.ts** - API mock handlers
- **src/config/codeSplitting.ts** - Code splitting strategy
- **src/utils/chartOptimizations.ts** - Chart optimization utilities
- **src/hooks/useTableOptimization.ts** - Table optimization hooks
