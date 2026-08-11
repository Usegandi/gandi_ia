import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Button from '../Button';

describe('Button Component', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText(/click me/i)).toBeTruthy();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText(/click me/i));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when isLoading is true', () => {
    render(<Button isLoading={true}>Click me</Button>);
    const button = screen.getByRole('button');
    expect(button.hasAttribute('disabled')).toBeTruthy();
  });

  it('shows loading spinner when isLoading is true', () => {
    const { container } = render(<Button isLoading={true}>Click me</Button>);
    expect(container.querySelector('.animate-spin')).toBeTruthy();
  });
});
