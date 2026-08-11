import { useState, useCallback, useEffect } from 'react';
import { portfolioService, PortfolioProject } from '../services/portfolio.service';

export const usePortfolio = () => {
    const [projects, setProjects] = useState<PortfolioProject[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProjects = useCallback(async () => {
        try {
            setLoading(true);
            const data = await portfolioService.getProjects();
            setProjects(data);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching portfolio projects:', err);
            setError('No se pudieron cargar los proyectos de portfolio.');
        } finally {
            setLoading(false);
        }
    }, []);

    const createProject = async (project: Partial<PortfolioProject> | FormData) => {
        try {
            const newProject = await portfolioService.createProject(project);
            setProjects(prev => [newProject, ...prev]);
            return newProject;
        } catch (err) {
            throw err;
        }
    };

    const updateProject = async (id: number, project: Partial<PortfolioProject> | FormData) => {
        try {
            const updated = await portfolioService.updateProject(id, project);
            setProjects(prev => prev.map(p => (p.id === id ? updated : p)));
            return updated;
        } catch (err) {
            throw err;
        }
    };

    const deleteProject = async (id: number) => {
        try {
            await portfolioService.deleteProject(id);
            setProjects(prev => prev.filter(p => p.id !== id));
        } catch (err) {
            throw err;
        }
    };

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    return {
        projects,
        loading,
        error,
        createProject,
        updateProject,
        deleteProject,
        refresh: fetchProjects
    };
};
