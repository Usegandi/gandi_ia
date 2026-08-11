import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import OpportunityNotes from '../OpportunityNotes';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from '../../../../services/api';

// Mock the API dependency
vi.mock('../../../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  }
}));

describe('OpportunityNotes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renders correctly and loads empty state', async () => {
    (api.get as any).mockResolvedValueOnce({ data: [] });

    render(<OpportunityNotes jobId={1} />);

    // Initially should see title
    expect(screen.getByText(/Notas de la Conversación/i)).toBeDefined();
    
    // Wait for the empty state
    await waitFor(() => {
      expect(screen.getByText(/No hay notas registradas aún/i)).toBeDefined();
    });
  });

  it('renders fetched notes', async () => {
    const mockNotes = [
      { id: 1, content: 'First note about lead', created_at: '2023-01-01T10:00:00Z' },
      { id: 2, content: 'Second interaction', created_at: '2023-01-02T15:30:00Z' }
    ];
    (api.get as any).mockResolvedValueOnce({ data: mockNotes });

    render(<OpportunityNotes jobId={1} />);

    await waitFor(() => {
      expect(screen.getByText(/First note about lead/i)).toBeDefined();
      expect(screen.getByText(/Second interaction/i)).toBeDefined();
    });
  });

  it('submits a new note successfully', async () => {
    (api.get as any).mockResolvedValueOnce({ data: [] });
    // Simulate successful post returning the new note
    (api.post as any).mockResolvedValueOnce({ 
      data: { id: 3, content: 'Test new note', created_at: new Date().toISOString() } 
    });

    render(<OpportunityNotes jobId={1} />);

    await waitFor(() => {
      expect(screen.getByText(/No hay notas registradas aún/i)).toBeDefined();
    });

    const input = screen.getByPlaceholderText(/Escribí una nueva nota/i);
    const submitButton = screen.getByTitle(/Guardar nota/i);

    // Type a note
    fireEvent.change(input, { target: { value: 'Test new note' } });
    
    // Click submit
    fireEvent.click(submitButton);

    // Assert post is called
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/profiles/job-results/1/notes/', { content: 'Test new note' });
    });

    // Check if new note is in the UI
    expect(screen.getByText(/Test new note/i)).toBeDefined();
  });
});
