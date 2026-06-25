import React, { useState } from 'react';
import { AdminCard } from './AdminCard';
import { FaSearch, FaCommentSlash, FaSkullCrossbones } from 'react-icons/fa';
import { toast } from 'sonner';

export const AdminMessagesTab = ({ messages, deleteItem }) => {
    const [search, setSearch] = useState('');

    const clearAllMessages = async () => {
        if (!window.confirm('⚠️ ¿ESTÁS SEGURO? Se borrarán TODOS los mensajes del muro definitivamente.')) return;
        const toastId = toast.loading('Limpiando muro...');
        try {
            for (const msg of messages) {
                await deleteItem('live_messages', msg.id);
            }
            toast.success('Muro limpio', { id: toastId });
        } catch (error) {
            toast.error('Error al limpiar', { id: toastId });
        }
    };

    const filteredMessages = messages.filter(msg => 
        msg.text?.toLowerCase().includes(search.toLowerCase()) || 
        msg.sender?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Buscador de Mensajes */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-invitation-gold/20 sticky top-0 z-20 backdrop-blur-md flex gap-4 items-center">
                <div className="relative flex-1">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-invitation-brown/40" />
                    <input 
                        type="text"
                        placeholder="Buscar por mensaje o autor..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-invitation-bg/50 border border-invitation-gold/30 rounded-xl text-sm font-medium text-invitation-brown focus:outline-none focus:ring-2 focus:ring-invitation-gold/20"
                    />
                </div>
                <button 
                    onClick={clearAllMessages}
                    className="flex items-center gap-2 bg-red-600 text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-700 transition-all active:scale-95 shadow-lg shadow-red-500/20"
                    title="BOTÓN DE PÁNICO: Borrar todo el muro"
                >
                    <FaSkullCrossbones /> Botón de Pánico
                </button>
            </div>

            {filteredMessages.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredMessages.map(msg => (
                        <AdminCard key={msg.id} onDelete={() => deleteItem('live_messages', msg.id)}>
                            <p className="text-invitation-text text-sm italic font-serif leading-relaxed mb-3">"{msg.text}"</p>
                            <div className="flex items-center gap-2 mt-auto">
                                <div className="bg-invitation-bg text-invitation-brown px-2 py-0.5 rounded text-[10px] font-bold border border-invitation-gold uppercase tracking-tighter">
                                    De: {msg.sender}
                                </div>
                                <span className="text-[10px] text-gray-400 font-medium">
                                    {msg.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </AdminCard>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white/50 rounded-3xl border-2 border-dashed border-invitation-gold/20">
                    <FaCommentSlash className="text-4xl text-invitation-brown/20 mx-auto mb-4" />
                    <p className="font-sans text-sm text-invitation-brown/40 font-bold uppercase tracking-widest">No se encontraron mensajes</p>
                </div>
            )}
        </div>
    );
};
