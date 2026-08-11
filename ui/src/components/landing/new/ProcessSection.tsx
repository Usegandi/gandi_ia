
interface ProcessProps {
    content: {
        steps: { number: number; text: string }[];
        cta: string;
    };
}

const ProcessSection = ({ content }: ProcessProps) => {
    return (
        <section className="py-40 bg-white overflow-hidden text-center">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-16 mb-32 max-w-6xl mx-auto">
                    {content.steps.map((step, i) => (
                        <div 
                            key={i}
                            className="flex flex-col items-center group opacity-0 animate-fade-in-up"
                            style={{ 
                                animationDelay: `${200 + (i * 200)}ms`,
                                animationFillMode: 'forwards'
                            }}
                        >
                            <div className="w-24 h-24 rounded-full border-4 border-slate-50 flex items-center justify-center mb-10 text-brand-accent transition-all group-hover:bg-brand-accent group-hover:text-white group-hover:border-brand-accent shadow-2xl group-hover:scale-110">
                                <span className="text-4xl font-black">{step.number}</span>
                            </div>
                            <h4 className="text-2xl font-black text-slate-800 leading-[1.3] max-w-xs mx-auto">
                                {step.text}
                            </h4>
                        </div>
                    ))}
                </div>

                <div className="opacity-0 animate-fade-in-up" style={{ animationDelay: '1000ms', animationFillMode: 'forwards' }}>
                    <button className="px-14 py-7 rounded-full bg-gradient-to-r from-brand-accent to-brand-purple text-white font-black text-sm uppercase tracking-widest transition-all hover:scale-110 shadow-2xl shadow-brand-accent/30 group relative overflow-hidden">
                        <span className="relative z-10">{content.cta}</span>
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                    </button>
                </div>
            </div>
        </section>
    );
};

export default ProcessSection;
