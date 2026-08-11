import React from 'react';
import * as Sentry from '@sentry/react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

interface ErrorFallbackProps {
    error: Error;
    componentStack: string | null;
    resetError: () => void;
}

/**
 * Premium dark glassmorphic error fallback UI component.
 */
const PremiumErrorFallback: React.FC<ErrorFallbackProps> = ({ error, resetError }) => {
    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 selection:bg-rose-500/30">
            <div className="relative max-w-lg w-full bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-8 shadow-2xl overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-rose-500 via-violet-600 to-indigo-500" />
                
                <div className="flex flex-col items-center text-center space-y-6">
                    <div className="p-4 bg-rose-500/10 rounded-full border border-rose-500/20 text-rose-400 animate-pulse">
                        <AlertTriangle size={48} />
                    </div>
                    
                    <div className="space-y-2">
                        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                            Algo salió mal
                        </h1>
                        <p className="text-sm text-slate-400 max-w-sm">
                            El sistema ha capturado un error inesperado y nuestro equipo ha sido notificado automáticamente.
                        </p>
                    </div>

                    <div className="w-full bg-slate-950/80 border border-slate-800/50 rounded-lg p-4 font-mono text-left text-xs max-h-36 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800">
                        <span className="text-rose-400">Error:</span> {error.message}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
                        <button
                            onClick={resetError}
                            className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-slate-100 text-slate-950 font-semibold rounded-xl transition duration-200 shadow-lg shadow-white/5 active:scale-95"
                        >
                            <RefreshCw size={16} /> Reintentar
                        </button>
                        <button
                            onClick={() => window.location.href = '/'}
                            className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition duration-200 border border-slate-700/50 active:scale-95"
                        >
                            <Home size={16} /> Inicio
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * SOLID single-responsibility Sentry error boundary wrapper.
 */
export const SentryErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <Sentry.ErrorBoundary
            fallback={({ error, componentStack, resetError }: ErrorFallbackProps) => (
                <PremiumErrorFallback error={error} componentStack={componentStack} resetError={resetError} />
            )}
        >
            {children}
        </Sentry.ErrorBoundary>
    );
};
