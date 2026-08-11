import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ExternalLink, Briefcase, FileText } from 'lucide-react';
import AppPage from '../../components/layout/AppPage';
import { portfolioService, PortfolioProject } from '../../services/portfolio.service';

export const PortfolioDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [project, setProject] = useState<PortfolioProject | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                if (!id) return;
                const data = await portfolioService.getProject(Number(id));
                setProject(data);
            } catch (err: any) {
                setError(err.message || 'Error al cargar el proyecto');
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    const getFullUrl = (path: string) => {
        if (!path) return '';
        if (path.includes('/media/')) return path.substring(path.indexOf('/media/'));
        if (path.startsWith('http')) return path;
        const apiUrl = import.meta.env.VITE_API_URL || '';
        return apiUrl ? apiUrl.replace('/api', '') + path : path;
    };

    if (loading) {
        return <AppPage loading />;
    }

    if (error || !project) {
        return (
            <AppPage maxWidth="md" backTo="/portfolio" backLabel="Volver a mi portfolio">
                <div className="bg-red-50 text-red-700 p-6 rounded-2xl shadow-sm">
                    <h2 className="text-xl font-bold mb-2">Proyecto no encontrado</h2>
                    <p>{error || 'No pudimos localizar este proyecto.'}</p>
                </div>
            </AppPage>
        );
    }

    const fileUrl = getFullUrl(project.cover_file || '');
    const isImage = fileUrl.match(/\.(jpeg|jpg|gif|png|webp)$/i);
    const isPdf = fileUrl.match(/\.pdf$/i);

    return (
        <AppPage maxWidth="md" animated backTo="/portfolio" backLabel="Volver a mi portfolio" showHeader>
            <div className="bg-white rounded-3xl overflow-hidden shadow-lg border border-slate-100 flex flex-col">
                    {/* Hero Image / Cover */}
                    {fileUrl ? (
                        <div className="w-full h-72 md:h-96 bg-slate-100 relative overflow-hidden group">
                            {isImage ? (
                                <>
                                    <div 
                                        className="absolute inset-0 bg-cover bg-center opacity-30 blur-xl scale-110"
                                        style={{ backgroundImage: `url(${fileUrl})` }}
                                    ></div>
                                    <img 
                                        src={fileUrl} 
                                        alt={project.title} 
                                        className="w-full h-full object-contain relative z-10 p-4"
                                    />
                                </>
                            ) : isPdf ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white">
                                    <FileText className="w-20 h-20 text-red-500 mb-4" />
                                    <h3 className="text-2xl font-bold text-slate-800">Prueba Documental (PDF)</h3>
                                    <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="mt-4 bg-indigo-50 text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-100 transition-colors">
                                        Descargar / Abrir PDF
                                    </a>
                                </div>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-slate-400">
                                    <Briefcase className="w-20 h-20 mb-4" />
                                    <p>Archivo Adjunto Genérico</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="w-full h-40 bg-gradient-to-tr from-indigo-100 to-purple-50 flex items-center justify-center">
                            <Briefcase className="w-16 h-16 text-indigo-300" />
                        </div>
                    )}

                    <div className="p-8 md:p-12">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8 border-b border-slate-100 pb-8">
                            <div>
                                <h1 className="text-4xl font-extrabold text-slate-900 leading-tight mb-2">{project.title}</h1>
                                <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest">
                                    Agregado el {new Date(project.created_at).toLocaleDateString()}
                                </p>
                            </div>
                            
                            {project.url && (
                                <a
                                    href={project.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-bold shadow-xl shadow-indigo-600/20 hover:shadow-2xl hover:shadow-indigo-600/30 transition-all shrink-0 hover:-translate-y-1"
                                >
                                    Visitar URL Externa
                                    <ExternalLink className="w-5 h-5" />
                                </a>
                            )}
                        </div>

                        <div className="prose prose-lg prose-indigo max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {project.description}
                        </div>
                    </div>
                </div>
        </AppPage>
    );
};
