import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { usePortfolio } from '../../hooks/usePortfolio';
import { PortfolioList } from './components/PortfolioList';
import { PortfolioForm } from './components/PortfolioForm';
import { PortfolioProject } from '../../services/portfolio.service';
import AppPage from '../../components/layout/AppPage';

export const PortfolioPage: React.FC = () => {
    const { projects, loading, error, createProject, updateProject, deleteProject } = usePortfolio();
    
    const [isAdding, setIsAdding] = useState(false);
    const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);

    const handleCreateOrUpdate = async (formData: FormData) => {
        if (editingProject) {
            await updateProject(editingProject.id, formData);
            setEditingProject(null);
        } else {
            await createProject(formData);
            setIsAdding(false);
        }
    };

    const handleCancel = () => {
        setIsAdding(false);
        setEditingProject(null);
    };

    if (loading && projects.length === 0) {
        return <AppPage loading />;
    }

    return (
        <AppPage
            title="Mi Portfolio"
            subtitle="Gestiona y destaca tus mejores proyectos y experiencias."
            actions={
                !(isAdding || editingProject) ? (
                    <button
                        onClick={() => setIsAdding(true)}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold transition-all shadow-md shadow-indigo-200 hover:shadow-lg hover:-translate-y-0.5"
                    >
                        <Plus className="w-5 h-5" />
                        <span className="hidden sm:inline">Nuevo Proyecto</span>
                    </button>
                ) : undefined
            }
        >
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-8 font-medium shadow-sm">
                        {error}
                    </div>
                )}

                {(isAdding || editingProject) ? (
                    <div className="max-w-3xl mx-auto mt-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
                        <PortfolioForm
                            initialData={editingProject}
                            onSubmit={handleCreateOrUpdate}
                            onCancel={handleCancel}
                        />
                    </div>
                ) : (
                    <PortfolioList
                        projects={projects}
                        onEdit={setEditingProject}
                        onDelete={deleteProject}
                    />
                )}
        </AppPage>
    );
};
