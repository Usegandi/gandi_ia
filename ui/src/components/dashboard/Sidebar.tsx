import React from 'react';
import { ChevronDown } from 'lucide-react';
import gandiIcon from "../../../public/assets/icons/ISO GANDI.png"
import summary from '../../../public/assets/icons/Sidebar/summary.png';
import earth from '../../../public/assets/icons/Sidebar/Earth.png';
import check from '../../../public/assets/icons/Sidebar/check.png';
import star from '../../../public/assets/icons/ItemsDashboard/star.png';
import contact from '../../../public/assets/icons/Sidebar/contact.png';
import projects from '../../../public/assets/icons/Sidebar/projects.png';
import graphic from '../../../public/assets/icons/Sidebar/graphic.png';
import marketing from '../../../public/assets/icons/Sidebar/Marketing.png';
import user from "../../../public/assets/icons/Sidebar/user-profile.png"

import close from '../../../public/assets/icons/Sidebar/close.png';
import logOut from '../../../public/assets/icons/Sidebar/logout.png';

import { NavLink } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';
import { usePlatform } from '../../contexts/PlatformContext';

const Sidebar: React.FC = () => {
    const { logout } = useAuth();
    const { text } = usePlatform();

    const handleLogout = () => {
        logout();
    };

    const navItems1 = [
        { icon: <img src={summary} alt="Resumen" width={17} height={17} />, label: 'Resumen', to: '/dashboard' },
        { icon: <img src={earth} alt="Prospección" width={17} height={17} />, label: 'Prospección', to: '/scrapers', end: true },
        //{ icon: <History size={17} className="text-[#727272]" />, label: 'Ejecuciones', to: '/scrapers/executions' },
        { icon: <img src={check} alt="Resultados" width={17} height={17} />, label: 'Resultados', to: '/jobs' },
        { icon: <img src={star} alt="Oportunidades" width={17} height={17} />, label: 'Oportunidades', to: '/opportunities' },
        { icon: <img src={contact} alt="Contacto" width={17} height={17} />, label: 'Contacto', to: '/contact' },
    ];

    const navItems2 = [
        { icon: <img src={projects} alt="Proyectos" width={15} height={15} />, label: 'Proyectos', to: '' },
        { icon: <img src={graphic} alt="Gestion" width={15} height={15} />, label: 'Gestion', to: '' },
    ];

    const navItems3 = [
        { icon: <img src={user} alt="Perfil" width={17} height={17}/>, label: 'Mi Perfil', to: '/profiles' },
        ///{ icon: <ShieldAlert size={17} className="text-[#727272]" />, label: 'Test Sentry', to: '/sentry-test' },
    ];

    return (
        <div className="w-64 h-screen flex flex-col border-r border-gray-300">
            <div className="flex items-center px-6 py-4 gap-4">
                <img src={gandiIcon} alt="Gandi" />
                <ChevronDown />
            </div>

            <nav className="p-6 flex flex-col justify-between flex-1 overflow-hidden">
                <div className="flex flex-col gap-7">
                    <ul className="flex flex-col gap-2">
                        {navItems1.map((item) => (
                            <li key={item.to}>
                                <NavLink
                                    to={item.to}
                                    end={'end' in item ? item.end : undefined}
                                    className={({ isActive }) =>
                                        `flex items-center p-3 gap-4 rounded-3xl w-full ${isActive ? "bg-[#EDFEFF]" : "hover:bg-[#EDFEFF]"}`
                                    }
                                >
                                    {item.icon}
                                    <h3 className="font-normal text-sm">{item.label}</h3>
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    <hr className="text-[#D9D9D9]" />

                    <ul className="flex flex-col gap-2 bg-[#F5F5F5] rounded-[23.5px] p-1">
                        {navItems2.map((item) => (
                            <li key={item.label}>
                                <div className="flex items-center p-3 rounded-3xl w-full justify-between">
                                    <div className="flex items-center gap-4">
                                        {item.icon}
                                        <h3 className="text-[#727272] text-sm">{item.label}</h3>
                                    </div>
                                    <img className="h-3 w-2" src={close} alt="Candado" />
                                </div>
                            </li>
                        ))}
                    </ul>

                    <hr className="text-[#D9D9D9]" />

                    <div className="flex items-center justify-between gap-2 bg-[#F5F5F5] rounded-[23.5px] h-10 px-4">
                        <div className="flex items-center gap-4">
                            <img src={marketing} alt="Marketing" />
                            <label className="text-[#727272] text-sm">Marketing</label>
                        </div>
                        <img className="h-3 w-2" src={close} alt="Candado" />
                    </div>

                    <hr className="text-[#D9D9D9]" />

                    <ul className="flex flex-col gap-2">
                        {navItems3.map((item) => (
                            <li key={item.to}>
                                <NavLink
                                    to={item.to}
                                    className={({ isActive }) =>
                                        `flex items-center p-3 gap-4 rounded-3xl w-full ${isActive ? "bg-[#EDFEFF]" : "hover:bg-[#EDFEFF]"}`
                                    }
                                >
                                    {item.icon}
                                    <h3 className="text-sm">{item.label}</h3>
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    <hr className="text-[#D9D9D9]" />
                </div>

                <button onClick={handleLogout} className="cursor-pointer flex items-center gap-4 pl-3">
                    <img src={logOut} alt="" className='w-[17px] h-[15px]' />
                    <span>{text('sidebar', 'logout')}</span>
                </button>
            </nav>
        </div>
    );
};

export default Sidebar;
