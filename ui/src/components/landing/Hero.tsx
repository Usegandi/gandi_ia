import React from 'react';
import { useNavigate } from 'react-router-dom';

const Hero: React.FC = () => {
    const navigate = useNavigate();

    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="/assets/hero-nomad.png"
                    alt="Freelance freedom"
                    className="w-full h-full object-cover scale-105 animate-slow-zoom"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/40 to-slate-900/80" />
                <div className="absolute inset-0 bg-brand-primary/10 mix-blend-overlay" />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center px-4 py-2 mb-8 rounded-full border border-white/20 bg-white/10 backdrop-blur-md shadow-xl animate-fade-in-down">
                        <div className="w-2 h-2 rounded-full bg-brand-primary mr-3 animate-pulse" />
                        <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-white">Inteligencia Artificial para Freelancers</span>
                    </div>

                    <h2 className="text-6xl md:text-9xl font-black mb-8 tracking-tighter leading-[0.85] uppercase text-white drop-shadow-2xl animate-fade-in">
                        Freelancear en Argentina,<br />
                        <span className="text-brand-primary">
                            en piloto automático.
                        </span>
                    </h2>

                    <p className="max-w-2xl mx-auto text-xl text-slate-200 mb-12 leading-relaxed backdrop-blur-[2px] drop-shadow-md animate-fade-in animation-delay-300">
                        Gandi es el agente de IA que te resuelve la búsqueda de leads y la gestión de tus proyectos. <br className="hidden md:block" />
                        **Menos tiempo captando, más tiempo creando.**
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-fade-in-up animation-delay-500">
                        <button
                            onClick={() => navigate('/login')}
                            className="group relative w-full sm:w-auto px-12 py-6 rounded-2xl bg-brand-primary text-white font-black text-sm uppercase tracking-widest transition-all hover:scale-105 hover:bg-brand-primaryDark shadow-2xl shadow-brand-primary/30"
                        >
                            Empezar ahora
                            <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                        <button className="w-full sm:w-auto px-12 py-6 rounded-2xl border border-white/30 bg-white/10 backdrop-blur-md text-white font-black text-sm uppercase tracking-widest hover:bg-white/20 transition-all shadow-xl">
                            Descubrir más
                        </button>
                    </div>
                </div>
            </div>

            {/* Bottom Gradient Fade */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-50 to-transparent" />
        </section>
    );
};

export default Hero;
