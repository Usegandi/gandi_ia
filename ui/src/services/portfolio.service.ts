import api from './api';

export interface PortfolioProject {
    id: number;
    title: string;
    description: string;
    url?: string;
    cover_file?: string | null;
    created_at: string;
    updated_at: string;
}

export const portfolioService = {
    async getProjects(): Promise<PortfolioProject[]> {
        const response = await api.get('/portfolio/projects/');
        return response.data;
    },

    async getProject(id: number): Promise<PortfolioProject> {
        const response = await api.get(`/portfolio/projects/${id}/`);
        return response.data;
    },

    async createProject(project: Partial<PortfolioProject> | FormData): Promise<PortfolioProject> {
        const response = await api.post('/portfolio/projects/', project, {
            headers: project instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined
        });
        return response.data;
    },

    async updateProject(id: number, project: Partial<PortfolioProject> | FormData): Promise<PortfolioProject> {
        const response = await api.put(`/portfolio/projects/${id}/`, project, {
            headers: project instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined
        });
        return response.data;
    },

    async deleteProject(id: number): Promise<void> {
        await api.delete(`/portfolio/projects/${id}/`);
    }
};
