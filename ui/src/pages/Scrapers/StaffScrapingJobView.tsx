import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, MessageCircle, Search, Shield } from 'lucide-react';
import api from '../../services/api';
import ResizableSplitPanels from '../../components/common/ResizableSplitPanels';
import { ChatMessageContent } from '../../components/scrapers/ChatMessageContent';
import { useScrapingJobChatPreview } from '../../hooks/useScrapingJobChatPreview';
import type { ExternalServiceCall } from '../../hooks/useScrapingJobExternalCalls';
import type { ScrapingLog } from '../../hooks/useScrapingJob';
import type { ScrapingResult } from '../../hooks/useScrapingJob';
import type { ScrapingJob, ScrapingJobSearchConfig } from '../../hooks/useScrapingJob';

const PROVIDER_LABELS: Record<string, string> = {
    GEMINI: 'Gemini',
    SCRAPINGBEE: 'ScrapingBee',
};

const OPERATION_LABELS: Record<string, string> = {
    CHAT: 'Chat',
    ENRICH_LEAD: 'Enriquecimiento de lead',
    OPTIMIZE_QUERY: 'Optimización de query',
    GOOGLE_SEARCH: 'Google Search',
};

const formatJson = (value: unknown) => JSON.stringify(value ?? {}, null, 2);

const resolveScrapingBeeCredits = (
    call: ExternalServiceCall
): { amount: number | null; estimated: boolean } => {
    if (call.provider !== 'SCRAPINGBEE') return { amount: null, estimated: false };
    const body = call.response_body ?? {};
    const meta = body.provider_meta as {
        credits_cost?: number | string;
        credits_cost_estimated?: number | string;
        headers?: Record<string, string>;
    } | undefined;
    if (meta?.credits_cost != null && meta.credits_cost !== '') {
        const parsed = Number(meta.credits_cost);
        return Number.isFinite(parsed) ? { amount: parsed, estimated: false } : { amount: null, estimated: false };
    }
    const costHeader = meta?.headers?.['Spb-cost'] ?? meta?.headers?.['spb-cost'];
    if (costHeader != null && costHeader !== '') {
        const parsed = Number(costHeader);
        return Number.isFinite(parsed) ? { amount: parsed, estimated: false } : { amount: null, estimated: false };
    }
    if (meta?.credits_cost_estimated != null && meta.credits_cost_estimated !== '') {
        const parsed = Number(meta.credits_cost_estimated);
        return Number.isFinite(parsed) ? { amount: parsed, estimated: true } : { amount: null, estimated: false };
    }
    if (call.operation === 'GOOGLE_SEARCH') {
        return { amount: 10, estimated: true };
    }
    return { amount: null, estimated: false };
};

const sumScrapingBeeCredits = (calls: ExternalServiceCall[]) => {
    let total = 0;
    let estimated = false;
    for (const call of calls) {
        const credits = resolveScrapingBeeCredits(call);
        if (credits.amount != null) {
            total += credits.amount;
            estimated = estimated || credits.estimated;
        }
    }
    return { total, estimated };
};

const summarizeExternalCalls = (calls: ExternalServiceCall[]) => {
    const scrapingBeeCalls = calls.filter((call) => call.provider === 'SCRAPINGBEE');
    const geminiCalls = calls.filter((call) => call.provider === 'GEMINI');
    const successCount = calls.filter((call) => call.status === 'SUCCESS').length;
    const errorCount = calls.filter((call) => call.status === 'ERROR').length;
    const scrapingBeeCredits = sumScrapingBeeCredits(calls);

    return {
        scrapingBeeCount: scrapingBeeCalls.length,
        geminiCount: geminiCalls.length,
        successCount,
        errorCount,
        scrapingBeeCredits,
    };
};

type TraceOperation = 'OPTIMIZE_QUERY' | 'GOOGLE_SEARCH' | 'ENRICH_LEAD';

const TRACE_OPERATION_SET = new Set<TraceOperation>([
    'OPTIMIZE_QUERY',
    'GOOGLE_SEARCH',
    'ENRICH_LEAD',
]);

const TRACE_SECTIONS: { title: string; operations: TraceOperation[] }[] = [
    {
        title: 'Optimización de queries',
        operations: ['OPTIMIZE_QUERY'],
    },
    {
        title: 'Búsqueda de información',
        operations: ['GOOGLE_SEARCH'],
    },
    {
        title: 'Enriquecimiento y scoring de resultados',
        operations: ['ENRICH_LEAD'],
    },
];

const groupExternalCalls = (calls: ExternalServiceCall[]) => {
    const sections = TRACE_SECTIONS.map((section) => ({
        ...section,
        calls: calls.filter((call) =>
            section.operations.includes(call.operation as TraceOperation)
        ),
    }));
    const otherCalls = calls.filter(
        (call) => !TRACE_OPERATION_SET.has(call.operation as TraceOperation)
    );
    return otherCalls.length > 0
        ? [...sections, { title: 'Otras trazas', operations: [] as TraceOperation[], calls: otherCalls }]
        : sections;
};

const buildGoogleSearchUrl = (query: string) =>
    `https://www.google.com/search?q=${encodeURIComponent(query)}`;

const resolveExecutedQueries = (job: ScrapingJob) => {
    const fromList = (job.optimized_queries ?? []).map((query) => query.trim()).filter(Boolean);
    if (fromList.length > 0) return fromList;
    const single = (job.optimized_query || job.search_config?.keywords || job.keywords || '').trim();
    return single ? [single] : [];
};

const CONFIG_FIELD_LABELS: { key: keyof ScrapingJobSearchConfig; label: string }[] = [
    { key: 'name', label: 'Nombre de búsqueda' },
    { key: 'profile_title', label: 'Perfil' },
    { key: 'role', label: 'Rol' },
    { key: 'keywords', label: 'Palabras clave' },
    { key: 'location', label: 'Ubicación' },
    { key: 'industries', label: 'Industrias / sectores' },
    { key: 'company_area', label: 'Área de empresa' },
    { key: 'language', label: 'Idioma' },
    { key: 'search_type_label', label: 'Tipo de búsqueda' },
    { key: 'match_level', label: 'Nivel de match (percentil)' },
    { key: 'min_match_score', label: 'Score mínimo absoluto' },
    { key: 'limit', label: 'Límite de resultados' },
];

const formatConfigValue = (key: keyof ScrapingJobSearchConfig, value: unknown) => {
    if (value == null || value === '') return '—';
    if (key === 'match_level' || key === 'min_match_score') return String(value);
    return String(value);
};

const resolveResultUrl = (res: ScrapingResult) => (res.source_url || res.website || '').trim();

const OpenInNewTabButton: React.FC<{ url: string; label?: string }> = ({ url, label = 'Abrir en nueva pestaña' }) => (
    <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        title={url}
        aria-label={label}
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors shrink-0"
    >
        <ExternalLink className="w-3.5 h-3.5" />
    </a>
);

const ConfigField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">{label}</p>
        <p className="text-sm font-semibold text-slate-900 break-words">{value}</p>
    </div>
);

const JsonBlock: React.FC<{ label: string; value: unknown }> = ({ label, value }) => (
    <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700">{label}</p>
        <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-[11px] leading-relaxed text-emerald-100 border border-slate-800 max-h-96">
            {formatJson(value)}
        </pre>
    </div>
);

const ExternalCallCard: React.FC<{ call: ExternalServiceCall }> = ({ call }) => {
    const [open, setOpen] = useState(false);
    const scrapingBeeCredits = resolveScrapingBeeCredits(call);
    const responseBody = call.response_body ?? {};
    const responseData = (responseBody as { data?: Record<string, unknown> }).data ?? responseBody;
    const providerMeta = (responseBody as { provider_meta?: Record<string, unknown> }).provider_meta;
    const serpMeta = (responseData as { meta_data?: Record<string, unknown> }).meta_data;
    const statusClass =
        call.status === 'SUCCESS'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-red-50 text-red-700 border-red-200';

    return (
        <div className="rounded-2xl border border-amber-200 bg-white shadow-sm overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-amber-50/60 transition-colors"
            >
                {open ? (
                    <ChevronDown className="w-4 h-4 text-amber-700 shrink-0" />
                ) : (
                    <ChevronRight className="w-4 h-4 text-amber-700 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-black text-slate-900 text-sm">
                            {PROVIDER_LABELS[call.provider] || call.provider}
                        </span>
                        <span className="text-xs font-bold text-slate-500">
                            {OPERATION_LABELS[call.operation] || call.operation}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusClass}`}>
                            {call.status}
                        </span>
                        {call.verbose_trace && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300 bg-amber-100 text-amber-800">
                                verbose
                            </span>
                        )}
                        {scrapingBeeCredits.amount != null && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-violet-200 bg-violet-50 text-violet-800">
                                {scrapingBeeCredits.amount} crédito{scrapingBeeCredits.amount === 1 ? '' : 's'} SB
                                {scrapingBeeCredits.estimated ? ' (est.)' : ''}
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-mono">
                        {new Date(call.created_at).toLocaleString('es-AR')}
                        {call.duration_ms != null && ` · ${call.duration_ms} ms`}
                        {call.http_status != null && ` · HTTP ${call.http_status}`}
                    </p>
                </div>
            </button>

            {open && (
                <div className="px-5 pb-5 space-y-4 border-t border-amber-100 bg-amber-50/30">
                    {call.error_message && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
                            {call.error_message}
                        </div>
                    )}
                    {call.provider === 'SCRAPINGBEE' && (
                        <p className="text-xs text-amber-900/80">
                            Google Store API devuelve JSON estructurado (SERP), no HTML crudo. Con{' '}
                            <code className="font-mono">debug_trace</code> activo se guardan todos los headers de respuesta.
                        </p>
                    )}
                    {serpMeta && <JsonBlock label="SERP meta_data" value={serpMeta} />}
                    {providerMeta && <JsonBlock label="Provider meta" value={providerMeta} />}
                    <JsonBlock label="Request" value={call.request_body} />
                    <JsonBlock label="Response" value={responseData} />
                </div>
            )}
        </div>
    );
};

const ExternalCallTraceSection: React.FC<{
    title: string;
    calls: ExternalServiceCall[];
}> = ({ title, calls }) => {
    const successCount = calls.filter((call) => call.status === 'SUCCESS').length;
    const errorCount = calls.filter((call) => call.status === 'ERROR').length;

    return (
        <div className="space-y-3">
            <div>
                <h4 className="text-base font-black text-slate-900">{title}</h4>
                <p className="text-xs text-slate-500 mt-1">
                    {calls.length} llamada{calls.length === 1 ? '' : 's'}
                    {calls.length > 0 && ` · ${successCount} exitosa${successCount === 1 ? '' : 's'} · ${errorCount} error${errorCount === 1 ? '' : 'es'}`}
                </p>
            </div>
            {calls.length === 0 ? (
                <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50/30 px-4 py-6 text-center text-sm text-amber-900/80">
                    Sin trazas en esta etapa.
                </div>
            ) : (
                <div className="space-y-3">
                    {calls.map((call) => (
                        <ExternalCallCard key={call.id} call={call} />
                    ))}
                </div>
            )}
        </div>
    );
};

interface StaffScrapingJobViewProps {
    job: ScrapingJob;
    logs: ScrapingLog[];
    results: ScrapingResult[];
    externalCalls: ExternalServiceCall[];
    externalCallsLoading: boolean;
    page: number;
    setPage: React.Dispatch<React.SetStateAction<number>>;
    totalPages: number;
    totalItems: number;
    isRunning: boolean;
    statusBadge: React.ReactNode;
}

const StaffScrapingJobView: React.FC<StaffScrapingJobViewProps> = ({
    job,
    logs,
    results,
    externalCalls,
    externalCallsLoading,
    page,
    setPage,
    totalPages,
    totalItems,
    isRunning,
    statusBadge,
}) => {
    const [retryingScoring, setRetryingScoring] = useState(false);
    const terminalRef = useRef<HTMLDivElement>(null);
    const prevLogCountRef = useRef(0);

    useEffect(() => {
        if (!isRunning || logs.length <= prevLogCountRef.current) {
            prevLogCountRef.current = logs.length;
            return;
        }
        prevLogCountRef.current = logs.length;
        const container = terminalRef.current;
        if (container) container.scrollTop = container.scrollHeight;
    }, [logs.length, isRunning]);
    const executedQueries = resolveExecutedQueries(job);
    const callStats = summarizeExternalCalls(externalCalls);
    const traceSections = groupExternalCalls(externalCalls);
    const { preview: chatPreview, loading: chatPreviewLoading } = useScrapingJobChatPreview(job.id, true);
    const scoringPending =
        totalItems > 0
        && (job.ai_calls_made ?? 0) === 0
        && (job.status === 'RUNNING' || job.status === 'PENDING');

    const handleRetryScoring = async () => {
        setRetryingScoring(true);
        try {
            await api.post(`/scrapers/jobs/${job.id}/retry-scoring/`);
            window.location.reload();
        } catch (err) {
            console.error(err);
            alert('No se pudo reintentar el análisis IA. Verificá que Celery esté corriendo.');
        } finally {
            setRetryingScoring(false);
        }
    };

    return (
    <div className="space-y-6">
        <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-4 flex items-start gap-3">
            <Shield className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
                <p className="font-black text-amber-900 text-sm">Vista staff — trazas completas</p>
                <p className="text-xs text-amber-800 mt-1">
                    Mostrando todos los logs de APIs externas (Gemini, ScrapingBee) y campos completos de resultados.
                </p>
            </div>
        </div>

        {scoringPending && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="font-bold text-red-900 text-sm">Análisis IA no ejecutado</p>
                    <p className="text-xs text-red-800 mt-1">
                        El scraping terminó con {totalItems} resultados, pero Celery no procesó el scoring (Gemini + créditos Gandi).
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleRetryScoring}
                    disabled={retryingScoring}
                    className="rounded-xl bg-red-700 text-white px-4 py-2 text-sm font-bold hover:bg-red-800 disabled:opacity-50"
                >
                    {retryingScoring ? 'Procesando...' : 'Reintentar análisis IA'}
                </button>
            </div>
        )}

        {(executedQueries.length > 0 || job.search_config) && (
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm space-y-5">
                {executedQueries.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-slate-500">
                            <Search className="w-4 h-4 shrink-0" />
                            <p className="text-[11px] font-bold uppercase tracking-wide">
                                {executedQueries.length === 1 ? 'Query ejecutada' : `Queries ejecutadas (${executedQueries.length})`}
                            </p>
                        </div>
                        {executedQueries.map((query, index) => {
                            const googleSearchUrl = buildGoogleSearchUrl(query);
                            return (
                                <div
                                    key={`${index}-${query.slice(0, 24)}`}
                                    className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
                                >
                                    <div className="min-w-0 flex-1">
                                        {executedQueries.length > 1 && (
                                            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
                                                Query {index + 1}
                                            </p>
                                        )}
                                        <p className="font-mono text-sm text-slate-900 break-words">{query}</p>
                                    </div>
                                    <a
                                        href={googleSearchUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                                    >
                                        Abrir en Google
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            );
                        })}
                        {job.search_config?.keywords &&
                            job.optimized_query &&
                            job.search_config.keywords !== job.optimized_query && (
                                <p className="text-xs text-slate-500">
                                    Keywords en config:{' '}
                                    <span className="font-mono">{job.search_config.keywords}</span>
                                </p>
                            )}
                    </div>
                )}

                {job.search_config && (
                    <div className="space-y-4 border-t border-slate-100 pt-5">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                Configuración de la búsqueda
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                                Parámetros guardados en el config #{job.search_config.id} usados para armar la query.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                            {CONFIG_FIELD_LABELS.map(({ key, label }) => (
                                <ConfigField
                                    key={key}
                                    label={label}
                                    value={formatConfigValue(key, job.search_config![key])}
                                />
                            ))}
                        </div>

                        {job.search_config.profile_skills.length > 0 && (
                            <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
                                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-2">
                                    Skills del perfil (contexto IA)
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {job.search_config.profile_skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="text-xs font-bold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                    </div>
                )}
            </div>
        )}

        <ResizableSplitPanels
            storageKey="gandi-scraping-job-split"
            desktopMinWidth={1280}
            left={
                <div className="h-full flex flex-col bg-slate-900 rounded-3xl border border-slate-800 shadow-xl overflow-hidden">
                    <div className="shrink-0 p-4 border-b border-slate-800 bg-slate-900/50 flex items-center gap-3">
                        <h3 className="text-emerald-400 font-mono font-bold text-sm">Terminal de eventos</h3>
                        {isRunning && <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-auto" />}
                    </div>
                    <div ref={terminalRef} className="flex-1 min-h-0 overflow-y-auto p-4 font-mono text-xs space-y-2">
                        {logs.length === 0 ? (
                            <p className="text-slate-600 italic">Esperando eventos...</p>
                        ) : (
                            logs.map((log) => (
                                <div key={log.id} className="flex gap-3 items-start">
                                    <span className="text-slate-500 shrink-0">
                                        {new Date(log.created_at).toLocaleTimeString()}
                                    </span>
                                    <span
                                        className={`font-bold ${
                                            log.level === 'ERROR'
                                                ? 'text-red-400'
                                                : log.level === 'WARNING'
                                                  ? 'text-yellow-400'
                                                  : 'text-emerald-300'
                                        }`}
                                    >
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
                    <div className="shrink-0 p-5 border-b border-slate-100">
                        <h3 className="text-lg font-black text-slate-900">Resultados completos</h3>
                        <p className="text-sm font-bold text-slate-500">{totalItems} registros · Job {job.id}</p>
                        <div className="mt-2">{statusBadge}</div>
                    </div>
                    <div>
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="px-4 py-3 font-bold text-slate-500">Nombre</th>
                                    <th className="px-4 py-3 font-bold text-slate-500">Descripción</th>
                                    <th className="px-4 py-3 font-bold text-slate-500">Metadata</th>
                                    <th className="px-2 py-3 w-10" aria-label="Abrir URL" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {results.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="text-center py-10 text-slate-400 font-bold">
                                            Sin resultados todavía.
                                        </td>
                                    </tr>
                                ) : (
                                    results.map((res) => {
                                        const resultUrl = resolveResultUrl(res);
                                        return (
                                            <tr key={res.id} className="align-top hover:bg-slate-50/50">
                                                <td className="px-4 py-3 font-bold text-slate-900 max-w-[200px] break-words">
                                                    {res.name || res.title || '-'}
                                                </td>
                                                <td className="px-4 py-3 text-slate-600 max-w-[320px] break-words">
                                                    {res.description || res.snippet || '-'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <pre className="text-[10px] text-slate-500 whitespace-pre-wrap break-all max-w-[260px]">
                                                        {formatJson(res.metadata || {})}
                                                    </pre>
                                                </td>
                                                <td className="px-2 py-3 text-center">
                                                    {resultUrl ? <OpenInNewTabButton url={resultUrl} /> : null}
                                                </td>
                                            </tr>
                                        );
                                    })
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
                                    type="button"
                                    disabled={page === 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 disabled:opacity-50"
                                >
                                    Anterior
                                </button>
                                <button
                                    type="button"
                                    disabled={page === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 disabled:opacity-50"
                                >
                                    Siguiente
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            }
        />

        <section className="space-y-4">
            <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                    <h3 className="text-lg font-black text-slate-900">Chat previo a la ejecución</h3>
                    <p className="text-sm text-slate-500 mt-1">
                        Conversación de la sesión hasta el momento en que se pulsó Ejecutar.
                        {chatPreview?.cutoff_at && (
                            <>
                                {' '}
                                Corte:{' '}
                                <span className="font-mono text-xs">
                                    {new Date(chatPreview.cutoff_at).toLocaleString('es-AR')}
                                </span>
                            </>
                        )}
                    </p>
                </div>
            </div>

            {chatPreviewLoading ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                    Cargando chat...
                </div>
            ) : !chatPreview?.session_id ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                    No hay sesión de chat vinculada a esta búsqueda.
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        <ConfigField label="Mensajes usuario" value={String(chatPreview.user_messages)} />
                        <ConfigField label="Mensajes asistente" value={String(chatPreview.assistant_messages)} />
                        <ConfigField label="Tokens Gemini (total)" value={String(chatPreview.total_tokens)} />
                        <ConfigField label="Tokens prompt" value={String(chatPreview.prompt_tokens)} />
                        <ConfigField label="Tokens respuesta" value={String(chatPreview.output_tokens)} />
                    </div>

                    {chatPreview.messages.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
                            No hay mensajes antes de la ejecución.
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 max-h-[28rem] overflow-y-auto flex flex-col gap-4">
                            {chatPreview.messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex flex-col max-w-[85%] ${
                                        message.sender === 'user'
                                            ? 'self-end items-end'
                                            : 'self-start items-start'
                                    }`}
                                >
                                    <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1 px-1">
                                        {message.sender === 'user' ? 'Usuario' : 'Asistente'}
                                        {' · '}
                                        {new Date(message.created_at).toLocaleTimeString('es-AR')}
                                    </span>
                                    <div
                                        className={`rounded-2xl px-4 py-3 text-sm shadow-sm ${
                                            message.sender === 'user'
                                                ? 'bg-[#00C5D0] text-white rounded-tr-none'
                                                : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'
                                        }`}
                                    >
                                        <ChatMessageContent text={message.content} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </section>

        <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-black text-slate-900">Trazas de APIs externas</h3>
                    <p className="text-sm text-slate-500">
                        {externalCalls.length} llamada{externalCalls.length === 1 ? '' : 's'} registrada
                        {externalCallsLoading ? ' · actualizando...' : ''}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <ConfigField
                    label="Peticiones ScrapingBee"
                    value={String(callStats.scrapingBeeCount || job.requests_needed || 0)}
                />
                <ConfigField
                    label="Créditos ScrapingBee"
                    value={
                        callStats.scrapingBeeCredits.total > 0
                            ? `${callStats.scrapingBeeCredits.total}${callStats.scrapingBeeCredits.estimated ? ' (est.)' : ''}`
                            : '—'
                    }
                />
                <ConfigField
                    label="Llamadas Gemini"
                    value={String(callStats.geminiCount || job.ai_calls_made || 0)}
                />
                <ConfigField label="Créditos Gandi" value={String(job.credits_spent ?? 0)} />
                <ConfigField label="Exitosas" value={String(callStats.successCount)} />
                <ConfigField label="Errores" value={String(callStats.errorCount)} />
            </div>

            {externalCalls.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-amber-200 bg-amber-50/40 px-6 py-12 text-center text-sm text-amber-900">
                    Todavía no hay trazas externas para este job.
                </div>
            ) : (
                <div className="space-y-8">
                    {traceSections.map((section) => (
                        <ExternalCallTraceSection
                            key={section.title}
                            title={section.title}
                            calls={section.calls}
                        />
                    ))}
                </div>
            )}
        </section>
    </div>
    );
};

export default StaffScrapingJobView;
