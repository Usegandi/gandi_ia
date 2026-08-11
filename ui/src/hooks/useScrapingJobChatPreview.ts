import { useEffect, useState } from 'react';
import api from '../services/api';

export interface ChatPreviewMessage {
    id: number;
    sender: 'user' | 'assistant';
    content: string;
    created_at: string;
}

export interface ScrapingJobChatPreview {
    session_id: number | null;
    cutoff_at: string | null;
    user_messages: number;
    assistant_messages: number;
    prompt_tokens: number;
    output_tokens: number;
    total_tokens: number;
    messages: ChatPreviewMessage[];
}

export const useScrapingJobChatPreview = (jobId: string, enabled: boolean) => {
    const [preview, setPreview] = useState<ScrapingJobChatPreview | null>(null);
    const [loading, setLoading] = useState(enabled);

    useEffect(() => {
        if (!jobId || !enabled) {
            setPreview(null);
            setLoading(false);
            return;
        }

        let cancelled = false;
        setLoading(true);

        api.get<ScrapingJobChatPreview>(`/scrapers/jobs/${jobId}/chat-preview/`)
            .then((response) => {
                if (!cancelled) setPreview(response.data);
            })
            .catch((err) => {
                console.error(err);
                if (!cancelled) setPreview(null);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [jobId, enabled]);

    return { preview, loading };
};
