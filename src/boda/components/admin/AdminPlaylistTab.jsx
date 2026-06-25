import React, { useState, useEffect } from 'react';
import { FaYoutube, FaTrash, FaExternalLinkAlt, FaChevronDown, FaUser, FaSearch, FaPlusCircle, FaSync } from 'react-icons/fa';
import { toast } from 'sonner';

const AdminPlaylistTab = ({ playlist, deleteItem, addItem, hasMore, loadingMore, loadMore }) => {
    const [search, setSearch] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

    const performSearch = async (queryText) => {
        if (!YOUTUBE_API_KEY || queryText.trim().length <= 2) return;
        setIsSearching(true);
        try {
            const response = await fetch(
                `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=5&q=${encodeURIComponent(queryText)}&type=video&key=${YOUTUBE_API_KEY}`
            );
            if (!response.ok) throw new Error('Error API');
            const data = await response.json();
            setSearchResults(data.items || []);
        } catch (error) {
            console.error("YouTube search error:", error);
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    useEffect(() => {
        if (!search.trim()) {
            setSearchResults([]);
            return;
        }
        const timer = setTimeout(() => performSearch(search), 500);
        return () => clearTimeout(timer);
    }, [search]);

    const handleAddDirect = async (video) => {
        const toastId = toast.loading('Añadiendo...');
        const success = await addItem('playlist_fiesta', {
            videoId: video.id.videoId,
            title: video.snippet.title || 'Video sin título',
            thumbnail: video.snippet.thumbnails?.medium?.url || video.snippet.thumbnails?.default?.url || null,
            requestedBy: 'Administrador',
            votes: 1
        });
        if (success) {
            setSearch('');
            setSearchResults([]);
            toast.success('¡Añadida a la lista!', { id: toastId });
        }
    };

    const handleOpenInYoutube = () => {
        const videoIds = playlist
            .filter(item => item.videoId && item.videoId !== 'manual')
            .map(item => item.videoId)
            .join(',');
            
        if (!videoIds) {
            alert('No hay videos de YouTube válidos para reproducir.');
            return;
        }

        const url = `https://www.youtube.com/watch_videos?video_ids=${videoIds}`;
        window.open(url, '_blank');
    };

    return (
        <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] border border-invitation-gold/20 shadow-2xl overflow-hidden animate-fadeIn mb-8">
            <div className="p-6 border-b border-invitation-gold/10 bg-invitation-gold/5 flex justify-between items-center flex-wrap gap-4">
                <div>
                    <h2 className="text-xl font-serif text-invitation-brown leading-none">Playlist de YouTube (Real)</h2>
                    <p className="text-[10px] uppercase font-bold tracking-widest text-invitation-gold mt-2">Videos acumulados en playlist_fiesta</p>
                </div>
                <button 
                    onClick={handleOpenInYoutube}
                    className="flex items-center gap-2 bg-red-600 text-white px-5 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg hover:scale-[1.02] active:scale-95"
                >
                    <FaYoutube size={16} />
                    Abrir todo en YouTube
                </button>
            </div>

            {/* BUSCADOR DIRECTO */}
            <div className="p-6 bg-invitation-gold/5 border-b border-invitation-gold/10">
                <div className="relative group">
                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                        {isSearching ? <FaSync size={14} className="animate-spin text-red-500" /> : <FaSearch size={14} className="text-gray-400 group-focus-within:text-red-500 transition-colors" />}
                    </div>
                    <input 
                        type="text" 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar canción para añadir a la lista oficial..." 
                        className="w-full h-14 pl-14 pr-6 rounded-2xl bg-white border border-invitation-gold/20 focus:ring-2 focus:ring-red-500 focus:outline-none transition-all placeholder:text-gray-400 text-sm font-bold shadow-inner"
                    />
                </div>

                {/* RESULTADOS BUSQUEDA */}
                {searchResults.length > 0 && (
                    <div className="mt-2 bg-white border border-invitation-gold/20 rounded-2xl overflow-hidden shadow-2xl animate-fadeIn max-h-[60vh] overflow-y-auto relative z-50">
                        <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                            <p className="text-[9px] uppercase font-black tracking-widest text-gray-400">Resultados de YouTube</p>
                            <button onClick={() => setSearchResults([])} className="text-[9px] font-black text-gray-300 hover:text-red-500">CERRAR</button>
                        </div>
                        {searchResults.map((video) => (
                            <button 
                                key={video.id.videoId}
                                onClick={() => handleAddDirect(video)}
                                className="w-full flex items-center gap-4 p-4 hover:bg-red-50/50 transition-colors border-b border-gray-50 last:border-0 text-left group"
                            >
                                <div className="relative w-20 h-12 shrink-0 rounded-lg overflow-hidden bg-black shadow-md border border-gray-100">
                                    <img src={video.snippet.thumbnails.default.url} className="w-full h-full object-cover" alt="" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-invitation-text line-clamp-1 group-hover:text-red-600 transition-colors" dangerouslySetInnerHTML={{ __html: video.snippet.title }}></p>
                                    <p className="text-[10px] text-gray-400 mt-0.5 truncate uppercase tracking-tighter">
                                        {video.snippet.channelTitle}
                                    </p>
                                </div>
                                <FaPlusCircle className="text-red-500 opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-110 shrink-0" />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-invitation-bg/30 text-[10px] uppercase tracking-widest font-black text-invitation-brown/60">
                            <th className="px-6 py-4 w-12 text-center">#</th>
                            <th className="px-4 py-4 w-24">Miniatura</th>
                            <th className="px-4 py-4">Título del Video</th>
                            <th className="px-4 py-4">Pedido por</th>
                            <th className="px-4 py-4 text-center">Votos</th>
                            <th className="px-6 py-4 text-right w-24">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-invitation-gold/5">
                        {playlist.map((item, index) => (
                            <tr key={item.id} className="hover:bg-invitation-gold/5 transition-colors group">
                                <td className="px-6 py-4 text-center font-serif text-invitation-brown font-bold text-lg opacity-40">{index + 1}</td>
                                <td className="px-4 py-4">
                                    <div className="relative w-20 h-12 bg-black rounded-lg overflow-hidden shadow-sm border border-white/10">
                                        {item.thumbnail ? (
                                            <img src={item.thumbnail} alt="thumb" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gray-100">
                                                <FaYoutube className="text-gray-300" />
                                            </div>
                                        )}
                                        {item.videoId !== 'manual' && (
                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                                                <a 
                                                    href={`https://youtube.com/watch?v=${item.videoId}`} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="text-white hover:scale-110 transition-transform"
                                                >
                                                    <FaExternalLinkAlt size={14} />
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    <h3 className="font-bold text-invitation-text text-sm line-clamp-2" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                                    {item.videoId !== 'manual' && (
                                        <p className="text-[9px] font-mono text-invitation-brown/40 mt-1 uppercase tracking-tighter">ID: {item.videoId}</p>
                                    )}
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-blue-400">
                                            <FaUser size={10} />
                                        </div>
                                        <span className="text-xs font-medium text-invitation-brown/70">{item.requestedBy || 'Anónimo'}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-center">
                                    <span className="text-xs font-black text-brand-burgundy px-2 py-1 bg-brand-burgundy/5 rounded-lg border border-brand-burgundy/10">
                                        ❤️ {item.votes || 0}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button 
                                        onClick={() => deleteItem('playlist_fiesta', item.id)}
                                        className="text-red-300 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-all"
                                        title="Eliminar de la playlist"
                                    >
                                        <FaTrash size={14} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                
                {playlist.length === 0 && (
                    <div className="p-20 text-center text-invitation-brown/20 italic">
                        No hay videos en la playlist aún.
                    </div>
                )}

                {hasMore && (
                    <div className="p-6 text-center border-t border-invitation-gold/10">
                        <button onClick={loadMore} disabled={loadingMore} className="text-[10px] font-bold uppercase tracking-widest text-invitation-gold hover:text-invitation-brown disabled:opacity-50">
                            {loadingMore ? 'Cargando...' : <><FaChevronDown className="inline mr-2" /> Cargar más videos</>}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPlaylistTab;
