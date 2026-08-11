import api from './api';

export interface ScraperConfigBase {
    name: string;
    profile_id?: number;
    profile_title?: string;
    keywords: string;
    location: string;
    industries: string;
    company_area: string;
    company_size?: string;
    language: string;
    role: string;
    match_level: number;
    min_match_score: number;
    limit: number;
    search_type: string;
    target_entity_type?: string;
}

/** Draft or persisted scraper config used by the search session UI. */
export type ScraperConfigDraft = ScraperConfigBase & {
    id?: number;
    is_draft?: boolean;
    is_active?: boolean;
    last_run_at?: string | null;
};

export interface ScraperConfig extends ScraperConfigBase {
    id: number;
    profile_id: number;
    profile_title: string;
    is_draft: boolean;
    is_active: boolean;
    last_run_at: string | null;
}

export interface SearchSessionMessage {
    id: number;
    sender: 'user' | 'assistant';
    content: string;
    extracted_config: Record<string, unknown>;
    created_at: string;
}

export interface SearchSession {
    session_id: number;
    is_complete: boolean;
    config: ScraperConfigDraft;
    config_detail: ScraperConfig | null;
    messages: SearchSessionMessage[];
}

export interface ScrapingJob {
    id: string;
    config: number;
    config_name: string;
    profile_title: string;
    role: string;
    keywords: string;
    optimized_query: string | null;
    optimized_queries?: string[];
    status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    started_at: string | null;
    completed_at: string | null;
    error_message: string | null;
    requests_needed: number;
    ai_calls_made: number;
    credits_spent: number;
    results_count: number;
    created_at: string;
    updated_at: string;
}

export const SCRAPER_SESSION_STORAGE_KEY = "gandi_scraper_session_id";

export interface ChatResponse {
    session_id: number;
    config_id: number | null;
    reply: string;
    extracted_config: ScraperConfigDraft;
    config: ScraperConfigDraft;
    is_complete: boolean;
    messages: SearchSessionMessage[];
}

export const scraperService = {
    createSession: async (profileId?: number, reset = false) => {
        const response = await api.post<SearchSession | { reset: boolean; archived: number }>(
            '/scrapers/sessions/',
            {
                profile_id: profileId,
                reset,
            }
        );
        return response.data;
    },

    resetSession: async (profileId?: number) => {
        const response = await api.post<{ reset: boolean; archived: number }>('/scrapers/sessions/', {
            profile_id: profileId,
            reset: true,
        });
        return response.data;
    },

    getSession: async (sessionId: number) => {
        const response = await api.get<SearchSession>(`/scrapers/sessions/${sessionId}/`);
        return response.data;
    },

    updateSessionConfig: async (sessionId: number, data: Partial<ScraperConfigDraft>) => {
        const response = await api.patch<SearchSession>(`/scrapers/sessions/${sessionId}/config/`, data);
        return response.data;
    },

    sendChatMessage: async (message: string, sessionId: number | null) => {
        const response = await api.post<ChatResponse>('/scrapers/chat/', { message, session_id: sessionId });
        return response.data;
    },

    getJobs: async (configId?: number) => {
        const params = configId ? { config_id: configId } : {};
        const response = await api.get<ScrapingJob[]>('/scrapers/jobs/', { params });
        return response.data;
    },
};
