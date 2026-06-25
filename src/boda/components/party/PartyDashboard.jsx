import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../../firebase';

const PartyDashboard = ({ guestName, onNavigate }) => {
    const [stats, setStats] = useState({
        lastPhotos: [],
        topSong: null,
        lastMessage: null,
        photoCount: 0
    });

    useEffect(() => {
        // 1. Fotos Recientes
        const qPhotos = query(collection(db, 'partyPhotos'), orderBy('createdAt', 'desc'), limit(2));
        const unsubPhotos = onSnapshot(qPhotos, (snap) => {
            setStats(prev => ({ 
                ...prev, 
                lastPhotos: snap.docs.map(d => ({
                    url: d.data().url,
                    type: d.data().type || 'image'
                })).filter(p => p.url),
                photoCount: snap.size 
            }));
        });

        // 2. Canción más votada
        const qMusic = query(collection(db, 'music_requests'), orderBy('votes', 'desc'), limit(1));
        const unsubMusic = onSnapshot(qMusic, (snap) => {
            if (!snap.empty) {
                setStats(prev => ({ ...prev, topSong: snap.docs[0].data() }));
            }
        });

        // 3. Último mensaje del muro
        const qWall = query(collection(db, 'live_messages'), orderBy('timestamp', 'desc'), limit(1));
        const unsubWall = onSnapshot(qWall, (snap) => {
            if (!snap.empty) {
                setStats(prev => ({ ...prev, lastMessage: snap.docs[0].data() }));
            }
        });

        return () => {
            unsubPhotos();
            unsubMusic();
            unsubWall();
        };
    }, []);

    return (
        <div className="px-6 space-y-12">
            {/* Header Section */}
            <header className="text-center space-y-4 pt-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                    <span className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_#7B2CBF]"></span>
                    {/* Etiqueta removida */}
                </div>
                <h1 className="font-serif text-4xl md:text-5xl text-white leading-tight font-bold tracking-tighter">
                    ¡Que empiece<br/> la fiesta, {guestName}!
                </h1>
                <p className="font-sans text-lg text-white/60 max-w-md mx-auto leading-relaxed">
                    Tu espacio para compartir y vivir los mejores momentos de la noche.
                </p>
            </header>

            {/* Vertical Grid Dashboard */}
            <div className="grid grid-cols-1 gap-6">
                
                {/* Gallery Card */}
                <div 
                    onClick={() => onNavigate('photos')}
                    className="glass-card rounded-2xl p-6 group cursor-pointer hover:bg-white/10 transition-all duration-300"
                >
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 flex-shrink-0 bg-brand-burgundy/20 rounded-xl flex items-center justify-center border border-brand-burgundy/30">
                            <span className="material-symbols-outlined text-brand-burgundy text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>photo_camera</span>
                        </div>
                        <div className="flex-grow space-y-1">
                            <h2 className="font-serif text-2xl text-white font-medium">Fotos</h2>
                            <p className="font-sans text-white/60 text-sm">Captura y compartí cada momento.</p>
                        </div>
                        <span className="material-symbols-outlined text-white/20 group-hover:text-brand-burgundy transition-colors">chevron_right</span>
                    </div>
                    
                    <div className="mt-6 grid grid-cols-3 gap-2 h-24">
                        {stats.lastPhotos.map((photo, i) => (
                            <div key={i} className="rounded-lg overflow-hidden relative border border-white/10 bg-black/20">
                                {photo.type === 'video' ? (
                                    <video src={photo.url} className="w-full h-full object-cover opacity-60" muted playsInline />
                                ) : (
                                    <img src={photo.url} className="w-full h-full object-cover opacity-80" alt={`Recent ${i}`} />
                                )}
                            </div>
                        ))}
                        <div className="rounded-lg overflow-hidden relative border border-white/10 bg-white/5 flex items-center justify-center">
                            <span className="font-sans text-[10px] uppercase tracking-widest font-bold text-white/40">Galería</span>
                        </div>
                    </div>
                </div>

                {/* Music Card */}
                <div 
                    onClick={() => onNavigate('music')}
                    className="glass-card rounded-2xl p-6 group cursor-pointer hover:bg-white/10 transition-all duration-300"
                >
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 flex-shrink-0 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/30">
                            <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>music_note</span>
                        </div>
                        <div className="flex-grow space-y-1">
                            <h2 className="font-serif text-2xl text-white font-medium">Música</h2>
                            <p className="font-sans text-white/60 text-sm">Votá por la próxima canción o pedí un tema.</p>
                        </div>
                        <span className="material-symbols-outlined text-white/20 group-hover:text-primary transition-colors">chevron_right</span>
                    </div>
                    
                    {/* Mini Music Player UI */}
                    <div className="mt-6 flex items-center gap-4 px-4 py-3 bg-black/40 rounded-xl border border-white/5">
                        <span className="material-symbols-outlined text-primary animate-pulse">graphic_eq</span>
                        <div className="flex-grow overflow-hidden">
                            <p className="font-sans text-[10px] font-bold text-primary uppercase tracking-widest truncate">Más Votada</p>
                            <p className="font-sans text-white truncate text-sm">
                                {stats.topSong ? `${stats.topSong.title} - ${stats.topSong.artist || 'DJ'}` : '¡Sumá tu canción favorita!'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Wall Card */}
                <div 
                    onClick={() => onNavigate('wall')}
                    className="glass-card rounded-2xl p-6 group cursor-pointer hover:bg-white/10 transition-all duration-300"
                >
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 flex-shrink-0 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                            <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>forum</span>
                        </div>
                        <div className="flex-grow space-y-1">
                            <h2 className="font-serif text-2xl text-white font-medium">Muro</h2>
                            <p className="font-sans text-white/60 text-sm">Enviá tus mensajes y deseos a los novios.</p>
                        </div>
                        <span className="material-symbols-outlined text-white/20 group-hover:text-white transition-colors">chevron_right</span>
                    </div>
                    
                    {/* Wall Preview */}
                    <div className="mt-6 space-y-2">
                        <div className="bg-white/5 px-4 py-3 rounded-xl text-sm font-sans text-white/70 italic border-l-2 border-brand-burgundy">
                            {stats.lastMessage ? `"${stats.lastMessage.text}"` : "Dejen sus mensajes a los novios aquí..."}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PartyDashboard;
