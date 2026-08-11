import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ScrapersPage from '../ScrapersPage';
import { useScrapers } from '../../../hooks/useScrapers';
import { useProfiles } from '../../../hooks/useProfiles';
import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('../../../hooks/useScrapers');
const mockUseScrapers = useScrapers as any;

vi.mock('../../../hooks/useProfiles');
const mockUseProfiles = useProfiles as any;

vi.mock('../../../contexts/AuthContext', () => ({
    useAuth: () => ({
        logout: vi.fn(),
        user: { name: 'Test User', credits: 10 }
    })
}));

vi.mock('../../../contexts/PlatformContext', () => ({
    usePlatform: () => ({
        config: { scraper_defaults: { name: 'Test', search_type: 'web', language: 'es', match_level: 50, limit: 10 }, pagination: { job_results_page_size: 20 } },
        text: (_section: string, key: string) => key === 'page_title' ? 'Prospección' : 'Subtitle',
    }),
}));

vi.mock('../../../components/layout/AppPage', () => ({
    default: ({ children, overlay }: { children: React.ReactNode; overlay?: React.ReactNode }) => (
        <div data-testid="app-page">
            {children}
            {overlay}
        </div>
    )
}));

vi.mock('../../../components/scrapers/ScraperSearchWorkspace', () => ({
    default: ({ onSessionReady, onCompleteChange }: {
        onSessionReady: (id: number, config: any) => void;
        onCompleteChange: (value: boolean) => void;
    }) => {
        React.useEffect(() => {
            onSessionReady(1, { id: 1, role: '', keywords: '', location: '' });
            onCompleteChange(false);
        }, []);
        return <div data-testid="search-workspace">Workspace</div>;
    }
}));

describe('ScrapersPage Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockUseProfiles.mockReturnValue({
            profiles: [{ id: 1, title: 'Test Profile' }],
            loading: false,
            refreshProfiles: vi.fn(),
        });
        mockUseScrapers.mockReturnValue({ executeScraper: vi.fn() });
    });

    it('renders the page and the EJECUTAR button', async () => {
        render(
            <BrowserRouter>
                <ScrapersPage />
            </BrowserRouter>
        );

        expect(screen.getByText('EJECUTAR')).toBeDefined();
        expect(await screen.findByTestId('search-workspace')).toBeDefined();
    });

    it('disables EJECUTAR until the form is complete', async () => {
        render(
            <BrowserRouter>
                <ScrapersPage />
            </BrowserRouter>
        );

        const executeBtn = await screen.findByText('EJECUTAR');
        expect((executeBtn as HTMLButtonElement).disabled).toBe(true);
    });

    it('shows role modal over workspace when user has no profiles', async () => {
        mockUseProfiles.mockReturnValue({
            profiles: [],
            loading: false,
            refreshProfiles: vi.fn(),
        });

        render(
            <BrowserRouter>
                <ScrapersPage />
            </BrowserRouter>
        );

        expect(await screen.findByTestId('search-workspace')).toBeDefined();
        expect(screen.getByText('Creá tu primer rol')).toBeDefined();
        expect(screen.getByText('Crear mi primer rol')).toBeDefined();
    });
});
