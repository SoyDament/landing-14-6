import React from 'react';
import { Outlet } from 'react-router-dom';

const InvitationLayout = () => {
    return (
        <div className="min-h-[100dvh] bg-invitation-bg text-invitation-text font-serif selection:bg-invitation-gold selection:text-white">
            <main className="w-full min-h-[100dvh] relative overflow-x-hidden">
                <Outlet />
            </main>
        </div>
    );
};

export default InvitationLayout;
