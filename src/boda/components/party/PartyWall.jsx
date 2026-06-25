import React, { useState, useRef, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../../firebase';
import { toast } from 'sonner';

const ADMIN_EMAILS = [
    'damiangcarballo@gmail.com',
    'somoscatorceseis@gmail.com',
    'dobalmarian@gmail.com',
    'marianadobal@gmail.com'
];

// Componente de Mensaje Memoizado
const MessageBubble = memo(({ msg, isAdmin }) => {
    // Para el remitente: siempre mostrar "Tú"
    // Para los demás: admins ven el nombre real, invitados ven "Anónimo"
    const displayName = msg.isMine 
        ? 'Tú' 
        : (isAdmin ? msg.sender : 'Anónimo');

    return (
        <div className={`flex flex-col ${msg.isMine ? 'items-end' : 'items-start'} w-full`}>
            <div className={`max-w-[85%] px-5 py-4 rounded-2xl shadow-xl relative transition-all duration-300 ${
                msg.isMine 
                    ? 'bg-gradient-to-br from-brand-burgundy to-[#a00028] text-white rounded-tr-none border-t border-r border-white/20' 
                    : 'bg-white/10 backdrop-blur-md text-white rounded-tl-none border border-white/10'
            }`}>
                <p className="font-sans text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1">
                    {displayName}
                </p>
                <p className="font-sans text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                <span className={`block text-[8px] mt-2 font-bold uppercase tracking-widest ${msg.isMine ? 'text-white/50' : 'text-white/30'}`}>
                    {msg.time}
                </span>
            </div>
        </div>
    );
});

const PartyWall = ({ guestName }) => {
    const [message, setMessage] = useState('');
    const bottomRef = useRef(null);
    const [messages, setMessages] = useState([]);
    const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

    // Detectar si el usuario actual es admin (para mostrar nombres reales)
    const currentUser = auth.currentUser;
    const isAdmin = currentUser?.email && ADMIN_EMAILS.includes(currentUser.email.toLowerCase());

    // Escuchar scroll para decidir si auto-scrollear en el futuro
    useEffect(() => {
        const handleScroll = () => {
            const scrollPos = window.innerHeight + window.scrollY;
            const scrollHeight = document.documentElement.scrollHeight;
            // Si está a menos de 150px del fondo, activamos auto-scroll
            const isAtBottom = scrollHeight - scrollPos < 150;
            setShouldAutoScroll(isAtBottom);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const q = query(collection(db, 'live_messages'), orderBy('timestamp', 'asc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedMessages = snapshot.docs.map(doc => {
                const data = doc.data();
                let timeString = '';
                try {
                    if (data.timestamp && data.timestamp.toDate) {
                        timeString = data.timestamp.toDate().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
                    } else {
                        timeString = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
                    }
                } catch (e) {
                    timeString = '--:--';
                }

                return {
                    id: doc.id,
                    sender: data.sender || 'Anónimo',
                    text: data.text || '',
                    time: timeString,
                    isMine: data.sender === guestName
                };
            });
            setMessages(fetchedMessages);
        });

        return () => unsubscribe();
    }, [guestName]);

    const handleSend = async (e) => {
        e?.preventDefault();
        const trimmedMessage = message.trim();
        if (!trimmedMessage) return;

        const textToSend = trimmedMessage;
        setMessage('');

        try {
            await addDoc(collection(db, 'live_messages'), {
                sender: guestName || 'Invitado',
                text: textToSend,
                timestamp: serverTimestamp()
            });
        } catch (error) {
            console.error("Error enviando mensaje:", error);
        }
    };

    useEffect(() => {
        // Solo scrollear si el usuario ya estaba abajo
        if (shouldAutoScroll) {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, shouldAutoScroll]);

    return (
        <div className="relative">
            <div className="px-6 space-y-4 pt-4">
                <div className="text-center mb-8 relative">
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-brand-burgundy/20 px-2 py-0.5 rounded-full border border-brand-burgundy/30 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-brand-burgundy rounded-full"></span>
                        <span className="text-[7px] font-black uppercase tracking-[0.2em] text-brand-burgundy">Live Wall</span>
                    </div>
                    <h1 className="font-serif text-4xl text-white mb-2 font-bold italic">Muro de Deseos</h1>
                    <p className="font-sans text-white/50 tracking-[0.3em] uppercase text-[9px] font-black">
                        M & D • 16 de Mayo
                    </p>
                </div>

                <div className="space-y-6 pb-32">
                    {messages.length > 0 ? (
                        messages.map((msg) => (
                            <motion.div 
                                key={msg.id}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                            >
                                <MessageBubble msg={msg} isAdmin={isAdmin} />
                            </motion.div>
                        ))
                    ) : (
                        <div className="text-center py-20 px-8 glass-card rounded-[40px] border-dashed border-white/10 bg-white/5">
                            <div className="w-20 h-20 bg-brand-burgundy/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-brand-burgundy/20">
                                <span className="material-symbols-outlined text-4xl text-brand-burgundy animate-pulse">auto_awesome</span>
                            </div>
                            <h3 className="font-serif text-2xl text-white mb-2 italic">¡Sé el primero!</h3>
                            <p className="text-white/40 text-xs italic">Dejá un mensaje especial para los novios en este día inolvidable.</p>
                        </div>
                    )}
                    <div ref={bottomRef} className="h-4"></div>
                </div>
            </div>

            <div className="fixed bottom-24 left-0 right-0 z-40 px-6 max-w-4xl mx-auto">
                <form onSubmit={handleSend} className="glass-card rounded-[30px] p-2 flex items-center gap-3 border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-black/60 backdrop-blur-2xl">
                    <input 
                        className="bg-transparent border-none focus:ring-0 text-white placeholder-white/20 flex-1 font-sans text-sm outline-none px-5 h-12" 
                        placeholder="Escribí algo lindo..." 
                        type="text"
                        name="partyMessageInput"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck="false"
                        data-lpignore="true"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                    <button type="submit" disabled={!message.trim()} className="bg-brand-burgundy text-white w-12 h-12 flex items-center justify-center rounded-full shadow-[0_10px_20px_rgba(128,0,32,0.4)] active:scale-90 transition-all shrink-0 disabled:opacity-20 disabled:grayscale">
                        <span className="material-symbols-outlined text-xl">send</span>
                    </button>
                </form>
            </div>
        </div>
    );
};


export default PartyWall;
