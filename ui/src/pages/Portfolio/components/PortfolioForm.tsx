import React, { useState, useRef, useEffect } from 'react';
import { X, Loader2, UploadCloud, FileText } from 'lucide-react';
import { PortfolioProject } from '../../../services/portfolio.service';

interface Props {
    initialData?: PortfolioProject | null;
    onSubmit: (formData: FormData) => Promise<void>;
    onCancel: () => void;
}

export const PortfolioForm: React.FC<Props> = ({ initialData, onSubmit, onCancel }) => {
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [url, setUrl] = useState(initialData?.url || '');
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(initialData?.cover_file || null);
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if (selected) {
            setFile(selected);
            // Create a local object URL for instant gorgeous preview
            const objectUrl = URL.createObjectURL(selected);
            setPreviewUrl(objectUrl);
        } else {
            setFile(null);
            setPreviewUrl(initialData?.cover_file || null);
        }
    };

    // Cleanup object URL to avoid memory leaks
    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            if (url) formData.append('url', url);
            if (file) formData.append('cover_file', file);
            
            await onSubmit(formData);
        } finally {
            setIsSubmitting(false);
        }
    };

    const isImage = previewUrl?.match(/\.(jpeg|jpg|gif|png|webp)$/i) || (file && file.type.startsWith('image/'));
    const isPdf = previewUrl?.match(/\.pdf$/i) || (file && file.type === 'application/pdf');

    return (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xl shadow-slate-200/50">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-900">
                    {initialData ? 'Editar Proyecto' : 'Nuevo Proyecto'}
                </h3>
                <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-600 transition-colors">
                    <X className="w-6 h-6" />
                </button>
            </div>
            
            <div className="space-y-4 mb-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Título</label>
                    <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                        placeholder="Ej. Diseño UI Aplicación Finanzas"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                    <textarea
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all h-28 resize-none placeholder:text-slate-400"
                        placeholder="Cuéntanos brevemente sobre este proyecto..."
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">URL (Opcional)</label>
                    <input
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                        placeholder="https://tu-proyecto.com"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Previsualización o Portada</label>
                    <div 
                        className="relative w-full h-48 border-2 border-dashed border-slate-200 rounded-xl overflow-hidden flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {previewUrl ? (
                            <>
                                {isImage ? (
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                ) : isPdf ? (
                                    <div className="flex flex-col items-center text-indigo-500">
                                        <FileText className="w-12 h-12 mb-2" />
                                        <span className="text-sm font-bold">Documento PDF</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center text-slate-500">Archivo Adjunto</div>
                                )}
                                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <span className="text-white font-medium drop-shadow-md">Cambiar Archivo</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <UploadCloud className="w-8 h-8 text-slate-400 mb-2 group-hover:text-indigo-500 transition-colors" />
                                <span className="text-sm font-medium text-slate-600">Subir PDF o Imagen (Opcional)</span>
                                <span className="text-xs text-slate-400 mt-1">Recomendado: 1200x800px</span>
                            </>
                        )}
                        <input 
                            type="file" 
                            className="hidden" 
                            ref={fileInputRef}
                            accept="image/*,application/pdf"
                            onChange={handleFileChange}
                        />
                    </div>
                </div>
            </div>

            <div className="flex gap-3 mt-8">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 px-6 py-3 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting || !title || !description}
                    className="flex-1 px-6 py-3 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-md shadow-indigo-200 hover:shadow-lg disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
                >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (initialData ? 'Guardar Cambios' : 'Crear Proyecto')}
                </button>
            </div>
        </form>
    );
};
