import { renderHook, act } from '@testing-library/react';
import { useScrapers } from '../useScrapers';
import api from '../../services/api';
import { vi, describe, it, expect, beforeEach } from 'vitest';

// Mock the api service
vi.mock('../../services/api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
        delete: vi.fn(),
    }
}));

describe('useScrapers Hook', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should execute a scraper correctly', async () => {
        (api.post as any).mockResolvedValue({ data: { id: 'abc-123', status: 'pending' } });

        const { result } = renderHook(() => useScrapers());
        
        let executionResult;
        await act(async () => {
            executionResult = await result.current.executeScraper(1);
        });

        expect(api.post).toHaveBeenCalledWith('/scrapers/jobs/', { config_id: 1 });
        expect(executionResult).toEqual({ id: 'abc-123', status: 'pending' });
    });

    it('should handle execution errors', async () => {
        (api.post as any).mockRejectedValue(new Error('API Error'));

        const { result } = renderHook(() => useScrapers());
        
        await act(async () => {
            try {
                await result.current.executeScraper(1);
            } catch (e) {
                expect(e).toBeInstanceOf(Error);
            }
        });

        expect(api.post).toHaveBeenCalledWith('/scrapers/jobs/', { config_id: 1 });
    });
});
