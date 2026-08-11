import React from 'react';
import { useNavigate } from 'react-router-dom';

const Lifestyle: React.FC = () => {
    const navigate = useNavigate();

    return (
        <section className="py-24 bg-white overflow-hidden">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="relative" data-aos="fade-right">
                        <div className="absolute -top-10 -left-10 w-64 h-64 bg-brand-primaryPastel/60 rounded-full blur-3xl z-0" />
                        <div className="relative z-10 rounded-[2.5rem] overflow-hidden shadow-2xl transform hover:scale-[1.02] transition-transform duration-500">
                            <img
                                src="/assets/lifestyle-van.png"
                                alt="Estilo de vida nómada digital"
                                className="w-full h-auto object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/40 to-transparent mix-blend-multiply" />
                        </div>
                        {/* Floating elements */}
                        <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-2xl shadow-xl z-20 border border-slate-100 hidden sm:block animate-bounce-subtle">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                    <span className="text-lg">🏔️</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estado</p>
                                    <p className="text-sm font-black text-slate-800">Trabajando desde Bariloche</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div data-aos="fade-left">
                        <span className="text-brand-primary font-black text-xs uppercase tracking-[0.3em] mb-4 block">Libertad Absoluta</span>
                        <h2 className="text-5xl md:text-6xl font-black text-slate-900 mb-8 leading-[1.1] tracking-tighter uppercase">
                            Menos búsqueda, <br />
                            <span className="text-brand-primary">más cierres.</span>
                        </h2>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                            Gandi es tu pasaporte a la autonomía real. Automatizamos la tediosa búsqueda de proyectos para que tú te enfoques en lo que verdaderamente importa: **tu crecimiento, tus viajes y tu libertad.**
                        </p>

                        <div className="space-y-6 mb-12">
                            {[
                                { title: 'Detección Local', desc: 'Analizamos el mercado argentino y solo te entregamos leads que cumplen tus estándares.' },
                                { title: 'Embudo de Ventas', desc: 'No pierdas tiempo negociando; te preparamos el camino para cerrar más rápido.' },
                                { title: 'Gestión Simplificada', desc: 'Herramientas integradas para manejar tus proyectos sin complicaciones.' }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-4">
                                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-primaryPastel flex items-center justify-center mt-1">
                                        <div className="w-2 h-2 rounded-full bg-brand-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 uppercase text-sm tracking-wider">{item.title}</h3>
                                        <p className="text-slate-500 text-sm">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => navigate('/login')}
                            className="px-10 py-5 rounded-2xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest hover:bg-brand-primary transition-all shadow-xl"
                        >
                            Empezar hoy
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Lifestyle;
