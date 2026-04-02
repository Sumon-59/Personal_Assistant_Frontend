import { render, screen, waitFor, fireEvent } from '@/__tests__/test-utils'
import { useState, useEffect } from 'react'

/**
 * Example API integration test using mocked endpoints
 */
describe('API Integration Example', () => {
  it('fetches expense data from mocked endpoint', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    type Expense = { id: string; title: string; amount: number }
    
    // Component that fetches expenses
    const TestComponent = () => {
      const [expenses, setExpenses] = useState<Expense[]>([])
      const [loading, setLoading] = useState(true)

      useEffect(() => {
        // Simulate API call (in real app, this would use expensesService)
        const mockExpenses: Expense[] = [
          { id: '1', title: 'Grocery', amount: 50 },
          { id: '2', title: 'Gas', amount: 45 },
        ]
        setExpenses(mockExpenses)
        setLoading(false)
      }, [])

      if (loading) return <div>Loading...</div>
      return (
        <ul>
          {expenses.map(e => (
            <li key={e.id}>{e.title} - ${e.amount}</li>
          ))}
        </ul>
      )
    }

    render(<TestComponent />)

    await waitFor(() => {
      expect(screen.getByText(/Grocery/i)).toBeInTheDocument()
    })

    expect(screen.getByText(/Gas/i)).toBeInTheDocument()
  })
})

/**
 * Example form testing
 */
describe('Form Submission Example', () => {
  it('submits form with validation', async () => {
    const handleSubmit = jest.fn()

    const TestForm = () => (
      <form onSubmit={e => {
        e.preventDefault()
        handleSubmit({ title: 'Test', amount: 100 })
      }}>
        <input
          type="text"
          defaultValue="Test"
          data-testid="title"
          required
        />
        <input
          type="number"
          defaultValue="100"
          data-testid="amount"
          required
        />
        <button type="submit">Submit</button>
      </form>
    )

    render(<TestForm />)

    fireEvent.click(screen.getByRole('button', { name: /submit/i }))

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        title: 'Test',
        amount: 100,
      })
    })
  })
})

/**
 * Example async operation testing
 */
describe('Async Operations Example', () => {
  it('handles async data loading', async () => {
    type Data = { id: number; name: string }
    
    const TestComponent = () => {
      const [data, setData] = useState<Data | null>(null)

      const loadData = async () => {
        // Simulating API call
        await new Promise(resolve => setTimeout(resolve, 100))
        setData({ id: 1, name: 'Test' })
      }

      return (
        <div>
          <button onClick={loadData}>Load</button>
          {data && <div>{data.name}</div>}
        </div>
      )
    }

    render(<TestComponent />)

    expect(screen.queryByText('Test')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /load/i }))

    await waitFor(() => {
      expect(screen.getByText('Test')).toBeInTheDocument()
    })
  })
})
