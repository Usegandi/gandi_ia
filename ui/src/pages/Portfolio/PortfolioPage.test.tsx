import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PortfolioPage } from './PortfolioPage';
import { usePortfolio } from '../../hooks/usePortfolio';

// Mock hook
vi.mock('../../hooks/usePortfolio', () => ({
    usePortfolio: vi.fn()
}));

vi.mock('../../components/layout/AppPage', () => ({
    default: ({ children, title, actions }: { children: React.ReactNode; title?: React.ReactNode; actions?: React.ReactNode }) => (
        <div data-testid="app-page">
            {title && <div>{title}</div>}
            {actions && <div>{actions}</div>}
            {children}
        </div>
    )
}));

vi.mock('../../contexts/AuthContext', () => ({
    useAuth: () => ({ user: { id: 1 }, loading: false }),
    AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

const mockProjects = [
    {
        id: 1,
        title: 'Project 1',
        description: 'Test Description 1',
        url: 'https://test.com',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z'
    }
];

describe('PortfolioPage', () => {
    beforeEach(() => {
        vi.mocked(usePortfolio).mockReturnValue({
            projects: mockProjects,
            loading: false,
            error: null,
            createProject: vi.fn(),
            updateProject: vi.fn(),
            deleteProject: vi.fn(),
            refresh: vi.fn()
        });
    });

    it('renders loading state initially', () => {
        vi.mocked(usePortfolio).mockReturnValue({
            projects: [],
            loading: true,
            error: null,
            createProject: vi.fn(),
            updateProject: vi.fn(),
            deleteProject: vi.fn(),
            refresh: vi.fn()
        });
        const { container } = render(
            <MemoryRouter>
                <PortfolioPage />
            </MemoryRouter>
        );
        expect(container.querySelector('.animate-spin')).toBeDefined();
    });

    it('renders portfolio projects', () => {
        render(
            <MemoryRouter>
                <PortfolioPage />
            </MemoryRouter>
        );
        expect(screen.getByText('Mi Portfolio')).toBeDefined();
        expect(screen.getByText('Project 1')).toBeDefined();
    });

    it('opens project creation form on button click', () => {
        render(
            <MemoryRouter>
                <PortfolioPage />
            </MemoryRouter>
        );
        const btn = screen.getByText('Nuevo Proyecto');
        fireEvent.click(btn);
        
        expect(screen.getByText('Crear Proyecto')).toBeDefined();
    });

    it('displays error message when there is an error', () => {
        vi.mocked(usePortfolio).mockReturnValue({
            projects: [],
            loading: false,
            error: 'Failed to load',
            createProject: vi.fn(),
            updateProject: vi.fn(),
            deleteProject: vi.fn(),
            refresh: vi.fn()
        });
        render(
            <MemoryRouter>
                <PortfolioPage />
            </MemoryRouter>
        );
        expect(screen.getByText('Failed to load')).toBeDefined();
    });
});
