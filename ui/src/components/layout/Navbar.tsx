import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 flex justify-center">
            <nav className="container mx-auto px-6 h-16 flex items-center justify-between">
                {/* Logo Section */}
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                    <div className="w-8 h-8 rounded-full bg-brand-accent flex items-center justify-center">
                        <span className="text-white font-black text-lg">G</span>
                    </div>
                    <span className="text-2xl font-black tracking-tight text-slate-800">GANDI</span>
                </div>

                {/* Navigation Menu */}
                <div className="hidden md:flex items-center gap-8">
                    <a href="#productos" className="text-sm font-semibold text-slate-500 hover:text-brand-accent transition-colors">Productos</a>
                    <a href="#planes" className="text-sm font-semibold text-slate-500 hover:text-brand-accent transition-colors">Planes y Precios</a>
                    <a href="#casos" className="text-sm font-semibold text-slate-500 hover:text-brand-accent transition-colors">Casos de éxito</a>
                </div>

                {/* CTA Buttons */}
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate('/login')}
                        className="px-6 py-2 rounded-full text-sm font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all hover:border-brand-accent hover:text-brand-accent"
                    >
                        Log in
                    </button>
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
