import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const GuestAuthMiddleware = ({ children }) => {
    const [guestName, setGuestName] = useState(localStorage.getItem('guestName'));
    const [inputValue, setInputValue] = useState('');
    const [isValid, setIsValid] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // If guestName is present, we are good
        if (guestName) return;
    }, [guestName]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputValue.trim().length > 2) {
            localStorage.setItem('guestName', inputValue.trim());
            setGuestName(inputValue.trim());
        } else {
            setIsValid(false);
        }
    };

    if (guestName) {
        return <>{children}</>;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-900 border border-party-neon/50 p-8 rounded-2xl w-full max-w-sm text-center shadow-[0_0_30px_rgba(123,44,191,0.3)]"
            >
                <h2 className="text-2xl font-bold text-white mb-2 font-party">¡Bienvenido a la Fiesta!</h2>
                <p className="text-zinc-400 mb-6 text-sm">Para participar en los juegos y pedir música, necesitamos saber quién eres.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input
                            type="text"
                            placeholder="Tu nombre (ej. Juan)"
                            value={inputValue}
                            onChange={(e) => {
                                setInputValue(e.target.value);
                                setIsValid(true);
                            }}
                            className={`w-full bg-zinc-800 text-white p-3 rounded-xl border ${isValid ? 'border-zinc-700' : 'border-red-500'} focus:border-party-neon outline-none transition-colors text-center text-lg`}
                            autoFocus
                        />
                        {!isValid && <p className="text-red-500 text-xs mt-1">Escribe un nombre válido</p>}
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-party-neon to-party-accent text-white font-bold py-3 rounded-xl shadow-lg hover:opacity-90 transition-opacity"
                    >
                        Entrar
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default GuestAuthMiddleware;
