import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

export interface ExternalServiceCall {
    id: string;
    provider: 'GEMINI' | 'SCRAPINGBEE';
    operation: 'CHAT' | 'ENRICH_LEAD' | 'OPTIMIZE_QUERY' | 'GOOGLE_SEARCH';
    status: 'SUCCESS' | 'ERROR';
    http_status: number | null;
    duration_ms: number | null;
    verbose_trace: boolean;
    request_body: Record<string, unknown>;
    response_body: Record<string, unknown>;
    error_message: string;
    created_at: string;
}

export const useScrapingJobExternalCalls = (
    jobId: string,
    enabled: boolean,
    jobStatus?: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | null
) => {
    const [calls, setCalls] = useState<ExternalServiceCall[]>([]);
    const [loading, setLoading] = useState(enabled);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isTerminal = jobStatus === 'COMPLETED' || jobStatus === 'FAILED';

    const fetchCalls = useCallback(async () => {
        if (!jobId || !enabled) return;
        try {
            const response = await api.get<ExternalServiceCall[]>(
                `/scrapers/jobs/${jobId}/external-calls/`
            );
            setCalls(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [jobId, enabled]);

    useEffect(() => {
        if (!enabled) {
            setCalls([]);
            setLoading(false);
            return;
        }

        fetchCalls();

        if (isTerminal) {
            return;
        }

        intervalRef.current = setInterval(fetchCalls, 3000);
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [fetchCalls, enabled, isTerminal]);

    return { calls, loading, refresh: fetchCalls };
};
