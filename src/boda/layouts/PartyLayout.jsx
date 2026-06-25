import React from 'react';
import { Outlet } from 'react-router-dom';

const PartyLayout = () => {
    return (
        <div className="min-h-screen bg-party-bg text-party-text font-sans overflow-x-hidden">
            <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-party-neon/10 to-transparent opacity-50 z-0"></div>
            <main className="w-full max-w-md mx-auto min-h-screen relative z-10 pb-20">
                <Outlet />
            </main>
        </div>
    );
};

export default PartyLayout;
