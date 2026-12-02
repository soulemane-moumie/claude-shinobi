import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import Badge from './Badge'

describe('Badge', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders with default props', () => {
    render(<Badge>New</Badge>)
    const badge = screen.getByText('New')
    expect(badge).toBeInTheDocument()
    expect(badge).toHaveClass('bg-primary')
    expect(badge).toHaveClass('px-3', 'text-sm')
  })

  it('renders with different variants', () => {
    render(<Badge variant="danger">Error</Badge>)
    expect(screen.getByText('Error')).toHaveClass('bg-danger')
  })

  it('renders with different sizes', () => {
    render(<Badge size="lg">Large</Badge>)
    expect(screen.getByText('Large')).toHaveClass('px-4', 'text-base')
  })

  it('does not render a remove button without onRemove', () => {
    render(<Badge>Static</Badge>)
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument()
  })

  it('calls onRemove when the remove button is clicked', () => {
    const handleRemove = vi.fn()
    render(<Badge onRemove={handleRemove}>Tag</Badge>)

    fireEvent.click(screen.getByRole('button', { name: /remove/i }))
    expect(handleRemove).toHaveBeenCalledTimes(1)
  })

  it('does not call onRemove when disabled', () => {
    const handleRemove = vi.fn()
    render(<Badge onRemove={handleRemove} disabled>Tag</Badge>)

    const removeButton = screen.getByRole('button', { name: /remove/i })
    expect(removeButton).toBeDisabled()
    fireEvent.click(removeButton)
    expect(handleRemove).not.toHaveBeenCalled()
    expect(screen.getByText('Tag')).toHaveAttribute('aria-disabled', 'true')
  })

  it('applies custom className', () => {
    render(<Badge className="custom-class">Custom</Badge>)
    expect(screen.getByText('Custom')).toHaveClass('custom-class')
  })
})
