import { useState, useCallback, useEffect, useRef } from 'react';
import { scraperService, ScrapingJob } from '../services/scraperService';

const ACTIVE_STATUSES = new Set(['PENDING', 'RUNNING']);

export interface UseScrapingJobsOptions {
    autoRefresh?: boolean;
    pollIntervalMs?: number;
}

export const useScrapingJobs = (configId?: number, options?: UseScrapingJobsOptions) => {
    const autoRefresh = options?.autoRefresh ?? false;
    const pollIntervalMs = options?.pollIntervalMs ?? 4000;
    const [jobs, setJobs] = useState<ScrapingJob[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const fetchJobs = useCallback(async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            const data = await scraperService.getJobs(configId);
            setJobs(data);
            setError(null);
            return data;
        } catch (err) {
            console.error('Error fetching scraping jobs:', err);
            setError('No se pudieron cargar las ejecuciones.');
            return [];
        } finally {
            if (!silent) setLoading(false);
        }
    }, [configId]);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    useEffect(() => {
        const hasActive = jobs.some((job) => ACTIVE_STATUSES.has(job.status));
        const shouldPoll = autoRefresh || hasActive;

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        if (!shouldPoll) return;

        intervalRef.current = setInterval(() => {
            fetchJobs(true);
        }, pollIntervalMs);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [jobs, fetchJobs, autoRefresh, pollIntervalMs]);

    return { jobs, loading, error, refreshJobs: fetchJobs };
};
