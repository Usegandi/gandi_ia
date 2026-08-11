import React, { useState, useEffect } from 'react';
import { ShieldAlert, Server, Cpu, Play, CheckCircle2, AlertCircle, Activity, Wifi, WifiOff, RefreshCw, Check, X } from 'lucide-react';
import AppPage from '../../components/layout/AppPage';
import api from '../../services/api';

/**
 * Premium Sentry Integration Verification Panel.
 */
const SentryTestPage: React.FC = () => {
    const [shouldCrash, setShouldCrash] = useState(false);
    const [djangoStatus, setDjangoStatus] = useState<{ loading: boolean; error: string | null; success: boolean }>({
        loading: false,
        error: null,
        success: false,
    });
    const [scraperStatus, setScraperStatus] = useState<{ loading: boolean; error: string | null; success: boolean }>({
        loading: false,
        error: null,
        success: false,
    });
    const [diagnostics, setDiagnostics] = useState<{
        loading: boolean;
        data: {
            sentry_configured: boolean;
            masked_dsn: string | null;
            environment: string | null;
            sdk_version: string | null;
            dns_resolved: boolean;
            connection_success: boolean;
            error: string | null;
        } | null;
        error: string | null;
    }>({
        loading: true,
        data: null,
        error: null,
    });

    const fetchDiagnostics = async () => {
        setDiagnostics(prev => ({ ...prev, loading: true, error: null }));
        try {
            const response = await api.get('/common/sentry-diagnostics/');
            setDiagnostics({
                loading: false,
                data: response.data,
                error: null,
            });
        } catch (err: any) {
            setDiagnostics({
                loading: false,
                data: null,
                error: err.response?.data?.detail || "No se pudo obtener el diagnóstico del backend.",
            });
        }
    };

    useEffect(() => {
        fetchDiagnostics();
    }, []);

    // Deliberately trigger React render error for testing Frontend Sentry
    if (shouldCrash) {
        throw new Error("Deliberate Frontend React Sentry Integration Test Error.");
    }

    const handleTestFrontend = () => {
        setShouldCrash(true);
    };

    const handleTestDjango = async () => {
        setDjangoStatus({ loading: true, error: null, success: false });
        try {
            // Trigger 500 in Django
            await api.post('/common/sentry-test/django/');
            // If it returns 200 somehow, set success (though it is designed to throw)
            setDjangoStatus({ loading: false, error: null, success: true });
        } catch (err: any) {
            // Sentry catches HTTP 500 exceptions. From a frontend standpoint, the call failing is expected.
            setDjangoStatus({
                loading: false,
                error: "La petición falló con código 500 (Comportamiento Esperado). Revisa tu panel de Sentry Backend.",
                success: true
            });
        }
    };

    const handleTestScraper = async () => {
        setScraperStatus({ loading: true, error: null, success: false });
        try {
            const response = await api.post('/common/sentry-test/scraper/');
            if (response.data?.status === 'forwarded') {
                setScraperStatus({
                    loading: false,
                    error: null,
                    success: true,
                });
            } else {
                setScraperStatus({
                    loading: false,
                    error: response.data?.error || "Error desconocido al contactar el Scraper.",
                    success: false,
                });
            }
        } catch (err: any) {
            setScraperStatus({
                loading: false,
                error: err.response?.data?.error || "Error de red al contactar al Scraper Gateway.",
                success: false,
            });
        }
    };

    return (
        <AppPage
            variant="gradient"
            tone="light"
            title="Panel de Control Sentry"
            subtitle="Verifica la salud e integración de las excepciones capturadas para los 3 proyectos en Sentry."
            className="text-white selection:bg-[#00C5D0]/30"
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Front Sentry */}
                        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-[35px] p-8 flex flex-col justify-between h-[380px] shadow-xl hover:border-slate-700/50 transition duration-300">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="bg-rose-500/10 p-3 rounded-full text-rose-400 border border-rose-500/20 shadow-[0_4px_20px_rgba(244,63,94,0.15)]">
                                        <ShieldAlert size={24} />
                                    </span>
                                    <h2 className="text-xl font-bold text-white">Frontend (Vite)</h2>
                                </div>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    Simula un error crítico de renderizado React. Gatillará nuestro componente premium customizado de Sentry Error Boundary.
                                </p>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <AlertCircle size={14} className="text-[#00C5D0]" />
                                    <span>Variables: VITE_SENTRY_DSN</span>
                                </div>
                                <button
                                    onClick={handleTestFrontend}
                                    className="w-full flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl transition cursor-pointer active:scale-95 shadow-lg shadow-rose-500/10"
                                >
                                    <Play size={16} /> Disparar Error Front
                                </button>
                            </div>
                        </div>

                        {/* Django Backend */}
                        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-[35px] p-8 flex flex-col justify-between h-[380px] shadow-xl hover:border-slate-700/50 transition duration-300">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="bg-violet-500/10 p-3 rounded-full text-violet-400 border border-violet-500/20 shadow-[0_4px_20px_rgba(139,92,246,0.15)]">
                                        <Server size={24} />
                                    </span>
                                    <h2 className="text-xl font-bold text-white">Django Core</h2>
                                </div>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    Llama a una API que dispara un ValueError interno en Django. Comprobará la captura automática en HTTP 500.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {djangoStatus.error && (
                                    <div className="text-xs text-amber-400 bg-amber-400/5 border border-amber-400/15 rounded-lg p-3 font-medium">
                                        {djangoStatus.error}
                                    </div>
                                )}
                                {djangoStatus.success && !djangoStatus.error && (
                                    <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-400/5 border border-emerald-400/15 rounded-lg p-3">
                                        <CheckCircle2 size={14} /> Petición enviada correctamente.
                                    </div>
                                )}
                                
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <AlertCircle size={14} className="text-[#00C5D0]" />
                                    <span>Variables: SENTRY_DSN (Core)</span>
                                </div>
                                <button
                                    onClick={handleTestDjango}
                                    disabled={djangoStatus.loading}
                                    className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-800 text-white font-bold py-3 rounded-xl transition cursor-pointer active:scale-95 shadow-lg shadow-violet-600/10"
                                >
                                    {djangoStatus.loading ? (
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-t-transparent border-white" />
                                    ) : (
                                        <Play size={16} />
                                    )}
                                    Disparar Error Django
                                </button>
                            </div>
                        </div>

                        {/* FastAPI Scraper */}
                        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-[35px] p-8 flex flex-col justify-between h-[380px] shadow-xl hover:border-slate-700/50 transition duration-300">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="bg-indigo-500/10 p-3 rounded-full text-indigo-400 border border-indigo-500/20 shadow-[0_4px_20px_rgba(99,102,241,0.15)]">
                                        <Cpu size={24} />
                                    </span>
                                    <h2 className="text-xl font-bold text-white">FastAPI Scraper</h2>
                                </div>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    Dispara un error a través de nuestro Gateway seguro. Provocará que la Lambda del Scraper lance y capture un error.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {scraperStatus.error && (
                                    <div className="text-xs text-rose-400 bg-rose-400/5 border border-rose-400/15 rounded-lg p-3 font-medium">
                                        {scraperStatus.error}
                                    </div>
                                )}
                                {scraperStatus.success && (
                                    <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-400/5 border border-emerald-400/15 rounded-lg p-3">
                                        <CheckCircle2 size={14} /> Scraper alertado con éxito. Revisa Sentry.
                                    </div>
                                )}
                                
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <AlertCircle size={14} className="text-[#00C5D0]" />
                                    <span>Variables: SENTRY_DSN (Scraper)</span>
                                </div>
                                <button
                                    onClick={handleTestScraper}
                                    disabled={scraperStatus.loading}
                                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 text-white font-bold py-3 rounded-xl transition cursor-pointer active:scale-95 shadow-lg shadow-indigo-600/10"
                                >
                                    {scraperStatus.loading ? (
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-t-transparent border-white" />
                                    ) : (
                                        <Play size={16} />
                                    )}
                                    Disparar Error Scraper
                                </button>
                            </div>
                        </div>
            </div>

                    {/* Diagnostics Panel */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-[35px] p-8 shadow-xl hover:border-slate-800 transition duration-300">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
                            <div className="space-y-1">
                                <div className="flex items-center gap-3">
                                    <span className="bg-[#00C5D0]/10 p-2 rounded-lg text-[#00C5D0] border border-[#00C5D0]/20">
                                        <Activity size={20} />
                                    </span>
                                    <h2 className="text-2xl font-bold text-white">Consola de Diagnósticos</h2>
                                </div>
                                <p className="text-slate-400 text-sm">
                                    Inspección de conectividad del backend en tiempo real.
                                </p>
                            </div>
                            <button
                                onClick={fetchDiagnostics}
                                disabled={diagnostics.loading}
                                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 border border-slate-700/50 hover:border-slate-600 text-slate-300 font-bold px-4 py-2.5 rounded-xl transition cursor-pointer active:scale-95 text-sm"
                            >
                                <RefreshCw size={14} className={diagnostics.loading ? "animate-spin" : ""} />
                                Refrescar Diagnóstico
                            </button>
                        </div>

                        {diagnostics.loading ? (
                            <div className="flex flex-col items-center justify-center py-12 gap-3">
                                <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent border-[#00C5D0]" />
                                <span className="text-slate-400 text-sm font-medium">Analizando variables y redes...</span>
                            </div>
                        ) : diagnostics.error ? (
                            <div className="bg-rose-500/5 border border-rose-500/15 rounded-2xl p-6 text-center">
                                <AlertCircle className="mx-auto text-rose-400 mb-3" size={32} />
                                <h3 className="text-white font-bold mb-1">Error al cargar diagnósticos</h3>
                                <p className="text-rose-300 text-sm leading-relaxed max-w-md mx-auto">
                                    {diagnostics.error}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                
                                {/* Frontend Sentry */}
                                <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Front Sentry (Vite)</h3>
                                        {import.meta.env.VITE_SENTRY_DSN ? (
                                            <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 rounded-full font-bold">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Activo
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800 border border-slate-700/50 px-2.5 py-1 rounded-full font-bold">
                                                Inactivo
                                            </span>
                                        )}
                                    </div>
                                    <div className="space-y-2.5 text-xs">
                                        <div className="flex justify-between border-b border-slate-800 pb-2">
                                            <span className="text-slate-400">DSN compilado:</span>
                                            <span className="text-slate-200 font-mono select-all truncate max-w-[150px]" title={import.meta.env.VITE_SENTRY_DSN || "No definido"}>
                                                {import.meta.env.VITE_SENTRY_DSN ? `${import.meta.env.VITE_SENTRY_DSN.substring(0, 15)}...` : "No definido"}
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-800 pb-2">
                                            <span className="text-slate-400">Environment:</span>
                                            <span className="text-slate-200 font-mono">{import.meta.env.VITE_SENTRY_ENVIRONMENT || "No definido"}</span>
                                        </div>
                                        <div className="text-[11px] text-slate-500 leading-normal">
                                            * Nota: Si cambiaste el DSN en tu .env, debes recompilar el frontend (`npm run build`) para que surta efecto.
                                        </div>
                                    </div>
                                </div>

                                {/* Backend Sentry */}
                                <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Core Backend (Django)</h3>
                                        {diagnostics.data?.sentry_configured ? (
                                            <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 rounded-full font-bold">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Activo
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-400/10 border border-rose-500/20 px-2.5 py-1 rounded-full font-bold">
                                                Inactivo
                                            </span>
                                        )}
                                    </div>
                                    <div className="space-y-2.5 text-xs">
                                        <div className="flex justify-between border-b border-slate-800 pb-2">
                                            <span className="text-slate-400">DSN en servidor:</span>
                                            <span className="text-slate-200 font-mono select-all truncate max-w-[150px]" title={diagnostics.data?.masked_dsn || "No definido"}>
                                                {diagnostics.data?.masked_dsn ? `${diagnostics.data.masked_dsn.substring(0, 15)}...` : "No definido"}
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-b border-slate-800 pb-2">
                                            <span className="text-slate-400">Environment:</span>
                                            <span className="text-slate-200 font-mono">{diagnostics.data?.environment || "No definido"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">SDK Version:</span>
                                            <span className="text-slate-200 font-mono">{diagnostics.data?.sdk_version || "Desconocido"}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Network Health */}
                                <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Conectividad de Red</h3>
                                        {diagnostics.data?.connection_success ? (
                                            <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 rounded-full font-bold">
                                                <Wifi size={12} /> OK
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-400/10 border border-rose-500/20 px-2.5 py-1 rounded-full font-bold">
                                                <WifiOff size={12} /> Bloqueado
                                            </span>
                                        )}
                                    </div>
                                    <div className="space-y-2.5 text-xs">
                                        <div className="flex justify-between border-b border-slate-800 pb-2">
                                            <span className="text-slate-400">Resolución DNS Sentry:</span>
                                            {diagnostics.data?.dns_resolved ? (
                                                <span className="text-emerald-400 font-bold flex items-center gap-1"><Check size={12} /> Resuelto</span>
                                            ) : (
                                                <span className="text-rose-400 font-bold flex items-center gap-1"><X size={12} /> Fallido</span>
                                            )}
                                        </div>
                                        <div className="flex justify-between border-b border-slate-800 pb-2">
                                            <span className="text-slate-400">TCP Puerto 443 Outbound:</span>
                                            {diagnostics.data?.connection_success ? (
                                                <span className="text-emerald-400 font-bold flex items-center gap-1"><Check size={12} /> Conectado</span>
                                            ) : (
                                                <span className="text-rose-400 font-bold flex items-center gap-1"><X size={12} /> Bloqueado</span>
                                            )}
                                        </div>
                                        {diagnostics.data?.error && (
                                            <div className="text-[11px] text-amber-400 bg-amber-400/5 border border-amber-400/15 rounded-lg p-2 leading-relaxed">
                                                {diagnostics.data.error}
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>
                        )}
                    </div>
        </AppPage>
    );
};

export default SentryTestPage;
