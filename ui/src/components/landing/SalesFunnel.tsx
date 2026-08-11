import React from 'react';
import { SALES_FUNNEL_STEPS } from '../../constants/landingContent';

const SalesFunnel: React.FC = () => {
    return (
        <section className="py-24 bg-slate-900 overflow-hidden relative">
            <div className="absolute inset-0 bg-brand-primary/5 mix-blend-overlay" />

            <div className="container mx-auto px-6 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <div data-aos="fade-right">
                        <span className="text-brand-primary font-black text-xs uppercase tracking-[0.3em] mb-4 block">Automatización de Ventas</span>
                        <h2 className="text-5xl md:text-6xl font-black text-white mb-8 leading-[1.1] tracking-tighter uppercase">
                            Tu propio <br />
                            <span className="text-brand-primary">embudo de leads.</span>
                        </h2>
                        <p className="text-lg text-slate-400 mb-12 max-w-lg">
                            Diseñamos una máquina que no solo busca trabajo, sino que construye un flujo constante de clientes calificados para tu negocio en Argentina.
                        </p>

                        <div className="space-y-8">
                            {SALES_FUNNEL_STEPS.map((step, idx) => (
                                <div key={idx} className="flex gap-6 items-start group">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-bold text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                                        {idx + 1}
                                    </div>
                                    <div>
                                        <h4 className="text-white font-bold mb-1 uppercase tracking-wider text-sm">{step.title}</h4>
                                        <p className="text-slate-500 text-sm leading-relaxed">{step.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative" data-aos="zoom-in">
                        <div className="absolute inset-0 bg-brand-primary/20 blur-[120px] rounded-full animate-pulse" />
                        <div className="relative rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl skew-y-1 hover:skew-y-0 transition-transform duration-700">
                            <img
                                src="/assets/funnel-preview.png?v=2"
                                alt="Gandi Sales Funnel"
                                className="w-full h-auto object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SalesFunnel;
