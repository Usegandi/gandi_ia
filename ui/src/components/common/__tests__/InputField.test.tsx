import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import InputField from '../InputField';

describe('InputField Component', () => {
    it('renders label correctly', () => {
        render(<InputField label="Username" id="username" />);
        expect(screen.getByLabelText(/username/i)).toBeTruthy();
    });

    it('displays error message when provided', () => {
        render(<InputField label="Username" id="username" error="Invalid username" />);
        expect(screen.getByText(/invalid username/i)).toBeTruthy();
    });

    it('triggers onChange when typed into', () => {
        const handleChange = vi.fn();
        render(<InputField label="Username" id="username" onChange={handleChange} />);
        const input = screen.getByLabelText(/username/i);
        fireEvent.change(input, { target: { value: 'testuser' } });
        expect(handleChange).toHaveBeenCalled();
    });
});
