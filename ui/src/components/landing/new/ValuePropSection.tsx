import { Check, LayoutDashboard } from 'lucide-react';

interface ValuePropProps {
    content: {
        id: string;
        title: string;
        content: string;
        checks?: string[];
        boxes?: { title: string; icon: string }[];
        cta?: string;
        image: string;
        reverse: boolean;
    };
    isFirst?: boolean;
}

const ValuePropSection = ({ content, isFirst }: ValuePropProps) => {
    return (
        <section className={`py-40 ${isFirst ? 'bg-white' : 'bg-slate-50'} overflow-hidden`}>
            <div className="container mx-auto px-6">
                <div className={`flex flex-col md:flex-row items-center gap-20 transition-all ${content.reverse ? 'md:flex-row-reverse' : ''}`}>
                    
                    {/* Image Column */}
                    <div className="flex-1 relative group">
                        <div className="relative animate-fade-in opacity-0" style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}>
                            <div className="absolute inset-0 bg-brand-accent/5 rounded-[40px] scale-105 rotate-3 -z-10 transition-transform group-hover:rotate-0" />
                            <img 
                                src={content.image} 
                                alt={content.title} 
                                className="w-full h-auto rounded-[30px] border border-slate-100 shadow-2xl transition-transform duration-500 hover:scale-105"
                            />
                        </div>
                    </div>

                    {/* Content Column */}
                    <div className="flex-1 space-y-8">
                        <div className="opacity-0 animate-fade-in-up" style={{ animationDelay: '400ms', animationFillMode: 'forwards' }}>
                            <span className="text-brand-accent font-black tracking-widest text-xs uppercase mb-4 inline-block">
                                {content.id.toUpperCase()}
                            </span>
                            <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-6 tracking-tight leading-tight">
                                {content.title}
                            </h2>
                            <p className="text-lg text-slate-500 leading-relaxed max-w-lg mb-8">
                                {content.content}
                            </p>

                            {content.checks && (
                                <ul className="space-y-4">
                                    {content.checks.map((check, i) => (
                                        <li key={i} className="flex items-center gap-4 group">
                                            <div className="w-8 h-8 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent group-hover:bg-brand-accent group-hover:text-white transition-all">
                                                <Check size={18} />
                                            </div>
                                            <span className="font-bold text-slate-700">{check}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {content.boxes && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                                    {content.boxes.map((box, i) => (
                                        <div key={i} className="p-8 rounded-3xl bg-white border border-slate-100 shadow-xl transition-all hover:border-brand-accent hover:shadow-2xl hover:shadow-brand-accent/10">
                                            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-4 text-brand-accent">
                                                {i === 0 ? <LayoutDashboard /> : <Check />}
                                            </div>
                                            <h4 className="font-black text-slate-800 leading-tight">
                                                {box.title}
                                            </h4>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {content.cta && (
                                <button className="px-10 py-4 rounded-full bg-gradient-to-r from-brand-accent to-brand-purple text-white font-black text-sm uppercase tracking-widest transition-all hover:scale-105 hover:shadow-xl">
                                    {content.cta}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ValuePropSection;
