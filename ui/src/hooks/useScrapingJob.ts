import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { usePlatform } from '../contexts/PlatformContext';

export interface ScrapingLog {
    id: string;
    level: string;
    message: string;
    created_at: string;
}

export interface ScrapingResult {
    id: string;
    name: string;
    title?: string;
    address: string;
    phone: string;
    website: string;
    source_url?: string;
    description?: string;
    snippet?: string;
    metadata?: Record<string, unknown>;
    rating: number;
    reviews_count: number;
    latitude: number;
    longitude: number;
    created_at: string;
}

export interface ScrapingJobSearchConfig {
    id: number;
    name: string;
    profile_title: string;
    profile_skills: string[];
    role: string;
    keywords: string;
    location: string;
    industries: string;
    company_area: string;
    language: string;
    search_type: string;
    search_type_label: string;
    match_level: number;
    min_match_score: number;
    limit: number;
}

export interface ScrapingJob {
    id: string;
    status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    started_at: string;
    completed_at: string | null;
    error_message: string | null;
    keywords?: string;
    optimized_query?: string | null;
    optimized_queries?: string[];
    role?: string;
    config_name?: string;
    profile_title?: string;
    requests_needed?: number;
    ai_calls_made?: number;
    credits_spent?: number;
    search_config?: ScrapingJobSearchConfig | null;
}

export const useScrapingJob = (jobId: string) => {
    const { config } = usePlatform();
    const pageSize = config.pagination.scraping_job_results_page_size;
    const [job, setJob] = useState<ScrapingJob | null>(null);
    const [logs, setLogs] = useState<ScrapingLog[]>([]);
    const [results, setResults] = useState<ScrapingResult[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const fetchData = useCallback(async () => {
        if (!jobId) return;
        try {
            const jobRes = await api.get(`/scrapers/jobs/${jobId}/`);
            setJob(jobRes.data);

            const logsRes = await api.get(`/scrapers/jobs/${jobId}/logs/`);
            setLogs(logsRes.data);

            const resultsRes = await api.get(
                `/scrapers/jobs/${jobId}/results/?page=${page}&page_size=${pageSize}`
            );
            const resolvedPageSize = resultsRes.data.page_size ?? pageSize;
            setResults(resultsRes.data.results);
            setTotalItems(resultsRes.data.count);
            setTotalPages(Math.max(1, Math.ceil(resultsRes.data.count / resolvedPageSize)));
        } catch (err) {
            console.error(err);
        }
    }, [jobId, page, pageSize]);

    useEffect(() => {
        setPage(1);
    }, [pageSize]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const isTerminal = job?.status === 'COMPLETED' || job?.status === 'FAILED';

    useEffect(() => {
        if (!jobId || isTerminal) return;

        const intervalId = setInterval(fetchData, 3000);
        return () => clearInterval(intervalId);
    }, [jobId, isTerminal, fetchData]);

    return { job, logs, results, page, setPage, totalPages, totalItems };
};
