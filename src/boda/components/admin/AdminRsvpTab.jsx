import React from 'react';
import { FaCheck, FaTimes, FaUtensils, FaChevronDown } from 'react-icons/fa';
import { AdminCard } from './AdminCard';

const AdminRsvpTab = ({ rsvps, deleteItem, hasMore, loadingMore, loadMore }) => {
    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate();
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours} h`;
        if (diffDays === 1) return 'Ayer';
        return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="space-y-4">
            {rsvps.map(rsvp => {
                const isRecent = rsvp.createdAt && (new Date() - rsvp.createdAt.toDate()) < 86400000; // Últimas 24h
                
                return (
                    <AdminCard key={rsvp.id} onDelete={() => deleteItem('rsvps', rsvp.id)}>
                        <div className="flex justify-between items-start pr-8">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-invitation-text">{rsvp.fullName}</h3>
                                    {isRecent && (
                                        <span className="bg-green-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full animate-pulse uppercase tracking-tighter">NUEVO</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3 mt-1">
                                    <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold 
                                        ${rsvp.attendance === 'yes' 
                                            ? 'bg-invitation-gold/20 text-invitation-brown border border-invitation-gold/40' 
                                            : 'bg-red-50 text-red-700/60 border border-red-100'}`}>
                                        {rsvp.attendance === 'yes' ? <FaCheck size={10} /> : <FaTimes size={10} />}
                                        {rsvp.attendance === 'yes' ? 'Confirmado' : 'No Asiste'}
                                    </div>
                                    <span className="text-[10px] font-bold text-[#4A2818]/40 uppercase tracking-widest">
                                        {formatTime(rsvp.createdAt)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    {(rsvp.dietaryRestrictions || rsvp.message) && (
                        <div className="bg-invitation-bg/80 p-3 rounded-xl text-sm text-invitation-text space-y-2 mt-3 border border-invitation-gold/30 shadow-inner">
                            {rsvp.dietaryRestrictions && (
                                <p className="flex items-center gap-2 font-bold text-orange-700/80 uppercase text-[10px] tracking-wider">
                                    <FaUtensils size={10} /> Menú Especial: {rsvp.dietaryRestrictions}
                                </p>
                            )}
                            {rsvp.message && (
                                <div className="relative pl-4 border-l-2 border-invitation-gold/40 py-1">
                                    <p className="italic font-serif text-[#4A2818] leading-relaxed text-[15px]">"{rsvp.message}"</p>
                                </div>
                            )}
                        </div>
                    )}
                    </AdminCard>
                );
            })}

            {hasMore && (
                <div className="pt-8 pb-12 text-center">
                    <button 
                        onClick={loadMore}
                        disabled={loadingMore}
                        className="px-8 py-3 bg-white border border-invitation-gold/40 text-invitation-brown rounded-full font-bold uppercase text-[10px] tracking-widest hover:bg-invitation-gold/10 transition-all shadow-sm disabled:opacity-50 inline-flex items-center gap-2"
                    >
                        {loadingMore ? 'Cargando...' : <><FaChevronDown /> Cargar más confirmaciones</>}
                    </button>
                </div>
            )}
        </div>
    );
};

export default AdminRsvpTab;
