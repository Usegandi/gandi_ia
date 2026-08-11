import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeroSection from '../new/HeroSection';
import { LANDING_CONTENT } from '../../../constants/landing-content';

describe('HeroSection', () => {
    it('renders correctly with the provided content', () => {
        render(<HeroSection content={LANDING_CONTENT.hero} />);
        
        expect(screen.getByText(LANDING_CONTENT.hero.tag)).toBeDefined();
        expect(screen.getByText(LANDING_CONTENT.hero.title)).toBeDefined();
        expect(screen.getByText(LANDING_CONTENT.hero.subtitle)).toBeDefined();
        expect(screen.getByText(LANDING_CONTENT.hero.cta)).toBeDefined();
    });

    it('has the floating animation on mockup image', () => {
        render(<HeroSection content={LANDING_CONTENT.hero} />);
        const mockup = screen.getByAltText(/Dashboard Mockup/i);
        expect(mockup.className).toContain('animate-floating');
    });
});
