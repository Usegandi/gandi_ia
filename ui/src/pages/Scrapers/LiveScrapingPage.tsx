import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppPage from '../../components/layout/AppPage';
import ResizableSplitPanels from '../../components/common/ResizableSplitPanels';
import { useScrapingJob } from '../../hooks/useScrapingJob';
import { useScrapingJobExternalCalls } from '../../hooks/useScrapingJobExternalCalls';
import { useAuth } from '../../contexts/AuthContext';
import StaffScrapingJobView from './StaffScrapingJobView';
import { Terminal, Database, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

function useTerminalAutoScroll(
    containerRef: React.RefObject<HTMLDivElement | null>,
    itemCount: number,
    enabled: boolean
) {
    const prevCountRef = useRef(0);

    useEffect(() => {
        if (!enabled || itemCount <= prevCountRef.current) {
            prevCountRef.current = itemCount;
            return;
        }
        prevCountRef.current = itemCount;
        const container = containerRef.current;
        if (container) container.scrollTop = container.scrollHeight;
    }, [containerRef, itemCount, enabled]);
}

const LiveScrapingPage: React.FC = () => {
    const { jobId } = useParams<{ jobId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isStaff = Boolean(user?.is_staff);
    const { job, logs, results, page, setPage, totalPages, totalItems } = useScrapingJob(jobId || '');
    const { calls: externalCalls, loading: externalCallsLoading } = useScrapingJobExternalCalls(
        jobId || '',
        isStaff,
        job?.status ?? null
    );

    const terminalRef = useRef<HTMLDivElement>(null);
    const isRunning = job?.status === 'RUNNING' || job?.status === 'PENDING';
    useTerminalAutoScroll(terminalRef, logs.length, Boolean(isRunning));

    if (!job) {
        return <AppPage loading />;
    }

    const statusBadge = isRunning ? (
        <span className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold border border-blue-200">
            <Loader2 className="w-4 h-4 animate-spin" />
            Ejecutando
        </span>
    ) : job.status === 'COMPLETED' ? (
        <span className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-600 rounded-lg text-sm font-bold border border-green-200">
            <CheckCircle2 className="w-4 h-4" />
            Completado
        </span>
    ) : job.status === 'FAILED' ? (
        <span className="flex items-center gap-2 px-3 py-1 bg-red-50 text-red-600 rounded-lg text-sm font-bold border border-red-200">
            <AlertCircle className="w-4 h-4" />
            Error
        </span>
    ) : null;

    return (
        <AppPage
            onBack={() => navigate('/scrapers/executions')}
            backLabel="Volver a ejecuciones"
            title={
                <span className="flex items-center gap-3 flex-wrap">
                    {isStaff ? 'Debug de ejecución' : 'Extracción en Tiempo Real'}
                    {statusBadge}
                </span>
            }
            subtitle={<span className="font-mono text-xs">Job ID: {job.id}</span>}
            maxWidth={isStaff ? 'xl' : 'lg'}
        >
            {isStaff ? (
                <StaffScrapingJobView
                    job={job}
                    logs={logs}
                    results={results}
                    externalCalls={externalCalls}
                    externalCallsLoading={externalCallsLoading}
                    page={page}
                    setPage={setPage}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    isRunning={isRunning}
                    statusBadge={statusBadge}
                />
            ) : (
                <ResizableSplitPanels
                    storageKey="gandi-scraping-job-split"
                    desktopMinWidth={1024}
                    left={
                        <div className="h-full flex flex-col bg-slate-900 rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
                            <div className="shrink-0 p-4 border-b border-slate-800 bg-slate-900/50 flex items-center gap-3">
                                <Terminal className="w-5 h-5 text-emerald-400" />
                                <h3 className="text-emerald-400 font-mono font-bold text-sm">Terminal de Eventos</h3>
                                {isRunning && <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-auto" />}
                            </div>
                            <div ref={terminalRef} className="flex-1 min-h-0 overflow-y-auto p-4 font-mono text-xs space-y-2">
                                {logs.length === 0 ? (
                                    <p className="text-slate-600 italic">Esperando eventos...</p>
                                ) : (
                                    logs.map(log => (
                                        <div key={log.id} className="flex gap-3 items-start opacity-90 hover:opacity-100 transition-opacity">
                                            <span className="text-slate-500 shrink-0">
                                                {new Date(log.created_at).toLocaleTimeString()}
                                            </span>
                                            <span className={`font-bold ${log.level === 'ERROR' ? 'text-red-400' :
                                                    log.level === 'WARNING' ? 'text-yellow-400' :
                                                        'text-emerald-300'
                                                }`}>
                                                [{log.level}]
                                            </span>
                                            <span className="text-slate-300 break-words">{log.message}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    }
                    right={
                        <div className="flex flex-col bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="shrink-0 p-6 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                                        <Database className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-slate-900">Resultados Obtenidos</h3>
                                        <p className="text-sm font-bold text-slate-500">{totalItems} registros encontrados</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 border-b border-slate-100">
                                        <tr>
                                            <th className="px-6 py-4 font-bold text-slate-500">Nombre</th>
                                            <th className="px-6 py-4 font-bold text-slate-500">Dirección</th>
                                            <th className="px-6 py-4 font-bold text-slate-500">Teléfono</th>
                                            <th className="px-6 py-4 font-bold text-slate-500">Calificación</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {results.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="text-center py-12 text-slate-400 font-bold">
                                                    Aún no se han extraído resultados.
                                                </td>
                                            </tr>
                                        ) : (
                                            results.map(res => (
                                                <tr key={res.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4 font-bold text-slate-900">{res.name}</td>
                                                    <td className="px-6 py-4 text-slate-600">{res.address || '-'}</td>
                                                    <td className="px-6 py-4 text-slate-600">{res.phone || '-'}</td>
                                                    <td className="px-6 py-4">
                                                        {res.rating ? (
                                                            <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                                                                ★ {res.rating.toFixed(1)} <span className="text-xs text-slate-400 font-normal">({res.reviews_count})</span>
                                                            </span>
                                                        ) : '-'}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {totalPages > 1 && (
                                <div className="shrink-0 p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                                    <span className="text-sm text-slate-500 font-bold">
                                        Página {page} de {totalPages}
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            disabled={page === 1}
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 disabled:opacity-50 hover:bg-slate-50"
                                        >
                                            Anterior
                                        </button>
                                        <button
                                            disabled={page === totalPages}
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 disabled:opacity-50 hover:bg-slate-50"
                                        >
                                            Siguiente
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    }
                />
            )}
        </AppPage>
    );
};

export default LiveScrapingPage;
