import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, doc, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { FaBell, FaTimes } from 'react-icons/fa';
import PartyLogin from '../components/party/PartyLogin';
import PartyWall from '../components/party/PartyWall';
import PartyPhotos from '../components/party/PartyPhotos';

const BottomNavBar = ({ currentView, setCurrentView }) => {
    const navItems = [
        { id: 'thanks', icon: 'favorite', label: 'Gracias' },
        { id: 'photos', icon: 'photo_camera', label: 'Galería' },
        { id: 'wall', icon: 'forum', label: 'Muro' },
    ];

    return (
        <nav className="fixed bottom-6 left-0 right-0 z-50 flex justify-around items-center h-16 mx-auto max-w-md bg-black/40 backdrop-blur-2xl w-[95%] rounded-2xl border border-white/10 shadow-[0_-5px_20px_rgba(0,0,0,0.8)] px-1">
            {navItems.map((item) => {
                const isActive = currentView === item.id;
                return (
                    <button
                        key={item.id}
                        onClick={() => setCurrentView(item.id)}
                        className={`flex flex-col items-center justify-center transition-all duration-300 active:scale-110 w-14 h-full relative ${isActive
                            ? 'text-brand-burgundy after:content-[""] after:absolute after:bottom-2 after:w-1 after:h-1 after:bg-brand-burgundy after:rounded-full after:shadow-[0_0_8px_#800020]'
                            : 'text-white/40 hover:text-white'
                            }`}
                    >
                        <span className="material-symbols-outlined text-[22px] mb-0.5" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                            {item.icon}
                        </span>
                        <span className="font-sans text-[8px] font-bold uppercase tracking-widest leading-none mb-3">
                            {item.label}
                        </span>
                    </button>
                );
            })}
        </nav>
    );
};

const PartyHub = () => {
    const navigate = useNavigate();
    const [guestName, setGuestName] = useState(() => localStorage.getItem('guestName') || '');
    const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('guestName'));
    const [currentView, setCurrentView] = useState('thanks');
    const [isLightboxActive, setIsLightboxActive] = useState(false);

    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [hasUnread, setHasUnread] = useState(false);
    const [lastReadTime, setLastReadTime] = useState(() => Number(localStorage.getItem('lastReadNotification')) || 0);
    const [userJoinDate, setUserJoinDate] = useState(() => {
        const stored = localStorage.getItem('userJoinDate');
        if (stored) return new Date(stored);
        const now = new Date();
        localStorage.setItem('userJoinDate', now.toISOString());
        return now;
    });

    const [config, setConfig] = useState(null);
    const [isAfterWedding, setIsAfterWedding] = useState(false);

    // Fetch Global Config
    useEffect(() => {
        const docRef = doc(db, 'settings', 'wedding_config');
        const unsubscribe = onSnapshot(docRef, (snap) => {
            if (snap.exists()) {
                const data = snap.data();
                setConfig(data);
                if (data.eventDate) {
                    const eventDate = new Date(data.eventDate + 'T09:00:00');
                    const dayAfter = new Date(eventDate);
                    dayAfter.setDate(dayAfter.getDate() + 1);
                    setIsAfterWedding(new Date() >= dayAfter);
                }
            }
        });
        return () => unsubscribe();
    }, []);

    // Cambiar el título de la pestaña del navegador
    useEffect(() => {
        if (config) {
            document.title = `Nuestra noche ${config.brideName.charAt(0)}&${config.groomName.charAt(0)}`;
        } else {
            document.title = "Nuestra noche M&D";
        }
    }, [config]);



    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setIsLightboxActive(false);
    }, [currentView]);

    // Listener para historial de notificaciones (Priorizar mensajes de hoy)
    useEffect(() => {
        if (!isLoggedIn) return;
        
        // Calculamos el inicio del día de hoy para que vean todos los mensajes de la fiesta
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const q = query(
            collection(db, 'notifications_history'), 
            where('timestamp', '>=', todayStart), // Ver todo lo de HOY
            orderBy('timestamp', 'desc')
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const docs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setNotifications(docs);
            
            if (docs.length > 0) {
                const newestTime = docs[0].timestamp?.toMillis() || Date.now();
                // Solo marcar como no leído si el mensaje es realmente nuevo DESDE que abrieron la app
                if (newestTime > lastReadTime) {
                    setHasUnread(true);
                }
            }
        });
        return () => unsubscribe();
    }, [isLoggedIn, lastReadTime]);

    const markNotificationsAsRead = () => {
        const now = Date.now();
        setLastReadTime(now);
        setHasUnread(false);
        localStorage.setItem('lastReadNotification', now.toString());
    };

    const handleLogin = (name) => {
        localStorage.setItem('guestName', name);
        setGuestName(name);
        setIsLoggedIn(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('guestName');
        setGuestName('');
        setIsLoggedIn(false);
        setCurrentView('thanks');
    };

    const openNotifications = () => {
        setIsNotificationsOpen(true);
        setHasUnread(false);
        const now = Date.now();
        setLastReadTime(now);
        localStorage.setItem('lastReadNotification', now.toString());
    };



    if (!isLoggedIn) {
        return <PartyLogin onLogin={handleLogin} />;
    }

    return (
        <div className="font-display text-[#e5e2e1] bg-[#131313] min-h-screen flex flex-col relative overflow-x-hidden">

            {/* Ambient Background Orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute -top-[10%] -left-[10%] w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(128,0,32,0.3)_0%,transparent_70%)] blur-[80px] opacity-60"></div>
                <div className="absolute top-[40%] -right-[20%] w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(123,44,191,0.25)_0%,transparent_70%)] blur-[100px] opacity-40"></div>
                <div className="absolute -bottom-[10%] left-[20%] w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(128,0,32,0.2)_0%,transparent_70%)] blur-[80px] opacity-50"></div>
            </div>

            {/* TopAppBar */}
            {!isLightboxActive && (
                <header className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-xl border-b border-white/10 shadow-[0_0_15px_rgba(128,0,32,0.3)]">
                    <div className="flex justify-between items-center w-full px-6 py-4 max-w-4xl mx-auto">
                        <button
                            onClick={() => setCurrentView('thanks')}
                            className="text-xl font-serif font-bold text-white tracking-tighter uppercase hover:text-brand-burgundy transition-colors"
                        >
                            {config ? `${config.brideName.charAt(0)} & ${config.groomName.charAt(0)}` : 'M & D'}
                        </button>
                        <div className="flex gap-4">
                            <button
                                onClick={openNotifications}
                                className="relative flex items-center justify-center w-10 h-10 rounded-full bg-white/5 border border-white/10 transition-all hover:bg-white/10 active:scale-95 shadow-inner"
                            >
                                <span className={`material-symbols-outlined text-[22px] transition-all duration-500 ${hasUnread ? 'text-brand-burgundy scale-110' : 'text-white/40'}`} style={{ fontVariationSettings: hasUnread ? "'FILL' 1" : "'FILL' 0" }}>
                                    notifications
                                </span>
                                {hasUnread && (
                                    <span className="absolute top-0 right-0 flex h-3 w-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-burgundy opacity-40"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-burgundy border-2 border-[#131313] shadow-[0_0_5px_rgba(128,0,32,0.6)]"></span>
                                    </span>
                                )}
                            </button>
                            <button onClick={handleLogout} className="material-symbols-outlined w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/30 hover:text-white transition-colors active:scale-95 duration-200" title="Cerrar sesión">logout</button>
                        </div>
                    </div>
                </header>
            )}

            {/* Notifications Modal Overlay */}
            <AnimatePresence>
                {isNotificationsOpen && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsNotificationsOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                        />
                        <motion.div 
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed bottom-0 left-0 right-0 h-[85vh] bg-[#1a1a1a] rounded-t-[32px] z-[101] flex flex-col border-t border-white/10"
                        >
                            <div className="p-6 flex flex-col h-full">
                                {/* Header del Modal */}
                                <div className="flex justify-between items-start mb-8">
                                    <div>
                                        <h2 className="text-2xl font-serif font-bold text-white mb-1">Avisos y Noticias</h2>
                                        <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Historial de la fiesta</p>
                                    </div>
                                    <button 
                                        onClick={() => setIsNotificationsOpen(false)}
                                        className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-white/50 hover:text-white"
                                    >
                                        <FaTimes />
                                    </button>
                                </div>

                                {/* Lista de Notificaciones */}
                                <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                                    {notifications.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-20 text-center opacity-20">
                                            <FaBell size={48} className="mb-4" />
                                            <p className="font-sans text-[10px] uppercase font-bold tracking-widest">No hay avisos todavía</p>
                                        </div>
                                    ) : (
                                        notifications.map((notif) => (
                                            <div key={notif.id} className="bg-white/5 p-4 rounded-2xl border border-white/5 relative overflow-hidden group">
                                                <div className="absolute top-0 left-0 w-1 h-full bg-brand-burgundy/40" />
                                                <div className="flex justify-between items-start mb-2">
                                                    <h3 className="font-sans text-[11px] font-black uppercase tracking-widest text-white/90">{notif.title}</h3>
                                                    <span className="text-[8px] text-white/30 font-bold">
                                                        {notif.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                <p className="text-[12px] text-white/60 font-medium leading-relaxed">{notif.body}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Main content */}
            <main className="flex-1 pt-24 pb-32 relative z-10 w-full max-w-4xl mx-auto">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentView}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className="h-full"
                    >
                        {currentView === 'thanks' && (
                            <div className="px-6 py-12 text-center space-y-8">
                                <motion.div 
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="bg-brand-burgundy/10 p-8 rounded-[40px] border border-brand-burgundy/20 relative"
                                >
                                    <span className="material-symbols-outlined text-6xl text-brand-burgundy mb-4 animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                                    <h2 className="font-serif text-4xl text-white mb-4">¡Gracias por estar!</h2>
                                    <p className="font-sans text-white/60 leading-relaxed italic">
                                        {config ? `${config.brideName} & ${config.groomName} • ${new Date(config.eventDate + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'M & D • 16 de Mayo, 2026'}<br/>
                                        La noche fue mágica porque vos estuviste ahí.
                                    </p>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="space-y-4"
                                >
                                    <div className="flex gap-2 w-full justify-center">
                                        <button 
                                            onClick={() => setCurrentView('wall')}
                                            className="flex-1 px-4 py-3 bg-brand-burgundy/20 border border-brand-burgundy/30 text-brand-burgundy font-bold uppercase tracking-[0.2em] text-[9px] rounded-2xl active:scale-95 transition-transform"
                                        >
                                            Ir al Muro
                                        </button>
                                        <button 
                                            onClick={() => setCurrentView('photos')}
                                            className="flex-1 px-4 py-3 bg-white/5 border border-white/10 text-white/80 font-bold uppercase tracking-[0.2em] text-[9px] rounded-2xl active:scale-95 transition-transform"
                                        >
                                            Ver Galería
                                        </button>
                                    </div>
                                    <p className="text-white/30 text-[10px] italic">¡Seguí subiendo fotos y compartiendo momentos!</p>
                                </motion.div>
                            </div>
                        )}
                        {currentView === 'photos' && (
                            <PartyPhotos 
                                guestName={guestName} 
                                onLightboxStateChange={setIsLightboxActive}
                            />
                        )}
                        {currentView === 'wall' && <PartyWall guestName={guestName} />}
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* BottomNavBar */}
            {!isLightboxActive && <BottomNavBar currentView={currentView} setCurrentView={setCurrentView} />}

            {/* Global Styles for Glass Elements */}
            <style>{`
                .glass-card {
                    background: rgba(255, 255, 255, 0.03);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-top: 1px solid rgba(255, 255, 255, 0.2);
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(128, 0, 32, 0.3);
                    border-radius: 10px;
                }
            `}</style>
        </div>
    );
};

export default PartyHub;
