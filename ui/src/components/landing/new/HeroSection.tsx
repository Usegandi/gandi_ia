
interface HeroSectionProps {
    content: {
        tag: string;
        title: string;
        subtitle: string;
        footer: string;
        cta: string;
    };
}

const HeroSection = ({ content }: HeroSectionProps) => {
    return (
        <section className="relative pt-32 pb-20 overflow-hidden bg-gradient-to-b from-[#012a4a] to-[#013a63] text-white">
            <div className="absolute inset-0 z-0 bg-gradient-to-r from-brand-accent/default to-brand-purple/20 opacity-30 mix-blend-overlay" />
            
            <div className="container mx-auto px-6 relative z-10 text-center max-w-5xl">
                <div className="animate-fade-in-up">
                    <div className="inline-block mb-10 text-brand-accent font-black tracking-[0.3em] text-xs uppercase opacity-0 animate-fade-in" style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}>
                        {content.tag}
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black mb-10 leading-[1.1] tracking-tighter opacity-0 animate-fade-in-up" style={{ animationDelay: '400ms', animationFillMode: 'forwards' }}>
                        {content.title}
                    </h1>

                    <p className="max-w-3xl mx-auto text-xl text-slate-300 mb-12 leading-relaxed opacity-0 animate-fade-in-up" style={{ animationDelay: '600ms', animationFillMode: 'forwards' }}>
                        {content.subtitle}
                    </p>
                    
                    <p className="mb-14 text-sm font-semibold text-slate-400 opacity-0 animate-fade-in-up" style={{ animationDelay: '800ms', animationFillMode: 'forwards' }}>
                        {content.footer}
                    </p>

                    <div className="flex justify-center mb-20 opacity-0 animate-fade-in-up" style={{ animationDelay: '1000ms', animationFillMode: 'forwards' }}>
                        <button className="px-12 py-5 rounded-full bg-gradient-to-r from-brand-accent to-brand-purple text-white font-black text-sm uppercase tracking-widest transition-all hover:scale-110 hover:shadow-[0_0_40px_rgba(59,130,246,0.3)]">
                            {content.cta}
                        </button>
                    </div>

                    <div className="relative max-w-4xl mx-auto opacity-0 animate-fade-in-up" style={{ animationDelay: '1200ms', animationFillMode: 'forwards' }}>
                        <div className="absolute inset-0 bg-brand-accent/20 blur-[100px] z-0 scale-75 rounded-full" />
                        <img 
                            src="/assets/hero-mockup.png" 
                            alt="Gandi Dashboard Mockup" 
                            className="relative z-10 w-full rounded-2xl border border-white/10 shadow-2xl backdrop-blur-3xl animate-floating"
                        />
                    </div>
                </div>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-white to-transparent" />
        </section>
    );
};

export default HeroSection;
