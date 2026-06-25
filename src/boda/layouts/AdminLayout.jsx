import React from 'react';
import { Outlet } from 'react-router-dom';

const AdminLayout = () => {
    return (
        <div className="min-h-screen bg-invitation-bg font-sans text-invitation-text selection:bg-invitation-gold selection:text-white relative overflow-x-hidden">
            {/* Global Texture Overlay */}
            <div 
                className="fixed inset-0 pointer-events-none opacity-40 z-50 mix-blend-multiply"
                style={{ 
                    backgroundImage: "url('/assets/textures/paper-texture.png')",
                    backgroundSize: '400px'
                }}
            ></div>

            <nav className="bg-white/50 backdrop-blur-md shadow-sm border-b border-invitation-gold/20 p-6 relative z-50">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <h1 className="text-2xl font-serif text-invitation-brown font-bold tracking-tight">Catorce Seis <span className="text-invitation-gold italic font-light ml-2">Panel de Gestión</span></h1>
                </div>
            </nav>
            
            <main className="max-w-7xl mx-auto p-4 md:p-10 relative z-10">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
