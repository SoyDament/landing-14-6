import React, { useState } from 'react';
import { FaMusic, FaLink, FaTrash, FaCheck, FaExternalLinkAlt, FaPlay, FaEdit, FaTimes, FaClone, FaChevronDown, FaYoutube } from 'react-icons/fa';

const AdminMusicTab = ({ music, deleteItem, updateItem, addItem, migrateToPlaylist, migrateAll, clearDuplicates, hasMore, loadingMore, loadMore }) => {
    const [editingId, setEditingId] = useState(null);
    const [tempUrl, setTempUrl] = useState('');
    const [filter, setFilter] = useState('all'); // all, manual, linked
    
    // States for editing details (Title, Artist, Requested By)
    const [editingDetailsId, setEditingDetailsId] = useState(null);
    const [tempTitle, setTempTitle] = useState('');
    const [tempArtist, setTempArtist] = useState('');
    const [tempRequestedBy, setTempRequestedBy] = useState('');

    // States for adding new song
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newArtist, setNewArtist] = useState('');
    const [newRequestedBy, setNewRequestedBy] = useState('');

    const extractVideoId = (url) => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    const handleSaveLink = async (id) => {
        const videoId = extractVideoId(tempUrl);
        if (!videoId && tempUrl.trim() !== '') {
            alert('Por favor, ingresá un link de YouTube válido.');
            return;
        }

        const data = {
            youtubeUrl: tempUrl,
            videoId: videoId || null,
            thumbnail: videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null
        };

        const success = await updateItem('music_requests', id, data);
        if (success) {
            setEditingId(null);
            setTempUrl('');
        }
    };

    const startEditing = (song) => {
        setEditingId(song.id);
        setTempUrl(song.youtubeUrl || '');
    };

    const startEditingDetails = (song) => {
        setEditingDetailsId(song.id);
        setTempTitle(song.title || song.songTitle || '');
        setTempArtist(song.artist || '');
        setTempRequestedBy(song.requestedBy || '');
    };

    const handleSaveDetails = async (id) => {
        const data = {
            title: tempTitle,
            artist: tempArtist,
            requestedBy: tempRequestedBy
        };
        const success = await updateItem('music_requests', id, data);
        if (success) {
            setEditingDetailsId(null);
        }
    };

    const startSplitting = (song) => {
        setNewTitle(''); 
        setNewArtist('');
        setNewRequestedBy(song.requestedBy || 'Invitado');
        setIsAddingNew(true);
    };

    const handleAddNew = async () => {
        if (!newTitle.trim()) return;
        const data = {
            title: newTitle,
            artist: newArtist,
            requestedBy: newRequestedBy || 'Administrador',
            votes: 1
        };
        const success = await addItem('music_requests', data);
        if (success) {
            setIsAddingNew(false);
            setNewTitle('');
            setNewArtist('');
            setNewRequestedBy('');
        }
    };

    const handleSearchYT = (song) => {
        const query = encodeURIComponent(`${song.title || song.songTitle} ${song.artist || ''}`);
        window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
    };

    const handleMigrate = async (song) => {
        if (!song.videoId) {
            alert('Primero tenés que vincular un link de YouTube para migrar esta canción.');
            return;
        }

        const songData = {
            videoId: song.videoId,
            title: song.title || song.songTitle || 'Sin título',
            thumbnail: song.thumbnail || null,
            requestedBy: song.requestedBy || 'Invitado',
            votes: song.votes || 1
        };

        await migrateToPlaylist(song.id, songData);
    };

    const filteredMusic = music.filter(song => {
        if (filter === 'manual') return !song.videoId;
        if (filter === 'linked') return !!song.videoId;
        return true;
    }).sort((a,b) => (b.votes||0) - (a.votes||0));

    return (
        <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] border border-invitation-gold/20 shadow-2xl overflow-hidden animate-fadeIn mb-8">
            <div className="p-6 border-b border-invitation-gold/10 bg-invitation-gold/5 flex flex-col gap-6">
                <div className="flex justify-between items-center flex-wrap gap-4">
                    <div>
                        <h2 className="text-xl font-serif text-invitation-brown leading-none">Gestión de Música</h2>
                        <p className="text-[10px] text-invitation-brown/60 uppercase tracking-widest font-bold mt-2">Sugerencias y pedidos de invitados</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {!isAddingNew && (
                            <div className="flex gap-2">
                                <button
                                    onClick={migrateAll}
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-700 transition-all active:scale-95 shadow-md flex items-center gap-2"
                                    title="Pasar todas las sugerencias a la playlist oficial"
                                >
                                    <FaCheck size={10} /> Migrar Todo
                                </button>
                                <button
                                    onClick={clearDuplicates}
                                    className="px-4 py-2 bg-amber-500 text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-amber-600 transition-all active:scale-95 shadow-md flex items-center gap-2"
                                    title="Eliminar canciones repetidas de la playlist"
                                >
                                    <FaClone size={10} /> Limpiar Duplicados
                                </button>
                                <button onClick={() => setIsAddingNew(true)} className="bg-invitation-gold text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-sm hover:bg-invitation-brown transition-colors uppercase tracking-widest flex items-center gap-1">+ Añadir</button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Filtros de Lista */}
                <div className="flex gap-2 p-1 bg-invitation-gold/10 rounded-2xl w-fit border border-invitation-gold/5">
                    <button 
                        onClick={() => setFilter('all')}
                        className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'all' ? 'bg-invitation-gold text-white shadow-sm' : 'text-invitation-brown/50 hover:text-invitation-brown'}`}
                    >
                        Ver Todos ({music.length})
                    </button>
                    <button 
                        onClick={() => setFilter('manual')}
                        className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'manual' ? 'bg-amber-500 text-white shadow-sm' : 'text-invitation-brown/50 hover:text-invitation-brown'}`}
                    >
                        Solo Manuales ({music.filter(s => !s.videoId).length})
                    </button>
                    <button 
                        onClick={() => setFilter('linked')}
                        className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'linked' ? 'bg-emerald-600 text-white shadow-sm' : 'text-invitation-brown/50 hover:text-invitation-brown'}`}
                    >
                        Solo con Link ({music.filter(s => !!s.videoId).length})
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-invitation-bg/30 text-[10px] uppercase tracking-widest font-black text-invitation-brown/60">
                            <th className="px-6 py-4 w-12 text-center">#</th>
                            <th className="px-4 py-4 w-20">Portada</th>
                            <th className="px-4 py-4">Canción / Artista</th>
                            <th className="px-4 py-4 text-center">Votos</th>
                            <th className="px-4 py-4">Link</th>
                            <th className="px-6 py-4 text-right w-24">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-invitation-gold/5">
                        {isAddingNew && (
                            <tr className="bg-emerald-50/50">
                                <td className="px-6 py-4 text-center font-bold text-emerald-600">+</td>
                                <td className="px-4 py-4"><div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center"><FaMusic className="text-emerald-500/50" /></div></td>
                                <td className="px-4 py-4">
                                    <div className="flex flex-col gap-2 p-2 bg-white rounded-lg border border-emerald-200">
                                        <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Título" className="text-sm font-bold outline-none border-b border-emerald-100" />
                                        <input type="text" value={newArtist} onChange={e => setNewArtist(e.target.value)} placeholder="Artista" className="text-xs outline-none border-b border-emerald-100" />
                                        <input type="text" value={newRequestedBy} onChange={e => setNewRequestedBy(e.target.value)} placeholder="Sugerido por" className="text-xs text-emerald-600/70 outline-none" />
                                        <div className="flex justify-end gap-2 mt-2">
                                            <button onClick={() => setIsAddingNew(false)} className="text-[10px] uppercase font-bold text-red-500">Cancelar</button>
                                            <button onClick={handleAddNew} className="text-[10px] uppercase font-bold text-emerald-600">Guardar</button>
                                        </div>
                                    </div>
                                </td>
                                <td></td><td></td><td></td>
                            </tr>
                        )}
                        {filteredMusic.map((song, index) => (
                            <tr key={song.id} className="hover:bg-invitation-gold/5 transition-colors group">
                                <td className="px-6 py-4 text-center font-serif text-invitation-brown font-bold text-lg opacity-40">{index + 1}</td>
                                <td className="px-4 py-4">
                                    <div className="relative w-14 h-14 bg-invitation-bg rounded-xl border border-invitation-gold/20 flex items-center justify-center overflow-hidden shadow-sm">
                                        {song.thumbnail ? <img src={song.thumbnail} alt="thumb" className="w-full h-full object-cover" /> : <FaMusic className="text-invitation-gold/30" />}
                                    </div>
                                </td>
                                <td className="px-4 py-4">
                                    {editingDetailsId === song.id ? (
                                        <div className="flex flex-col gap-2 p-2 bg-white rounded-lg border border-invitation-gold/30 shadow-inner">
                                            <input type="text" value={tempTitle} onChange={e => setTempTitle(e.target.value)} placeholder="Título" className="text-sm font-bold outline-none border-b border-gray-100 pb-1" />
                                            <input type="text" value={tempArtist} onChange={e => setTempArtist(e.target.value)} placeholder="Artista" className="text-xs outline-none border-b border-gray-100 pb-1" />
                                            <input type="text" value={tempRequestedBy} onChange={e => setTempRequestedBy(e.target.value)} placeholder="Sugerido por" className="text-[10px] uppercase font-bold text-blue-500 outline-none" />
                                            <div className="flex justify-end gap-2 mt-2">
                                                <button onClick={() => setEditingDetailsId(null)} className="text-[10px] uppercase font-bold text-red-400">X</button>
                                                <button onClick={() => handleSaveDetails(song.id)} className="text-[10px] uppercase font-bold text-emerald-600">OK</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="cursor-pointer" onClick={() => startEditingDetails(song)} title="Click para editar detalles">
                                            <h3 className="font-bold text-invitation-text text-sm truncate">{song.title || song.songTitle || 'Sin título'}</h3>
                                            <p className="text-invitation-brown/60 text-[11px] truncate">{song.artist || 'Sin artista'}</p>
                                            {song.requestedBy && (
                                                <p className="text-[9px] font-black uppercase text-blue-500 mt-1 truncate tracking-widest">Sugerido por: {song.requestedBy}</p>
                                            )}
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-4 text-center"><span className="text-xs font-black text-invitation-brown">❤️ {song.votes || 0}</span></td>
                                <td className="px-4 py-4">
                                    <div className="flex flex-col gap-2">
                                        {editingId === song.id ? (
                                            <div className="flex flex-col gap-2 p-2 bg-white rounded-xl border border-blue-200 shadow-lg min-w-[150px]">
                                                <input 
                                                    type="text" 
                                                    value={tempUrl} 
                                                    onChange={e => setTempUrl(e.target.value)} 
                                                    placeholder="Pegar link de YT..." 
                                                    className="text-[10px] outline-none border-b border-gray-100 pb-1 font-sans"
                                                    autoFocus
                                                />
                                                <div className="flex justify-end gap-3">
                                                    <button onClick={() => setEditingId(null)} className="text-[9px] uppercase font-black text-gray-400 hover:text-red-500">X</button>
                                                    <button onClick={() => handleSaveLink(song.id)} className="text-[9px] uppercase font-black text-emerald-600 hover:scale-110">Listo</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <button onClick={() => startEditing(song)} className={`text-[10px] font-bold px-3 py-1 rounded-full border transition-all ${song.youtubeUrl ? 'bg-blue-50 text-blue-500 border-blue-200' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>
                                                    {song.youtubeUrl ? 'Cambiar Link' : '+ Vincular'}
                                                </button>
                                                {!song.youtubeUrl && (
                                                    <button onClick={() => handleSearchYT(song)} className="text-[9px] font-bold text-red-500 uppercase tracking-tighter flex items-center gap-1 hover:underline">
                                                        <FaYoutube size={10} /> Buscar en YT
                                                    </button>
                                                )}
                                                {song.videoId && (
                                                    <button 
                                                        onClick={() => handleMigrate(song)}
                                                        className="bg-emerald-600 text-white text-[9px] font-black uppercase px-2 py-1 rounded-lg shadow-sm hover:bg-emerald-700 transition-all flex items-center justify-center gap-1"
                                                    >
                                                        <FaCheck size={8} /> Migrar
                                                    </button>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => startSplitting(song)} className="text-blue-300 hover:text-blue-500" title="Duplicar"><FaClone size={12} /></button>
                                        <button onClick={() => deleteItem('music_requests', song.id)} className="text-red-300 hover:text-red-500" title="Eliminar"><FaTrash size={12} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {hasMore && (
                    <div className="p-6 text-center border-t border-invitation-gold/10">
                        <button onClick={loadMore} disabled={loadingMore} className="text-[10px] font-bold uppercase tracking-widest text-invitation-gold hover:text-invitation-brown disabled:opacity-50">
                            {loadingMore ? 'Cargando...' : <><FaChevronDown className="inline mr-2" /> Ver más sugerencias antiguas</>}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminMusicTab;
