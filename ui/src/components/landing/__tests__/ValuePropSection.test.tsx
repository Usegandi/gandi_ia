import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ValuePropSection from '../new/ValuePropSection';
import { LANDING_CONTENT } from '../../../constants/landing-content';

describe('ValuePropSection', () => {
    const feature = LANDING_CONTENT.features[0];

    it('renders with correct title and content', () => {
        render(<ValuePropSection content={feature} />);
        
        expect(screen.getByText(feature.title)).toBeDefined();
        expect(screen.getByText(feature.content)).toBeDefined();
    });

    it('renders all benefit checks if provided', () => {
        render(<ValuePropSection content={feature} />);
        
        feature.checks?.forEach(check => {
            expect(screen.getByText(check)).toBeDefined();
        });
    });

    it('alternates layout when reverse is true', () => {
        const reversedFeature = { ...feature, reverse: true };
        const { container } = render(<ValuePropSection content={reversedFeature} />);
        
        const flexContainer = container.querySelector('.flex-col');
        expect(flexContainer?.className).toContain('md:flex-row-reverse');
    });
});
