import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import OpportunitiesPage from '../OpportunitiesPage';
import { AuthProvider } from '../../../contexts/AuthContext';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import api from '../../../services/api';

// Mock AppPage and API
vi.mock('../../../components/layout/AppPage', () => ({
  default: ({ children, title }: { children: React.ReactNode; title?: React.ReactNode }) => (
    <div data-testid="app-page">
      {title ? <div>{title}</div> : null}
      {children}
    </div>
  ),
}));

vi.mock('../../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn()
  }
}));

vi.mock('../../../contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAuth: () => ({ user: { id: 1 }, loading: false })
}));

vi.mock('../../../contexts/PlatformContext', () => ({
  usePlatform: () => ({
    config: { pagination: { job_results_page_size: 20 } },
    loading: false,
    refresh: vi.fn(),
    text: () => '',
  }),
}));

describe('OpportunitiesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    (api.get as any).mockImplementation((url: string) => {
      if (url.includes('/scrapers/configs/')) {
        return Promise.resolve({ data: [] });
      }
      if (url === '/profiles/') {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({ data: { count: 0, results: [], page_size: 20 } });
    });
  });

  it('renders loading state initially', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <OpportunitiesPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Cargando tu pipeline/i)).toBeDefined();

    await waitFor(() => {
      expect(screen.queryByText(/Cargando tu pipeline/i)).toBeNull();
    });
  });

  it('renders opportunities securely after fetch', async () => {
    (api.get as any).mockImplementation((url: string) => {
      if (url.includes('/scrapers/configs/')) {
        return Promise.resolve({ data: [] });
      }
      if (url === '/profiles/') {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({
        data: {
          count: 1,
          page_size: 20,
          results: [{
            id: 1,
            title: "Senior Full Stack Eng",
            company: "Test Company",
            description: "description test",
            match_score: 95,
            created_at: "2023-01-01T00:00:00Z",
            is_opportunity: true,
          }],
        },
      });
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <OpportunitiesPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText(/Tus/i)[0]).toBeDefined();
      expect(screen.getAllByText(/Oportunidades/i)[0]).toBeDefined();
      expect(screen.getByText(/Senior Full Stack Eng/i)).toBeDefined();
    });
  });
});
