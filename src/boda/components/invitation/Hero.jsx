import React, { useState, useEffect } from 'react';
import CountdownTimer from './CountdownTimer';
import { motion, AnimatePresence } from 'framer-motion';
import { useWeddingConfig } from '../../hooks/useWeddingConfig';

const HERO_CONFIG = [
    { src: "/assets/images/hero-1.jpg", position: "center" },
    { src: "/assets/images/hero-2.jpg", position: "center" },
    { src: "/assets/images/hero-3.jpg", position: "center" },
    { src: "/assets/images/hero4.jpg", position: "center" }
];

const Hero = () => {
    const { config, loading } = useWeddingConfig();
    const [currentImage, setCurrentImage] = useState(0);
    const [showCalendarModal, setShowCalendarModal] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentImage((prev) => (prev + 1) % HERO_CONFIG.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const handleGoogleCalendar = () => {
        const dateStr = config?.eventDate || '2026-05-16';
        const eventDate = new Date(`${dateStr}T20:00:00`);
        const endDate = new Date(`${dateStr}T05:00:00`);
        endDate.setDate(endDate.getDate() + 1);
        
        const details = `¡Los esperamos para celebrar nuestra boda!\n\nCeremonia: ${config?.ceremony?.name}\nFiesta: ${config?.party?.name}`;
        const location = config?.ceremony?.address || "Buenos Aires";
        const title = `Casamiento ${config?.brideName} y ${config?.groomName}`;
        
        const googleCalendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${eventDate.toISOString().replace(/-|:|\.\d\d\d/g, "")}/${endDate.toISOString().replace(/-|:|\.\d\d\d/g, "")}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}&sf=true&output=xml`;
        window.open(googleCalendarUrl, '_blank');
        setShowCalendarModal(false);
    };

    const handleAppleCalendar = () => {
        const dateStr = config?.eventDate?.replace(/-/g, '') || '20260516';
        const eventTitle = `Casamiento ${config?.brideName} y ${config?.groomName}`;
        const location = `${config?.ceremony?.name}, ${config?.ceremony?.address}`;
        const details = "¡Los esperamos para celebrar nuestra boda!";
        const startDate = `${dateStr}T230000Z`; 
        const endDate = `${dateStr}T100000Z`;   

        const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//${config?.brideName} y ${config?.groomName}//Boda APP//ES
CALSCALE:GREGORIAN
BEGIN:VEVENT
SUMMARY:${eventTitle}
DTSTART:${startDate}
DTEND:${endDate}
LOCATION:${location}
DESCRIPTION:${details}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', 'evento_boda.ics');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setShowCalendarModal(false);
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return "16 • Mayo • 2026";
        const date = new Date(dateStr + 'T12:00:00');
        const day = date.getDate();
        const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
        const month = monthNames[date.getMonth()];
        const year = date.getFullYear();
        return `${day} • ${month} • ${year}`;
    };

    return (
        <>
            <section className="h-[100dvh] relative flex items-center justify-center bg-invitation-bg overflow-hidden">
                {/* Background Texture/Image Overlay */}
                <div className="absolute inset-0 z-0 bg-black">
                    {/* Beautiful Romantic Placeholder Carousel */}
                    <AnimatePresence mode="popLayout">
                        <motion.div
                            key={currentImage}
                            initial={{ opacity: 0, scale: 1.05 }}
                            animate={{ opacity: 0.6, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.5, ease: "easeInOut" }}
                            className="absolute inset-0 bg-cover bg-no-repeat w-full h-full"
                            style={{ 
                                backgroundImage: `url('${HERO_CONFIG[currentImage].src}')`,
                                backgroundPosition: HERO_CONFIG[currentImage].position 
                            }}
                        />
                    </AnimatePresence>
                    {/* Gradient overlay for text readability - Translucent brown as requested */}
                    <div className="absolute inset-0 bg-invitation-brown/40 z-0"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-invitation-brown/80 via-invitation-brown/20 to-transparent"></div>

                    {/* Decorative elements removed as per user request */}
                </div>

                <div className="relative z-10 text-center px-6 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1 }}
                    >
                        <p className="text-white/80 tracking-[0.3em] uppercase text-xs mb-4">Nuestra Boda</p>
                        <h1 className="font-serif text-6xl md:text-8xl text-white mb-2 leading-none drop-shadow-md">{config?.brideName || 'Mariana'}</h1>
                        <span className="font-serif text-4xl text-invitation-gold italic block my-2">&</span>
                        <h1 className="font-serif text-6xl md:text-8xl text-white mb-8 leading-none drop-shadow-md">{config?.groomName || 'Damián'}</h1>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5, duration: 1 }}
                        className="flex items-center justify-center gap-4 text-white/90 font-serif italic text-xl"
                    >
                        <span className="border-b border-invitation-gold w-12"></span>
                        <span>{formatDate(config?.eventDate)}</span>
                        <span className="border-b border-invitation-gold w-12"></span>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8, duration: 1 }}
                    >
                        <CountdownTimer targetDate={config?.eventDate ? `${config.eventDate}T20:00:00` : "2026-05-16T20:00:00"} />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1, duration: 0.8 }}
                    >
                        <button
                            onClick={() => setShowCalendarModal(true)}
                            className="mt-8 px-8 py-3 border border-white text-white hover:bg-white hover:text-invitation-brown transition-all duration-300 uppercase text-xs tracking-widest rounded-full backdrop-blur-sm bg-white/10 shadow-sm"
                        >
                            Agendar Fecha
                        </button>
                    </motion.div>
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 lg:hidden animate-bounce text-invitation-gold/70">
                    <span className="material-symbols-outlined">keyboard_arrow_down</span>
                </div>
            </section>

            {/* Calendar Modal Overlay */}
            <AnimatePresence>
                {showCalendarModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-invitation-bg rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-invitation-gold/50 relative"
                        >
                            <button
                                onClick={() => setShowCalendarModal(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-invitation-brown transition-colors"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>

                            <h3 className="font-serif text-2xl text-invitation-brown text-center mb-6">Elige tu calendario</h3>

                            <div className="space-y-4">
                                <button
                                    onClick={handleGoogleCalendar}
                                    className="w-full py-4 px-4 bg-white border border-gray-200 rounded-xl flex items-center gap-4 hover:border-invitation-gold hover:shadow-md transition-all group"
                                >
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg" alt="Google" className="w-8 h-8 group-hover:scale-110 transition-transform" loading="lazy" />
                                    <div className="text-left">
                                        <p className="font-bold text-gray-800">Google Calendar</p>
                                        <p className="text-xs text-gray-500">Abre la app o la web</p>
                                    </div>
                                </button>

                                <button
                                    onClick={handleAppleCalendar}
                                    className="w-full py-4 px-4 bg-white border border-gray-200 rounded-xl flex items-center gap-4 hover:border-invitation-gold hover:shadow-md transition-all group"
                                >
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/1/1b/Apple_Calendar_Icon.png" alt="Apple" className="w-8 h-8 group-hover:scale-110 transition-transform object-contain" loading="lazy" />
                                    <div className="text-left">
                                        <p className="font-bold text-gray-800">Apple / Outlook</p>
                                        <p className="text-xs text-gray-500">Descarga un evento (.ics)</p>
                                    </div>
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Hero;
