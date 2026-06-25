import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { FaPaperPlane, FaBell, FaTrash, FaHistory } from 'react-icons/fa';
import { db } from '../../../firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

export const AdminNotificationsTab = () => {
    const [title, setTitle] = useState('¡Aviso de los Novios!');
    const [body, setBody] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [history, setHistory] = useState([]);

    // Cargar historial
    useEffect(() => {
        const q = query(collection(db, 'notifications_history'), orderBy('timestamp', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setHistory(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        });
        return () => unsubscribe();
    }, []);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!body.trim()) {
            toast.error('El cuerpo del mensaje no puede estar vacío');
            return;
        }

        setIsSending(true);
        const toastId = toast.loading('Guardando aviso...');

        try {
            // Guardar solo en el historial
            await addDoc(collection(db, 'notifications_history'), {
                title,
                body,
                timestamp: serverTimestamp()
            });

            toast.success('¡Aviso publicado en la campana!', { id: toastId });
            setBody('');
        } catch (error) {
            console.error('Error:', error);
            toast.error('Error al publicar el aviso', { id: toastId });
        } finally {
            setIsSending(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('¿Estás seguro de eliminar este aviso del historial de los invitados?')) return;
        try {
            await deleteDoc(doc(db, 'notifications_history', id));
            toast.success('Aviso eliminado');
        } catch (error) {
            toast.error('Error al eliminar');
        }
    };

    return (
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Formulario de Envío */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-invitation-gold/10 h-fit">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600">
                        <FaBell size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-serif text-invitation-brown">Publicar Aviso</h2>
                        <p className="text-xs text-invitation-gold italic uppercase tracking-widest leading-tight">Aparecerá en la campana de los invitados</p>
                    </div>
                </div>

                <form onSubmit={handleSend} className="space-y-6">
                    <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-widest text-invitation-gold font-bold">Título</label>
                        <input 
                            className="w-full bg-invitation-bg border border-invitation-gold/30 p-4 rounded-xl text-sm focus:outline-none focus:border-invitation-brown"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-widest text-invitation-gold font-bold">Mensaje</label>
                        <textarea 
                            className="w-full bg-invitation-bg border border-invitation-gold/30 p-4 rounded-xl text-sm focus:outline-none focus:border-invitation-brown min-h-[120px] resize-none"
                            value={body}
                            onChange={e => setBody(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSending || !body.trim()}
                        className="w-full bg-invitation-brown text-white py-4 rounded-xl font-bold text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-3 hover:bg-invitation-text transition-all disabled:opacity-50 shadow-lg"
                    >
                        <FaPaperPlane />
                        {isSending ? 'Publicando...' : 'Publicar Aviso'}
                    </button>
                </form>
            </div>

            {/* Historial de Gestión */}
            <div className="space-y-4">
                <div className="flex items-center gap-3 px-2 mb-2">
                    <FaHistory className="text-invitation-gold" />
                    <h3 className="text-sm font-bold uppercase tracking-widest text-invitation-brown">Gestión de Avisos</h3>
                </div>

                <div className="space-y-4 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
                    {history.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-invitation-gold/30 opacity-40">
                            <p className="text-[10px] uppercase font-bold tracking-widest">No hay avisos previos</p>
                        </div>
                    ) : (
                        history.map((notif) => (
                            <div key={notif.id} className="bg-white border border-invitation-gold/10 p-5 rounded-2xl flex justify-between items-start shadow-sm group hover:border-brand-burgundy/30 transition-all">
                                <div className="space-y-1 pr-4">
                                    <h4 className="text-xs font-bold text-invitation-brown uppercase tracking-wider">{notif.title}</h4>
                                    <p className="text-sm text-invitation-gold font-medium">{notif.body}</p>
                                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest pt-2">
                                        {notif.timestamp?.toDate().toLocaleString()}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDelete(notif.id)}
                                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50/50 rounded-lg transition-all"
                                    title="Eliminar del historial"
                                >
                                    <FaTrash size={14} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
