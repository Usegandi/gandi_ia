
interface StatsProps {
    content: {
        title: string;
        items: { label: string; value: string }[];
    };
}

const StatsSection = ({ content }: StatsProps) => {
    return (
        <section className="py-40 bg-sky-50 overflow-hidden relative">
            <div className="absolute inset-0 opacity-10 bg-[url('/assets/world-map.png')] bg-center bg-no-repeat bg-contain animate-slow-zoom" />
            
            <div className="container mx-auto px-6 relative z-10 text-center">
                <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-24 tracking-tight opacity-0 animate-fade-in-up" style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}>
                    Encuentra tu próximo <span className="text-brand-accent">cliente</span>
                </h2>

                <div className="grid grid-cols-2 lg:grid-cols-7 gap-6 items-center max-w-7xl mx-auto">
                    {content.items.map((item, i) => (
                        <div 
                            key={i}
                            className="bg-white p-8 rounded-[40px] shadow-xl border border-white hover:border-brand-accent hover:-translate-y-2 transition-all flex flex-col items-center justify-center min-h-[160px] opacity-0 animate-fade-in"
                            style={{ 
                                animationDelay: `${400 + (i * 100)}ms`,
                                animationFillMode: 'forwards'
                            }}
                        >
                            <span className="text-3xl font-black text-slate-800 mb-2">
                                {item.value}
                            </span>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
                                {item.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default StatsSection;
