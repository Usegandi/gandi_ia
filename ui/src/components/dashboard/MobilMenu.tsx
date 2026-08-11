import summary from '../../../public/assets/icons/Sidebar/summary.png';
import earth from '../../../public/assets/icons/Sidebar/Earth.png';
import check from '../../../public/assets/icons/Sidebar/check.png';
import star from '../../../public/assets/icons/ItemsDashboard/star.png';
import contact from '../../../public/assets/icons/Sidebar/contact.png';
import projects from '../../../public/assets/icons/Sidebar/projects.png';
import graphic from '../../../public/assets/icons/Sidebar/graphic.png';
import marketing from '../../../public/assets/icons/Sidebar/Marketing.png';
import userProfile from '../../../public/assets/icons/Sidebar/user-profile.png';
import close from '../../../public/assets/icons/Sidebar/close.png';
import logOut from '../../../public/assets/icons/Sidebar/logout.png';
import { useAuth } from "../../contexts/AuthContext";
import { useEffect } from "react";
import { NavLink } from 'react-router-dom';

const MobilMenu: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { logout } = useAuth();

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    const navItems1 = [
        { icon: <img src={summary} alt="" width={17} height={17} />, label: 'Resumen', to: '/dashboard' },
        { icon: <img src={earth} alt="" width={17} height={17} />, label: 'Prospección', to: '/scrapers' },
        { icon: <img src={check} alt="" width={17} height={17} />, label: 'Resultados', to: '/jobs' },
        { icon: <img src={star} alt="" width={17} height={17} />, label: 'Oportunidades', to: '/opportunities' },
        { icon: <img src={contact} alt="" width={17} height={17} />, label: 'Contacto', to: '/contact' },
    ];

    const navItems2 = [
        { icon: <img src={projects} alt="" width={15} height={15} />, label: 'Proyectos' },
        { icon: <img src={graphic} alt="" width={15} height={15} />, label: 'Gestión' },
    ];

    const navItems3 = [
        { icon: <img src={userProfile} alt="" width={17} height={17} />, label: 'Mi Perfil', to: '/me' },
    ];

    return(
    <div className="md:hidden fixed top-0 left-0 right-0 bg-background px-4 py-3 flex items-center justify-between z-40" onClick={onClose}>
        <div 
            className="bg-white md:hidden fixed top-[90px] left-2 right-0 border-b border-border z-30 h- w-[383px] rounded-[34px]" 
            onClick={e => e.stopPropagation()}
        >
            <nav className="p-3 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
                    <ul className="flex flex-col gap-1">
                        {navItems1.map((item) => (
                            <li key={item.to}>
                                <NavLink
                                    to={item.to}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `flex items-center p-3 gap-4 rounded-3xl w-full text-sm ${isActive ? 'bg-[#EDFEFF]' : 'hover:bg-[#EDFEFF]'}`
                                    }
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    <hr className="border-gray-200" />

                    <ul className="flex flex-col gap-1 bg-[#F5F5F5] rounded-[23px] p-1">
                        {navItems2.map((item) => (
                            <li key={item.label}>
                                <div className="flex items-center p-3 rounded-3xl w-full justify-between">
                                    <div className="flex items-center gap-4">
                                        {item.icon}
                                        <span className="text-[#727272] text-sm">{item.label}</span>
                                    </div>
                                    <img className="h-3 w-2" src={close} alt="" />
                                </div>
                            </li>
                        ))}
                    </ul>

                    <hr className="border-gray-200" />

                    <div className="flex items-center justify-between bg-[#F5F5F5] rounded-[23px] h-10 px-4">
                        <div className="flex items-center gap-4">
                            <img src={marketing} alt="" />
                            <span className="text-[#727272] text-sm">Marketing</span>
                        </div>
                        <img className="h-3 w-2" src={close} alt="" />
                    </div>

                    <hr className="border-gray-200" />

                    <ul className="flex flex-col gap-1">
                        {navItems3.map((item) => (
                            <li key={item.to}>
                                <NavLink
                                    to={item.to}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `flex items-center p-3 gap-4 rounded-3xl w-full text-sm ${isActive ? 'bg-[#EDFEFF]' : 'hover:bg-[#EDFEFF]'}`
                                    }
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    <hr className="border-gray-200" />

                    <button onClick={() => { onClose(); logout(); }} className="flex items-center gap-4 px-3 py-2 text-sm">
                        <img src={logOut} alt="" />
                        <span>Cerrar sesión</span>
                    </button>
                </nav>
            </div>
        </div>
    );
};
export default MobilMenu
