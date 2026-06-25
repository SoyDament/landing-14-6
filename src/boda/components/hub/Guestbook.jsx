import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPaperPlane, FaCommentDots } from 'react-icons/fa';
import { useMessages } from '../../hooks/useMessages';

const Guestbook = () => {
    const { messages, sendMessage, sending } = useMessages();
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        const success = await sendMessage(newMessage);
        if (success) {
            setNewMessage('');
        }
    };

    // Helper to get initials (not used in the provided new code, keeping for consistency if it was used elsewhere)
    const getInitials = (name) => {
        return name ? name.substring(0, 2).toUpperCase() : '??';
    };

    return (
        <section className="px-6 py-4 flex-1 flex flex-col min-h-[400px] md:h-[500px]">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white font-party">
                <span className="material-symbols-outlined text-party-neon">favorite</span>
                Dedicatorias y Deseos
            </h2>

            <div className="flex-1 glass-card rounded-2xl overflow-hidden flex flex-col border-party-neon/20">
                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
                    <AnimatePresence initial={false}>
                        {messages.length === 0 && (
                            <div className="text-center text-zinc-500 py-10 opacity-50">
                                <FaCommentDots className="mx-auto text-3xl mb-2" />
                                <p>Sé el primero en dejar un deseo...</p>
                            </div>
                        )}
                        {messages.map((msg) => {
                            const isMe = msg.sender === (localStorage.getItem('guestName') || 'Anónimo');
                            return (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, scale: 0.9, y: 5 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    className={`flex w-full mb-3 ${isMe ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`p-4 rounded-2xl max-w-[85%] text-sm shadow-sm backdrop-blur-sm
                                        ${isMe
                                            ? 'bg-party-neon/20 border border-party-neon/40 text-white rounded-br-none'
                                            : 'bg-white/5 border border-white/10 text-gray-200 rounded-bl-none'
                                        }`}
                                    >
                                        <p className="leading-relaxed">{msg.text}</p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <form onSubmit={handleSendMessage} className="p-3 bg-black/40 border-t border-white/5 backdrop-blur-md">
                    <div className="relative flex items-center gap-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Escribe un deseo lindo para los novios..."
                            className="w-full bg-card-dark text-white rounded-full pl-5 pr-12 py-3 border border-gray-700 focus:border-party-neon focus:ring-1 focus:ring-party-neon outline-none text-sm placeholder:text-gray-500 transition-all font-party"
                        />
                        <button
                            type="submit"
                            disabled={!newMessage.trim() || sending}
                            className="absolute right-2 p-2 bg-party-neon text-white rounded-full hover:bg-party-neon/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-party-neon/20"
                        >
                            {sending ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <FaPaperPlane />
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
};

export default Guestbook;
