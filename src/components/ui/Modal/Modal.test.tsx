import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import Modal from './Modal'

describe('Modal', () => {
  const mockOnClose = vi.fn()

  afterEach(() => {
    cleanup()
    mockOnClose.mockClear()
    document.body.style.overflow = ''
  })

  it('renders with default props when open', () => {
    render(
      <Modal isOpen onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Modal content')).toBeInTheDocument()
    expect(screen.getByTestId('modal-accent')).toHaveClass('bg-primary')
    expect(screen.getByRole('dialog')).toHaveClass('max-w-lg')
  })

  it('does not render when closed', () => {
    render(
      <Modal isOpen={false} onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders a semi-transparent backdrop', () => {
    render(
      <Modal isOpen onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )
    expect(screen.getByTestId('modal-backdrop')).toHaveClass('bg-black/50')
  })

  it('renders with different variants', () => {
    render(
      <Modal isOpen onClose={mockOnClose} variant="danger">
        <p>Danger modal</p>
      </Modal>
    )
    expect(screen.getByTestId('modal-accent')).toHaveClass('bg-danger')
  })

  it('renders with different sizes', () => {
    render(
      <Modal isOpen onClose={mockOnClose} size="lg">
        <p>Large modal</p>
      </Modal>
    )
    expect(screen.getByRole('dialog')).toHaveClass('max-w-2xl')
  })

  it('labels the dialog with its title and description', () => {
    render(
      <Modal isOpen onClose={mockOnClose} title="Test Modal" description="Some details">
        <p>Modal content</p>
      </Modal>
    )
    const dialog = screen.getByRole('dialog', { name: 'Test Modal' })
    expect(dialog).toHaveAccessibleDescription('Some details')
  })

  it('uses ariaLabel as the accessible name when there is no title', () => {
    render(
      <Modal isOpen onClose={mockOnClose} ariaLabel="Image preview" showCloseButton={false} description="Still shown">
        <p>Modal content</p>
      </Modal>
    )
    expect(screen.getByRole('dialog', { name: 'Image preview' })).toBeInTheDocument()
    expect(screen.getByText('Still shown')).toBeInTheDocument()
  })

  it('does not close on Escape already handled by a nested widget', () => {
    render(
      <Modal isOpen onClose={mockOnClose}>
        <input aria-label="inner" onKeyDown={(e) => e.key === 'Escape' && e.preventDefault()} />
      </Modal>
    )
    fireEvent.keyDown(screen.getByLabelText('inner'), { key: 'Escape' })
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it('renders a footer when provided', () => {
    render(
      <Modal isOpen onClose={mockOnClose} footer={<button>Confirm</button>}>
        <p>Modal content</p>
      </Modal>
    )
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument()
  })

  it('calls onClose when the close button is clicked', () => {
    render(
      <Modal isOpen onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    )
    fireEvent.click(screen.getByLabelText('Close modal'))
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the backdrop is clicked', () => {
    render(
      <Modal isOpen onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )
    fireEvent.click(screen.getByTestId('modal-backdrop'))
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('does not close on backdrop click when closeOnBackdropClick is false', () => {
    render(
      <Modal isOpen onClose={mockOnClose} closeOnBackdropClick={false}>
        <p>Modal content</p>
      </Modal>
    )
    fireEvent.click(screen.getByTestId('modal-backdrop'))
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it('does not call onClose when modal content is clicked', () => {
    render(
      <Modal isOpen onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )
    fireEvent.click(screen.getByText('Modal content'))
    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it('calls onClose when Escape is pressed', () => {
    render(
      <Modal isOpen onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it('hides the close button when showCloseButton is false', () => {
    render(
      <Modal isOpen onClose={mockOnClose} title="Test" showCloseButton={false}>
        <p>Modal content</p>
      </Modal>
    )
    expect(screen.queryByLabelText('Close modal')).not.toBeInTheDocument()
  })

  it('applies custom className', () => {
    render(
      <Modal isOpen onClose={mockOnClose} className="custom-class">
        <p>Modal content</p>
      </Modal>
    )
    expect(screen.getByRole('dialog')).toHaveClass('custom-class')
  })

  it('locks body scroll while open and restores it on close', () => {
    const { rerender } = render(
      <Modal isOpen onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )
    expect(document.body.style.overflow).toBe('hidden')
    rerender(
      <Modal isOpen={false} onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )
    expect(document.body.style.overflow).toBe('')
  })

  it('moves focus into the dialog and restores it on close', () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()

    const { rerender } = render(
      <Modal isOpen onClose={mockOnClose} title="Focus">
        <p>Modal content</p>
      </Modal>
    )
    expect(screen.getByLabelText('Close modal')).toHaveFocus()

    rerender(
      <Modal isOpen={false} onClose={mockOnClose} title="Focus">
        <p>Modal content</p>
      </Modal>
    )
    expect(trigger).toHaveFocus()
    trigger.remove()
  })
})
