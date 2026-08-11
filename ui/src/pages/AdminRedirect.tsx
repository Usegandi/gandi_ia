import React, { useEffect } from 'react';

const AdminRedirect: React.FC = () => {
    useEffect(() => {
        const targetPath = '/panel-control/';
        if (window.location.pathname !== targetPath) {
            console.log("Escaping to canonical admin path...");
            window.location.href = targetPath;
        }
    }, []);

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary mx-auto mb-4"></div>
                <p className="text-slate-600 font-medium">Accediendo al panel de administración...</p>
            </div>
        </div>
    );
};

export default AdminRedirect;
