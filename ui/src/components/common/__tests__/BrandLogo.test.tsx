import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import BrandLogo from '../BrandLogo';

let mockLogoUrl: string | null = null;

vi.mock('../../../contexts/PlatformContext', () => ({
  usePlatform: () => ({
    config: {
      site_name: 'GANDI',
      logo_url: mockLogoUrl,
    },
  }),
}));

describe('BrandLogo Component', () => {
  beforeEach(() => {
    mockLogoUrl = null;
  });

  it('renders default logo when config.logo_url is null', () => {
    render(
      <MemoryRouter>
        <BrandLogo to="/dashboard" />
      </MemoryRouter>
    );

    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toBe('/assets/landing/logo.svg');
    expect(img.getAttribute('alt')).toBe('GANDI');
  });

  it('renders custom logo and site name when config.logo_url is set', () => {
    mockLogoUrl = 'https://example.com/custom-logo.png';
    render(
      <MemoryRouter>
        <BrandLogo to="/dashboard" />
      </MemoryRouter>
    );

    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toBe('https://example.com/custom-logo.png');
    expect(screen.getByText('GANDI')).toBeTruthy();
  });

  it('falls back to default logo when custom logo fails to load', async () => {
    mockLogoUrl = 'https://example.com/broken-logo.png';
    render(
      <MemoryRouter>
        <BrandLogo to="/dashboard" />
      </MemoryRouter>
    );

    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toBe('https://example.com/broken-logo.png');

    // Simulate image loading error
    fireEvent.error(img);

    // Wait for the fallback source to update
    await waitFor(() => {
      const updatedImg = screen.getByRole('img');
      expect(updatedImg.getAttribute('src')).toBe('/assets/landing/logo.svg');
    });
  });
});
