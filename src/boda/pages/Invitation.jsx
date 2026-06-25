import React, { useEffect } from 'react';
import Hero from '../components/invitation/Hero';
import EventDetails from '../components/invitation/EventDetails';
import GiftSection from '../components/invitation/GiftSection';
import RsvpForm from '../components/invitation/RsvpForm';
import PhotoGallery from '../components/invitation/PhotoGallery';

const Invitation = () => {
    useEffect(() => {
        document.title = "¡Nos Casamos! Mariana & Damián";
    }, []);

    return (
        <div className="min-h-[100dvh] bg-invitation-bg font-serif text-invitation-text selection:bg-invitation-gold selection:text-white overflow-x-hidden relative">
            {/* Global Texture Overlay Optimized */}
            <div 
                className="absolute inset-0 pointer-events-none opacity-10 z-0"
                style={{ 
                    backgroundImage: "url('/assets/textures/paper-texture.png')",
                    backgroundSize: '400px',
                    backgroundRepeat: 'repeat'
                }}
            ></div>

            <div className="lg:grid lg:grid-cols-2 lg:h-[100dvh]">
                {/* Left Column: Hero (Fixed on Desktop) */}
                <div className="lg:h-[100dvh] lg:sticky lg:top-0 lg:overflow-hidden relative shadow-2xl z-10">
                    <Hero />
                </div>

                {/* Right Column: Content (Scrollable on Desktop) */}
                <div className="lg:h-[100dvh] lg:overflow-y-auto w-full bg-invitation-bg relative">
                    <div className="max-w-xl mx-auto px-6 py-12 lg:py-20 space-y-16 lg:space-y-24">
                        <EventDetails />

                        <div className="border-t border-invitation-gold/30 pt-16">
                            <PhotoGallery />
                        </div>

                        <div className="border-t border-invitation-gold/30 pt-16">
                            <GiftSection />
                        </div>

                        <div className="border-t border-invitation-gold/30 pt-16 pb-20">
                            <RsvpForm />
                        </div>

                        <footer className="text-center pb-12 pt-8">
                            <div className="w-8 h-px bg-invitation-gold/50 mx-auto mb-4"></div>
                            <p className="font-serif italic text-invitation-brown/80 tracking-widest text-sm">Mariana & Damián • 16.05.2026</p>
                        </footer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Invitation;
