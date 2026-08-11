
interface DiagramProps {
    content: {
        title: string;
        center: string;
        nodes: string[];
    };
}

const DiagramSection = ({ content }: DiagramProps) => {
    return (
        <section className="py-40 bg-gradient-to-b from-[#012a4a] to-[#013a63] text-white">
            <div className="container mx-auto px-6 text-center">
                <h2 className="text-4xl md:text-6xl font-black mb-24 max-w-4xl mx-auto opacity-0 animate-fade-in-up" style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}>
                    {content.title}
                </h2>

                <div className="relative max-w-4xl mx-auto h-[600px] flex items-center justify-center scale-75 md:scale-100">
                    {/* Background Orbit circles */}
                    <div className="absolute w-[500px] h-[500px] rounded-full border border-white/5 animate-pulse" />
                    <div className="absolute w-[350px] h-[350px] rounded-full border border-white/10" />
                    
                    {/* The Center Node */}
                    <div className="relative z-10 w-64 h-64 rounded-full bg-gradient-to-tr from-brand-accent to-brand-purple flex items-center justify-center p-8 shadow-[0_0_80px_rgba(59,130,246,0.3)] border-4 border-white/10 animate-bounce-subtle">
                        <h3 className="text-2xl font-black text-center tracking-tight leading-tight uppercase">
                            {content.center}
                        </h3>
                    </div>

                    {/* Nodes around the circle */}
                    {content.nodes.map((node, i) => {
                        const angle = (i * 360) / content.nodes.length;
                        const radius = 260;
                        const x = Math.cos((angle * Math.PI) / 180) * radius;
                        const y = Math.sin((angle * Math.PI) / 180) * radius;

                        return (
                            <div 
                                key={i}
                                className="absolute z-20 px-6 py-3 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 text-sm font-bold shadow-2xl hover:bg-white/20 transition-all hover:scale-110 cursor-pointer group opacity-0 animate-fade-in"
                                style={{ 
                                    transform: `translate(${x}px, ${y}px)`,
                                    animationDelay: `${400 + (i * 100)}ms`,
                                    animationFillMode: 'forwards'
                                }}
                            >
                                <div className="absolute -inset-1 bg-gradient-to-r from-brand-accent to-brand-purple rounded-2xl opacity-0 group-hover:opacity-100 blur-md transition-opacity -z-10" />
                                {node}
                            </div>
                        );
                    })}

                    {/* Connecting lines (SVG) */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                        <circle cx="50%" cy="50%" r="260" fill="none" stroke="white" strokeWidth="1" strokeDasharray="10,10" />
                    </svg>
                </div>
            </div>
        </section>
    );
};

export default DiagramSection;
