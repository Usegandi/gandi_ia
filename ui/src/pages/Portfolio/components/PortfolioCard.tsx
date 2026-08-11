import React from 'react';
import { Briefcase, Link as LinkIcon, Trash2, Edit2, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PortfolioProject } from '../../../services/portfolio.service';

interface Props {
    project: PortfolioProject;
    onEdit: (project: PortfolioProject) => void;
    onDelete: (id: number) => void;
}

export const PortfolioCard: React.FC<Props> = ({ project, onEdit, onDelete }) => {
    const navigate = useNavigate();
    
    // Support absolute paths returned from Docker internal network
    const getFullUrl = (path: string) => {
        if (!path) return '';
        // Extract just the relative /media/ path if present, to let browser handle the host correctly
        if (path.includes('/media/')) return path.substring(path.indexOf('/media/'));
        if (path.startsWith('http')) return path;
        const apiUrl = import.meta.env.VITE_API_URL || '';
        return apiUrl ? apiUrl.replace('/api', '') + path : path;
    };

    const fileUrl = getFullUrl(project.cover_file || '');
    const isImage = fileUrl.match(/\.(jpeg|jpg|gif|png|webp)$/i);
    const isPdf = fileUrl.match(/\.pdf$/i);

    return (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group">
            {/* Visualizer Area */}
            {project.cover_file && (
                <div 
                    onClick={() => navigate(`/portfolio/${project.id}`)}
                    className="relative w-full h-56 bg-slate-100 border-b border-slate-100 flex items-center justify-center overflow-hidden cursor-pointer"
                >
                    {isImage ? (
                        <img 
                            src={fileUrl} 
                            alt={project.title} 
                            className="w-full h-full object-cover absolute inset-0 transform group-hover:scale-105 transition-transform duration-500"
                        />
                    ) : isPdf ? (
                        <div className="flex flex-col items-center text-slate-500 bg-white p-6 rounded-2xl shadow-sm z-10 border border-slate-100">
                           <FileText className="w-12 h-12 mb-2 text-red-500" />
                           <span className="text-sm font-semibold">Documento PDF</span>
                           <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-500 mt-2 hover:text-indigo-700 font-medium">Ver Archivo</a>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-slate-400">
                           <Briefcase className="w-12 h-12 mb-2" />
                           <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-500 hover:underline">Descargar Adjunto</a>
                        </div>
                    )}
                </div>
            )}

            <div className="p-6 flex-1 flex flex-col relative bg-white">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        {!project.cover_file && (
                            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100/50">
                                <Briefcase className="w-6 h-6 text-indigo-600" />
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-1 ml-auto">
                        <button
                            onClick={() => onEdit(project)}
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                            title="Editar proyecto"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => onDelete(project.id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                            title="Eliminar proyecto"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                
                <h3 
                    onClick={() => navigate(`/portfolio/${project.id}`)}
                    className="text-xl font-bold text-slate-900 mb-2 leading-tight cursor-pointer hover:text-indigo-600 transition-colors"
                >
                    {project.title}
                </h3>
                <p className="text-slate-500 mb-6 line-clamp-3 flex-1 text-sm leading-relaxed">{project.description}</p>
                
                <div className="mt-auto pt-4 border-t border-slate-100">
                    <button
                        onClick={() => navigate(`/portfolio/${project.id}`)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors group/link cursor-pointer"
                    >
                        <LinkIcon className="w-4 h-4" />
                        Ver Detalles
                    </button>
                </div>
            </div>
        </div>
    );
};
