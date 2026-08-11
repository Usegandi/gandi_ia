import { Twitter, Linkedin, Facebook, Github } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="pt-24 pb-12 bg-slate-50 border-t border-slate-200 overflow-hidden">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between gap-16 mb-20">
                    
                    {/* Brand Section */}
                    <div className="max-w-xs space-y-8">
                        <div className="flex items-center gap-2">
                           <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                                <span className="text-white font-black text-lg">G</span>
                            </div>
                            <span className="text-2xl font-black tracking-tight text-slate-800">GANDI</span>
                        </div>
                        <p className="text-slate-500 font-medium leading-relaxed">
                            Tu agente de IA para la autonomía freelance total. Une todas las herramientas para que seas un emprendedor de éxito.
                        </p>
                        <div className="flex gap-4">
                            {[Twitter, Linkedin, Facebook, Github].map((Icon, i) => (
                                <a key={i} href="#" className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-brand-accent hover:border-brand-accent hover:shadow-lg transition-all">
                                    <Icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links Groups */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-16 md:gap-32">
                        <div className="space-y-6">
                            <h5 className="font-black text-slate-800 uppercase tracking-widest text-xs">Producto</h5>
                            <ul className="space-y-4 text-slate-500 font-bold text-sm">
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Funcionalidades</a></li>
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Integraciones</a></li>
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Novedades</a></li>
                            </ul>
                        </div>
                        <div className="space-y-6">
                            <h5 className="font-black text-slate-800 uppercase tracking-widest text-xs">Compañía</h5>
                            <ul className="space-y-4 text-slate-500 font-bold text-sm">
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Sobre nosotros</a></li>
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Carreras</a></li>
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Blog</a></li>
                            </ul>
                        </div>
                        <div className="space-y-6">
                            <h5 className="font-black text-slate-800 uppercase tracking-widest text-xs">Legal</h5>
                            <ul className="space-y-4 text-slate-500 font-bold text-sm">
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Privacidad</a></li>
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Términos</a></li>
                                <li><a href="#" className="hover:text-brand-accent transition-colors">Seguridad</a></li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-12 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        © 2024 Gandi AI. Todos los derechos reservados.
                    </p>
                    <div className="flex gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <a href="#" className="hover:text-brand-accent transition-colors">Made with ❤️ in Argentina</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
