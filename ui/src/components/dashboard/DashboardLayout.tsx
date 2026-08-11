import React from 'react';
import Sidebar from './Sidebar';
import DashboardHeader from './DashboardHeader';
import MobilMenu from './MobilMenu';
import { useState } from 'react';
interface DashboardLayoutProps {
    children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    return (
        <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <DashboardHeader />
                <main className="flex-1 overflow-y-auto bg-[#E6F5FB] px-6 py-8">
                    {children}
                </main>
            </div>
            {menuOpen && <MobilMenu onClose={() => setMenuOpen(false)} />}
        </div>
    );
};

export default DashboardLayout;
