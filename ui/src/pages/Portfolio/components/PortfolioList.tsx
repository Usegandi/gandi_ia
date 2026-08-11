import React from 'react';
import { PortfolioCard } from './PortfolioCard';
import { PortfolioProject } from '../../../services/portfolio.service';

interface Props {
    projects: PortfolioProject[];
    onEdit: (project: PortfolioProject) => void;
    onDelete: (id: number) => void;
}

export const PortfolioList: React.FC<Props> = ({ projects, onEdit, onDelete }) => {
    const projectList = Array.isArray(projects) ? projects : [];

    if (projectList.length === 0) {
        return (
            <div className="text-center py-20 bg-slate-50 border border-slate-200 border-dashed rounded-3xl mt-8">
                <p className="text-slate-500 font-medium text-lg">Aún no hay proyectos en tu portfolio.</p>
                <p className="text-slate-400 mt-2">Haz clic en "Nuevo Proyecto" para agregar el primero.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
            {projectList.map(project => (
                <PortfolioCard
                    key={project.id}
                    project={project}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
};
