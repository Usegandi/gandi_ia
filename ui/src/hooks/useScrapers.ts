import { useCallback } from 'react';
import api from '../services/api';
import { ScrapingJob } from '../services/scraperService';

export const useScrapers = () => {
    const executeScraper = useCallback(async (configId: number): Promise<ScrapingJob> => {
        const response = await api.post<ScrapingJob>('/scrapers/jobs/', { config_id: configId });
        return response.data;
    }, []);

    return { executeScraper };
};
