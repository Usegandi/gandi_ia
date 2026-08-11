
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import LandingPage from '../LandingPage';
import { BrowserRouter } from 'react-router-dom';

// Mock SEOLayout to simplify the test
vi.mock('../../components/layout/SEOLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('LandingPage', () => {
  it('renders without crashing', () => {
    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );
    
    // Check for main headline
    expect(screen.getByText(/Tu agente de IA/i)).toBeDefined();
    expect(screen.getByText(/para la autonomía/i)).toBeDefined();
    
    // Check for CTA
    expect(screen.getByText(/EMPEZAR AHORA/i)).toBeDefined();
    
    // Check for brand name
    expect(screen.getAllByText(/GANDI/i).length).toBeGreaterThan(0);
  });

  it('contains all main sections', () => {
    render(
      <BrowserRouter>
        <LandingPage />
      </BrowserRouter>
    );
    
    // Use regex or partial match for split text
    expect(screen.getByText(/Menos búsqueda/i)).toBeDefined();
    expect(screen.getByText(/más cierres/i)).toBeDefined();
    expect(screen.getByText(/Investigación basada/i)).toBeDefined();
    expect(screen.getByText(/en resultados/i)).toBeDefined();
    expect(screen.getByText(/Un Sistema Operativo/i)).toBeDefined();
    expect(screen.getByText(/Explora cientos de millones de empresas/i)).toBeDefined();
  });
});
