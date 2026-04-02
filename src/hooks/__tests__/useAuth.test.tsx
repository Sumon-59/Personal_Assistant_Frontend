import { render, screen } from '@/__tests__/test-utils'
import React from 'react'

// Test component that uses a hook
const TestComponent = () => {
  return (
    <div>
      <div>Not authenticated</div>
    </div>
  )
}

describe('Hook Testing Example', () => {
  it('renders test component', () => {
    render(<TestComponent />)

    expect(screen.getByText(/not authenticated/i)).toBeInTheDocument()
  })
})
