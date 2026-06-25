import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { collection, addDoc, query, orderBy, onSnapshot, doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../firebase';

const PartyMusic = ({ guestName }) => {
    const [search, setSearch] = useState('');
    const [queue, setQueue] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    
    const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

    // Almacenamos localmente por qué canciones ya votó el usuario
    const [votedSongs, setVotedSongs] = useState(() => {
        const saved = localStorage.getItem('votedSongs');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('votedSongs', JSON.stringify(votedSongs));
    }, [votedSongs]);

    useEffect(() => {
        console.log('--- ESTADO DE API YOUTUBE ---', YOUTUBE_API_KEY ? 'CONECTADA (OK)' : 'NO ENCONTRADA (ERROR)');
    }, [YOUTUBE_API_KEY]);

    const performSearch = async (queryText) => {
        if (!YOUTUBE_API_KEY) return;
        if (queryText.trim().length <= 2) return;
        
        setIsSearching(true);
        try {
            const response = await fetch(
                `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=5&q=${encodeURIComponent(queryText)}&type=video&key=${YOUTUBE_API_KEY}`
            );
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || 'Error API');
            }

            const data = await response.json();
            setSearchResults(data.items || []);
        } catch (error) {
            console.error("YouTube search error:", error.message);
            setSearchResults([]);
            if (error.message.includes('quota') || error.message.includes('403')) {
                toast.error("YouTube agotó su cuota diaria. Usá sugerencia manual.");
            }
        } finally {
            setIsSearching(false);
        }
    };

    // Búsqueda automática con delay (Debounce 500ms)
    useEffect(() => {
        if (!search.trim()) {
            setSearchResults([]);
            setIsSearching(false);
            return;
        }

        const timer = setTimeout(() => {
            performSearch(search);
        }, 500);

        return () => clearTimeout(timer);
    }, [search]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            performSearch(search);
        }
    };

    // Suscribirse a AMBAS colecciones (Playlist nueva y Sugerencias antiguas)
    useEffect(() => {
        const qPlaylist = query(collection(db, 'playlist_fiesta'), orderBy('createdAt', 'desc'));
        const qRequests = query(collection(db, 'music_requests'), orderBy('createdAt', 'desc'));
        
        let playlistData = [];
        let requestsData = [];

        const unsubPlaylist = onSnapshot(qPlaylist, (snapshot) => {
            playlistData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                hasVoted: votedSongs.includes(doc.id),
                isYoutube: true
            }));
            setQueue([...playlistData, ...requestsData].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
        });

        const unsubRequests = onSnapshot(qRequests, (snapshot) => {
            requestsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                hasVoted: votedSongs.includes(doc.id),
                isYoutube: false
            }));
            setQueue([...playlistData, ...requestsData].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
        });

        return () => {
            unsubPlaylist();
            unsubRequests();
        };
    }, [votedSongs]);

    const handleVote = async (id, currentHasVoted, isYoutube) => {
        const collectionName = isYoutube ? 'playlist_fiesta' : 'music_requests';
        const songRef = doc(db, collectionName, id);
        try {
            if (currentHasVoted) {
                await updateDoc(songRef, { votes: increment(-1) });
                setVotedSongs(prev => prev.filter(songId => songId !== id));
            } else {
                await updateDoc(songRef, { votes: increment(1) });
                setVotedSongs(prev => [...prev, id]);
            }
        } catch (error) {
            console.error("Error voting:", error);
            toast.error("Hubo un error al registrar tu voto.");
        }
    };

    const handleSuggest = async (selectedVideo = null) => {
        if (!selectedVideo && !search.trim()) {
            toast.error('Escribí una canción para sugerir');
            return;
        }
        
        const toastId = toast.loading('Procesando sugerencia...');
        try {
            const isManual = !selectedVideo;
            const searchTitle = isManual ? search.trim() : selectedVideo.snippet.title;
            const searchVideoId = isManual ? 'manual' : selectedVideo.id.videoId;

            // Buscar si ya existe en la lista para agrupar (más inteligente)
            const existingSong = queue.find(s => {
                const sTitle = s.title.toLowerCase().trim();
                const currentTitle = searchTitle.toLowerCase().trim();
                
                // Si es el mismo VideoID de YouTube
                if (!isManual && s.videoId === searchVideoId) return true;
                
                // Si el título es idéntico (ignorando mayúsculas/espacios)
                if (sTitle === currentTitle) return true;
                
                // Si uno contiene al otro (para casos como "La Morocha" vs "La Morocha - Luck Ra")
                // Pero solo si el título tiene más de 5 caracteres para evitar falsos positivos
                if (currentTitle.length > 5 && sTitle.length > 5) {
                    if (sTitle.includes(currentTitle) || currentTitle.includes(sTitle)) return true;
                }
                
                return false;
            });

            if (existingSong) {
                // Si ya existe, simplemente le sumamos un voto (si el usuario no votó ya)
                if (votedSongs.includes(existingSong.id)) {
                    toast.success(`"${existingSong.title}" ya está en la lista. ¡Seguro suena pronto!`, { id: toastId });
                    setSearch('');
                    setSearchResults([]);
                    return;
                }

                const collectionName = existingSong.videoId !== 'manual' ? 'playlist_fiesta' : 'music_requests';
                const songRef = doc(db, collectionName, existingSong.id);
                await updateDoc(songRef, { 
                    votes: increment(1),
                    lastRequestedAt: serverTimestamp() 
                });
                
                setVotedSongs(prev => [...prev, existingSong.id]);
                toast.success(`¡Sumaste un voto a "${existingSong.title}"!`, { id: toastId });
            } else {
                // Si no existe, creamos el documento nuevo
                const videoData = isManual ? {
                    videoId: 'manual',
                    title: searchTitle,
                    thumbnail: null,
                    requestedBy: guestName || 'Invitado',
                    votes: 1,
                    createdAt: serverTimestamp()
                } : {
                    videoId: searchVideoId,
                    title: searchTitle,
                    thumbnail: selectedVideo.snippet.thumbnails.medium.url,
                    requestedBy: guestName || 'Invitado',
                    votes: 1,
                    createdAt: serverTimestamp()
                };

                const docRef = await addDoc(collection(db, 'playlist_fiesta'), videoData);
                setVotedSongs(prev => [...prev, docRef.id]);
                toast.success(`¡"${videoData.title}" agregada a la lista!`, { id: toastId });
            }

            setSearch('');
            setSearchResults([]);
        } catch (error) {
            console.error("Error suggesting:", error);
            toast.error("No se pudo procesar la sugerencia.", { id: toastId });
        }
    };

    const filteredQueue = queue.filter(song => {
        if (!search.trim()) return true;
        const term = search.toLowerCase();
        const title = (song.title || '').toLowerCase();
        return title.includes(term);
    });

    return (
        <div className="px-6 relative pb-24">
            {/* Hero Header Premium */}
            <section className="mb-12 text-center pt-6">
                <div className="inline-block px-3 py-1 bg-brand-burgundy/10 border border-brand-burgundy/20 rounded-full mb-4">
                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-brand-burgundy">Playlist en vivo</span>
                </div>
                <h1 className="font-serif text-5xl text-white mb-3 font-bold italic">Musicalizá la Noche</h1>
                <p className="font-sans text-white/50 text-xs max-w-xs mx-auto leading-relaxed">
                    Buscá tus temas favoritos de YouTube y armemos juntos la pista de baile.
                </p>
            </section>

            {/* Search Bar Premium */}
            <section className="mb-12 sticky top-[80px] z-40">
                <div className="relative group">
                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                        <span className={`material-symbols-outlined transition-all duration-500 ${isSearching ? 'animate-spin text-brand-burgundy scale-125' : 'text-white/20'}`}>
                            {isSearching ? 'sync' : 'search'}
                        </span>
                    </div>
                    <input 
                        className={`w-full h-16 pl-16 pr-6 rounded-2xl glass-card focus:ring-2 focus:ring-brand-burgundy/30 focus:outline-none text-white transition-all placeholder:text-white/20 font-sans shadow-2xl bg-black/40 backdrop-blur-3xl border-white/5 group-hover:border-white/20`}
                        placeholder="Artista o canción..." 
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                </div>

                {/* YouTube Search Results Dropdown (DYNAMICS) */}
                <AnimatePresence>
                    {searchResults.length > 0 && (
                        <motion.div 
                            initial={{ opacity: 0, y: -20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -20, scale: 0.95 }}
                            className="mt-3 bg-[#121212]/95 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 relative max-h-[60vh] overflow-y-auto custom-scrollbar ring-1 ring-white/5"
                        >
                            <div className="px-6 py-3 bg-white/5 border-b border-white/5 flex justify-between items-center sticky top-0 z-10 backdrop-blur-md">
                                <p className="text-[9px] uppercase font-black tracking-widest text-white/30">Resultados de YouTube</p>
                                <button onClick={() => setSearchResults([])} className="text-[9px] font-bold text-brand-burgundy hover:text-white transition-colors">CERRAR</button>
                            </div>
                            {searchResults.map((video) => (
                                <button 
                                    key={video.id.videoId}
                                    onClick={() => handleSuggest(video)}
                                    className="w-full flex items-center gap-4 p-5 hover:bg-brand-burgundy/10 transition-all border-b border-white/5 last:border-0 text-left group"
                                >
                                    <div className="relative w-20 h-12 shrink-0 rounded-xl overflow-hidden bg-black shadow-lg">
                                        <img src={video.snippet.thumbnails.default.url} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="" />
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-transparent transition-all">
                                            <span className="material-symbols-outlined text-white/50 text-sm opacity-0 group-hover:opacity-100 scale-50 group-hover:scale-100 transition-all">add</span>
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[13px] font-bold text-white line-clamp-1 group-hover:text-brand-burgundy transition-colors" dangerouslySetInnerHTML={{ __html: video.snippet.title }}></p>
                                        <p className="text-[10px] text-white/40 mt-0.5 truncate font-medium">
                                            {video.snippet.channelTitle}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                {search.trim() !== '' && searchResults.length === 0 && !isSearching && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mt-6"
                    >
                        <div className="glass-card p-8 rounded-[32px] border border-brand-burgundy/20 flex flex-col items-center text-center gap-5 bg-gradient-to-b from-brand-burgundy/10 to-black/20 shadow-xl">
                            <div className="w-14 h-14 bg-brand-burgundy/20 rounded-full flex items-center justify-center border border-brand-burgundy/30 shadow-[0_0_20px_rgba(128,0,32,0.3)]">
                                <span className="material-symbols-outlined text-brand-burgundy text-3xl animate-pulse">music_note</span>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-white font-serif text-2xl font-bold italic">¡Lo buscamos por vos!</h3>
                                <p className="text-white/40 text-[11px] px-4 leading-relaxed">
                                    No encontramos el video exacto en YouTube, pero sugerilo igual y el DJ se encarga.
                                </p>
                            </div>
                            <button 
                                onClick={() => handleSuggest()}
                                className="w-full py-4 bg-brand-burgundy text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-lg active:scale-95 transition-all border border-white/10"
                            >
                                SUGERIR "{search.toUpperCase()}"
                            </button>
                        </div>
                    </motion.div>
                )}
            </section>

            {/* Playlist List Premium */}
            <section className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h2 className="font-serif text-3xl text-white font-bold italic">Lo más votado</h2>
                    <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-burgundy animate-pulse shadow-[0_0_8px_#800020]"></span>
                        <span className="font-sans text-[9px] font-black uppercase tracking-widest text-white/50">En vivo</span>
                    </div>
                </div>

                <div className="space-y-3">
                    {filteredQueue
                        .sort((a, b) => {
                            // Primero por votos desc
                            if ((b.votes || 0) !== (a.votes || 0)) return (b.votes || 0) - (a.votes || 0);
                            // Luego por fecha desc
                            return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
                        })
                        .length > 0 ? (
                        filteredQueue.map((song) => (
                            <motion.div 
                                layout
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                key={song.id} 
                                className={`glass-card p-4 rounded-2xl flex items-center gap-5 group hover:bg-white/5 transition-all ${
                                    song.videoId === 'manual' ? 'border-white/5 opacity-80' : 'border-white/10'
                                }`}
                            >
                                <div className="relative w-16 h-16 shrink-0 overflow-hidden rounded-xl shadow-2xl bg-black/60 flex items-center justify-center border border-white/10">
                                    {song.thumbnail ? (
                                        <img src={song.thumbnail} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt={song.title} />
                                    ) : (
                                        <div className="flex flex-col items-center">
                                            <span className="material-symbols-outlined text-brand-burgundy text-2xl">mic_external_on</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-grow min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        {song.videoId === 'manual' && (
                                            <span className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[7px] font-black text-white/40 uppercase tracking-tighter">Pedido al DJ</span>
                                        )}
                                        {song.votes > 5 && (
                                            <span className="px-1.5 py-0.5 bg-brand-burgundy/20 border border-brand-burgundy/30 rounded text-[7px] font-black text-brand-burgundy uppercase tracking-tighter animate-pulse">🔥 Tendencia</span>
                                        )}
                                    </div>
                                    <h3 className="font-sans text-sm text-white truncate font-bold leading-tight group-hover:text-brand-burgundy transition-colors" dangerouslySetInnerHTML={{ __html: song.title }}></h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] text-white/30 font-medium truncate">Sugerido por {song.requestedBy}</span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center gap-1 min-w-[45px]">
                                    <button 
                                        onClick={() => handleVote(song.id, song.hasVoted, song.isYoutube)}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-125 ${
                                            song.hasVoted ? 'bg-brand-burgundy/20 text-brand-burgundy shadow-[0_0_15px_rgba(128,0,32,0.3)]' : 'bg-white/5 text-white/20 hover:text-white'
                                        }`}
                                    >
                                        <span 
                                            className="material-symbols-outlined text-[20px]"
                                            style={{ fontVariationSettings: song.hasVoted ? "'FILL' 1" : "'FILL' 0" }}
                                        >
                                            favorite
                                        </span>
                                    </button>
                                    <span className={`font-sans text-[10px] font-black ${song.hasVoted ? 'text-brand-burgundy' : 'text-white/30'}`}>
                                        {song.votes || 0}
                                    </span>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="text-center py-24 glass-card rounded-3xl border-dashed border-white/10">
                            <span className="material-symbols-outlined text-5xl text-white/10 mb-4">queue_music</span>
                            <p className="font-sans text-[10px] font-black uppercase tracking-[0.3em] text-white/20">La pista está esperando...</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default PartyMusic;
