import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';

export interface Skill {
    id: number;
    name: string;
}

export interface Profile {
    id: number;
    title: string;
    description: string;
    skills: Skill[];
    created_at: string;
}

export const useProfiles = () => {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProfiles = useCallback(async (options?: { silent?: boolean }) => {
        try {
            if (!options?.silent) {
                setLoading(true);
            }
            const response = await api.get('/profiles/');
            setProfiles(response.data);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching profiles:', err);
            setError('No se pudieron cargar los roles.');
        } finally {
            if (!options?.silent) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        fetchProfiles();
    }, [fetchProfiles]);

    const deleteProfile = async (id: number) => {
        try {
            await api.delete(`/profiles/${id}/`);
            await fetchProfiles();
            return true;
        } catch (err) {
            console.error('Error deleting profile:', err);
            return false;
        }
    };

    return { profiles, loading, error, deleteProfile, refreshProfiles: fetchProfiles };
};
