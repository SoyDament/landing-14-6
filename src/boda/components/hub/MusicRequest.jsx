import React, { useState } from 'react';
import { FaMusic, FaSearch, FaCheck, FaPaperPlane, FaSpinner } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useMusic } from '../../hooks/useMusic';

// Mock YouTube API response simulation with REALISTIC data
const searchYouTube = async (query) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Simulate realistic search results based on query
            const safeQuery = query.toLowerCase();
            let results = [];

            if (safeQuery.includes('bad bunny')) {
                results = [
                    { id: 'bb1', title: 'Tití Me Preguntó', artist: 'Bad Bunny' },
                    { id: 'bb2', title: 'Me Porto Bonito', artist: 'Bad Bunny, Chencho Corleone' },
                    { id: 'bb3', title: 'Ojitos Lindos', artist: 'Bad Bunny, Bomba Estéreo' }
                ];
            } else if (safeQuery.includes('queen')) {
                results = [
                    { id: 'q1', title: 'Bohemian Rhapsody', artist: 'Queen' },
                    { id: 'q2', title: 'Don\'t Stop Me Now', artist: 'Queen' },
                    { id: 'q3', title: 'Another One Bites the Dust', artist: 'Queen' }
                ];
            } else {
                // Generic but realistic fallbacks if no specific match mock
                results = [
                    { id: '1', title: `${query} (Official Video)`, artist: 'Varios Artistas' },
                    { id: '2', title: `${query} - Remix Fiesta`, artist: 'DJ Invitado' },
                    { id: '3', title: 'Enganchados de Fiesta 2024', artist: 'Mix de Cumbia & Reggaetón' },
                ];
            }
            resolve(results);
        }, 500);
    });
};

const GENRES = ["Cumbia Vieja", "Reggaetón Old School", "Techno Melódico", "Rock Nacional", "Pop 2000s", "Cuarteto"];

const MusicRequest = () => {
    const { query, setQuery, results, isSearching, requestStatus, requestSong } = useMusic();

    const handleRequest = async (song) => {
        await requestSong(song);
    };

    return (
        <section className="px-6 py-2">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white font-party">
                <span className="material-symbols-outlined text-party-accent">music_note</span>
                DJ Request
            </h2>

            <div className="relative group mb-4">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="¿Qué tema explota la pista?"
                    className="w-full bg-white text-black border border-gray-300 focus:border-party-neon focus:ring-2 focus:ring-party-neon/50 rounded-xl py-4 pl-12 pr-12 placeholder:text-gray-500 transition-all outline-none font-bold font-party"
                />
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-party-neon transition-colors" />
                {query && (
                    <button
                        onClick={() => handleRequest({ title: query, artist: 'Desconocido', thumb: '' })}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-party-neon/20 p-2 rounded-lg text-party-neon hover:bg-party-neon hover:text-white transition-all"
                    >
                        <FaPaperPlane />
                    </button>
                )}
            </div>

            {/* Results Dropdown */}
            <AnimatePresence>
                {(results.length > 0 || isSearching) && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="glass-card rounded-xl p-2 border-party-neon/30 overflow-hidden"
                    >
                        {isSearching ? (
                            <div className="text-center text-zinc-500 text-sm py-2 flex items-center justify-center gap-2">
                                <FaSpinner className="animate-spin" /> Buscando ritmos...
                            </div>
                        ) : (
                            results.map((song) => (
                                <div
                                    key={song.id}
                                    onClick={() => handleRequest(song)}
                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-party-neon/20 cursor-pointer transition-colors border-b border-white/5 last:border-0"
                                >
                                    <img src={song.thumb} alt="thumb" className="w-12 h-9 object-cover rounded shadow-sm bg-gray-800" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-white font-medium text-sm truncate">{song.title}</p>
                                        <p className="text-xs text-zinc-400 truncate">{song.artist}</p>
                                    </div>
                                    <FaCheck className="text-party-neon shrink-0" />
                                </div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Success Notification */}
            <AnimatePresence>
                {requestStatus === 'success' && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="fixed bottom-24 left-6 right-6 bg-party-accent text-white p-4 rounded-xl shadow-[0_0_20px_rgba(255,0,127,0.4)] flex items-center justify-center gap-3 z-50 font-bold"
                    >
                        <FaCheck className="text-xl" />
                        ¡Tema pedido al DJ! 🎧
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default MusicRequest;
