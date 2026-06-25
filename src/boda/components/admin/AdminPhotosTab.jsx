import React, { useState } from 'react';
import { FaTrash, FaCamera, FaChevronDown, FaFilter, FaCopy, FaCheck } from 'react-icons/fa';
import { toast } from 'sonner';

export const AdminPhotosTab = ({ photos, deleteItem, hasMore, loadingMore, loadMore }) => {
    const [filterCategory, setFilterCategory] = useState('');
    const [copied, setCopied] = useState(false);

    const filteredPhotos = photos.filter(photo => {
        if (filterCategory && photo.category !== filterCategory) return false;
        return true;
    });

    const copyAllUrls = () => {
        const urls = filteredPhotos.map(p => p.url).join('\n');
        navigator.clipboard.writeText(urls);
        setCopied(true);
        toast.success(`${filteredPhotos.length} URLs copiadas al portapapeles`);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-6">
            {/* Toolbar de Administración */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-invitation-gold/20 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-invitation-brown/40 text-xs" />
                        <select 
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="pl-9 pr-8 py-2 bg-invitation-bg/50 border border-invitation-gold/30 rounded-full text-[10px] font-bold uppercase tracking-wider text-invitation-brown focus:outline-none focus:ring-2 focus:ring-invitation-gold/20 appearance-none cursor-pointer"
                        >
                            <option value="">Todos los álbumes</option>
                            <option value="fiesta">La Fiesta</option>
                            <option value="civil">El Civil</option>
                        </select>
                    </div>
                    <span className="text-[10px] font-bold text-invitation-brown/40 uppercase tracking-widest">
                        {filteredPhotos.length} Items
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={copyAllUrls}
                        className="flex items-center gap-2 px-4 py-2 bg-invitation-brown text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-brand-burgundy transition-all active:scale-95 shadow-md"
                    >
                        {copied ? <FaCheck /> : <FaCopy />}
                        {copied ? 'Copiado' : 'URLs'}
                    </button>
                    <button 
                        onClick={async () => {
                            if (!window.confirm('⚠️ ¿BOTÓN DE PÁNICO? Se borrarán TODAS las fotos definitivamente.')) return;
                            const toastId = toast.loading('Borrando todo...');
                            try {
                                for (const photo of photos) {
                                    await deleteItem('partyPhotos', photo.id, photo);
                                }
                                toast.success('Galería limpia', { id: toastId });
                            } catch (e) { toast.error('Error al limpiar', { id: toastId }); }
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-red-700 transition-all active:scale-95 shadow-md shadow-red-500/20"
                    >
                        <span className="material-symbols-outlined text-xs">skull</span> Pánico
                    </button>
                </div>
            </div>

            {/* Grilla de Fotos */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredPhotos.map(photo => (
                    <div key={photo.id} className="bg-white rounded-xl shadow-lg border border-invitation-gold overflow-hidden relative group transition-all hover:shadow-xl">
                        {photo.type === 'video' ? (
                            <div className="relative">
                                <video src={photo.url} className="w-full h-48 object-cover opacity-90 group-hover:opacity-100 transition-opacity" muted />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="bg-black/50 p-2 rounded-full text-white">
                                        <span className="material-symbols-outlined">play_arrow</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <img src={photo.url} alt="Wedding" className="w-full h-48 object-cover opacity-90 group-hover:opacity-100 transition-opacity" loading="lazy" />
                        )}
                        
                        {/* Botón de Moderación Flash */}
                        <button
                            onClick={() => {
                                if (window.confirm('¿Eliminar este contenido de forma permanente?')) {
                                    deleteItem('partyPhotos', photo.id, photo);
                                }
                            }}
                            className="absolute top-2 right-2 bg-red-600 text-white p-2.5 rounded-full shadow-lg hover:bg-red-700 transition-all opacity-0 group-hover:opacity-100 z-10 transform scale-90 group-hover:scale-100"
                            title="Eliminar al instante"
                        >
                            <FaTrash size={14} />
                        </button>

                        <div className="p-3">
                            <div className="flex flex-col gap-1 mb-2">
                                <div className="flex justify-between items-center gap-2">
                                    <p className="text-[10px] text-brand-burgundy font-black truncate leading-tight">Por {photo.author || 'Invitado'}</p>
                                    <span className={`text-[8px] font-sans font-bold uppercase tracking-wider px-2 py-0.5 rounded-full select-none shrink-0 ${
                                        photo.category === 'civil'
                                            ? 'bg-primary/10 text-primary border border-primary/20'
                                            : 'bg-brand-burgundy/10 text-brand-burgundy border border-brand-burgundy/20'
                                    }`}>
                                        {photo.category === 'civil' ? 'Civil' : 'Fiesta'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center border-t border-invitation-gold/10 pt-2">
                                <span className="text-[8px] text-invitation-brown/40 font-medium">
                                    {photo.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <a
                                    href={photo.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-invitation-brown/40 hover:text-invitation-gold transition-colors"
                                >
                                    <FaCamera size={12} />
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {hasMore && !filterCategory && (
                <div className="py-12 text-center">
                    <button 
                        onClick={loadMore}
                        disabled={loadingMore}
                        className="px-8 py-3 bg-white border border-invitation-gold/40 text-invitation-brown rounded-full font-bold uppercase text-[10px] tracking-widest hover:bg-invitation-gold/10 transition-all shadow-sm disabled:opacity-50 inline-flex items-center gap-2"
                    >
                        {loadingMore ? 'Cargando...' : <><FaChevronDown /> Cargar más fotos</>}
                    </button>
                </div>
            )}
        </div>
    );
};
