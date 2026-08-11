import React from 'react';
import { LANDING_FEATURES } from '../../constants/landingContent';

const Features: React.FC = () => {
    return (
        <section id="features" className="py-24 bg-slate-50 overflow-hidden">
            <div className="container mx-auto px-6">
                <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
                    <div data-aos="fade-up">
                        <span className="text-brand-primary font-black text-xs uppercase tracking-[0.3em] mb-4 block">Potencia Tecnológica</span>
                        <h2 className="text-5xl md:text-6xl font-black text-slate-900 mb-8 leading-[1.1] tracking-tighter uppercase">
                            Búsqueda basada <br />
                            <span className="text-brand-primary">en resultados.</span>
                        </h2>
                        <p className="text-lg text-slate-600 mb-8">
                            Nuestra IA no solo busca palabras claves; entiende el contexto de los proyectos y tu expertise único para garantizar cierres exitosos.
                        </p>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                                <h4 className="font-bold text-slate-900 mb-2 uppercase text-xs tracking-wider">Multi-Conector</h4>
                                <p className="text-slate-500 text-xs text-balance">Todas las plataformas relevantes unificadas en un solo panel de control.</p>
                            </div>
                            <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                                <h4 className="font-bold text-slate-900 mb-2 uppercase text-xs tracking-wider">Algoritmo de Match</h4>
                                <p className="text-slate-500 text-xs text-balance">Aprendemos de tus selecciones para ser cada día más precisos.</p>
                            </div>
                        </div>
                    </div>

                    <div className="relative" data-aos="zoom-in">
                        <div className="absolute inset-0 bg-brand-primary/20 blur-[100px] rounded-full" />
                        <div className="relative z-10 rounded-[2rem] border border-white/20 bg-white/5 backdrop-blur-sm p-4 shadow-2xl overflow-hidden group">
                            <img
                                src="/assets/automation-ease.png?v=2"
                                alt="AI Automation Dashboard"
                                className="w-full h-auto rounded-2xl transform transition-transform group-hover:scale-110 duration-700"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {LANDING_FEATURES.map((feature, index) => (
                        <div key={index} className="p-10 rounded-[2.5rem] border border-slate-100 bg-white hover:border-brand-primary/20 hover:shadow-2xl hover:shadow-brand-primary/10 transition-all duration-500 group">
                            <div className="text-4xl mb-8 group-hover:rotate-12 transition-transform inline-block p-5 rounded-3xl bg-slate-50 shadow-inner">
                                {feature.icon}
                            </div>
                            <h3 className="text-2xl font-black mb-4 text-slate-900 uppercase tracking-tight leading-tight">{feature.title}</h3>
                            <p className="text-slate-500 leading-relaxed font-medium">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
