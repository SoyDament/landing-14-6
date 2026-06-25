import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, serverTimestamp, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../../firebase';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useWeddingConfig } from '../../hooks/useWeddingConfig';

// Normalize string for fuzzy matching (remove accents, case, extra spaces)
const normalizeString = (str) => {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
};

const RsvpForm = () => {
    const { config } = useWeddingConfig();
    const [step, setStep] = useState(1);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const guestId = searchParams.get('v');

    if (config && config.rsvpOpen === false) {
        return (
            <div className="text-center p-12 bg-white/70 backdrop-blur-md rounded-3xl border border-invitation-gold/30">
                <h2 className="font-serif text-3xl text-invitation-brown mb-4 animate-fadeIn">Confirmación Finalizada</h2>
                <p className="text-invitation-gold italic">El período de confirmación ha cerrado. ¡Nos vemos pronto!</p>
            </div>
        );
    }
    const [formData, setFormData] = useState({
        fullName: '',
        attendance: 'yes', // 'yes' | 'no'
        hasDietary: false,
        dietaryRestrictions: '',
        message: ''
    });

    const [songs, setSongs] = useState([{ id: Date.now(), text: '' }]);
    const [songSubmitted, setSongSubmitted] = useState(false);
    const [isSubmittingSong, setIsSubmittingSong] = useState(false);

    // Autocomplete State
    const [whitelist, setWhitelist] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const dropdownRef = useRef(null);

    // Fetch whitelist once on mount
    useEffect(() => {
        const fetchWhitelist = async () => {
            try {
                const snapshot = await getDocs(collection(db, 'guests_whitelist'));
                const guests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setWhitelist(guests);

                // AUTO-COMPLETE LOGIC
                if (guestId) {
                    const guest = guests.find(g => g.id === guestId);
                    if (guest) {
                        setFormData(prev => ({ ...prev, fullName: guest.fullName }));
                    }
                }
            } catch (err) {
                console.error("Error loading whitelist:", err);
            }
        };
        fetchWhitelist();

        // Handle click outside to close dropdown
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [guestId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (error) setError(''); // Clear error when user types
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            // Validate Guest against Whitelist
            const normalizedInput = normalizeString(formData.fullName);
            
            // 1. Try Exact match first
            let guestMatch = whitelist.find(g => normalizeString(g.fullName) === normalizedInput);
            
            // 2. Try Partial match (e.g. they typed "Mariana" and DB says "Mariana Carballo")
            if (!guestMatch) {
                guestMatch = whitelist.find(g => normalizeString(g.fullName).includes(normalizedInput));
            }

            if (!guestMatch) {
                setError("¡Ups! No encontramos tu invitación. Asegurate de escribir tu nombre y apellido tal como te lo mandamos.");
                setSubmitting(false);
                return;
            }

            // Update Whitelist Status
            await updateDoc(doc(db, 'guests_whitelist', guestMatch.id), {
                status: formData.attendance === 'yes' ? 'confirmed' : 'declined',
                updatedAt: serverTimestamp()
            });
            // Create the RSVP record (historical/detailed data)
            await addDoc(collection(db, 'rsvps'), {
                ...formData,
                createdAt: serverTimestamp()
            });

            // Save name to localStorage for other parts of the app
            if (formData.attendance === 'yes') {
                localStorage.setItem('guestName', formData.fullName);
                // Trigger confetti animation
                confetti({
                    particleCount: 150,
                     spread: 80,
                    origin: { y: 0.6 },
                    colors: ['#800020', '#C19A6B', '#4A2818', '#E5D3B3']
                });
            }

            setSubmitted(true);
            setSubmitting(false);
        } catch (error) {
            console.error("Error submitting RSVP", error);
            setError("Hubo un error de conexión. Intenta nuevamente.");
            setSubmitting(false);
        }
    };

    const addSongRow = () => {
        if (songs.length < 3) {
            setSongs([...songs, { id: Date.now(), text: '' }]);
        }
    };

    const removeSongRow = (id) => {
        if (songs.length > 1) {
            setSongs(songs.filter(s => s.id !== id));
        }
    };

    const updateSongRow = (id, value) => {
        setSongs(songs.map(s => s.id === id ? { ...s, text: value } : s));
    };

    const handleSongSubmit = async () => {
        const validSongs = songs.filter(s => s.text.trim());
        if (validSongs.length === 0) return;
        
        setIsSubmittingSong(true);
        try {
            await Promise.all(validSongs.map(song => 
                addDoc(collection(db, 'music_requests'), {
                    videoId: 'manual-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
                    title: song.text.trim(),
                    artist: 'Sugerida en RSVP',
                    isRsvp: true,
                    thumb: 'https://cdn-icons-png.flaticon.com/512/3844/3844724.png',
                    requestedBy: firstName || 'Invitado',
                    createdAt: serverTimestamp(),
                    votes: 1
                })
            ));
            setSongSubmitted(true);
        } catch (error) {
            console.error("Error saving songs contextually", error);
            alert("No pudimos guardar algunas canciones, pero ya tomamos nota de tu asistencia.");
        } finally {
            setIsSubmittingSong(false);
        }
    };

    // Extract first name for personalized message
    const firstName = formData.fullName.trim().split(' ')[0];

    return (
        <section className="bg-white/50 p-8 rounded shadow-lg border border-invitation-gold/20 backdrop-blur-sm">
            <h2 className="font-serif text-3xl text-invitation-brown mb-6 text-center">
                {submitted 
                    ? (formData.attendance === 'yes' ? 'Asistencia Confirmada 🎉' : '¡Muchas gracias por avisarnos!') 
                    : 'Confirmar Asistencia'}
            </h2>

            <AnimatePresence mode="wait">
                {submitted ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center space-y-6"
                    >
                        {formData.attendance === 'yes' ? (
                            <>
                                <h3 className="font-serif text-2xl text-invitation-brown">
                                    ¡Qué alegría, {firstName}!
                                </h3>
                                <p className="text-gray-600 mb-2">
                                    Tu lugar está reservado. Ahora empieza la manija...
                                </p>

                                <div className="bg-invitation-gold/10 p-5 rounded-lg border border-invitation-gold/30 mt-6 shadow-inner text-left">
                                    {songSubmitted ? (
                                        <div className="text-center py-4">
                                            <p className="text-green-600 font-bold mb-2">¡Temazos agregados a la lista! 🎶</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <label className="block text-invitation-brown text-[13px] uppercase tracking-[0.1em] font-black text-center leading-tight">
                                                ¿Qué temas no pueden faltar? (Máx 3)
                                            </label>
                                            
                                            <div className="space-y-3">
                                                {songs.map((song, index) => (
                                                    <div key={song.id} className="relative bg-white/90 p-4 rounded-2xl border-2 border-invitation-gold/50 shadow-md animate-slideLeft">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="text-[11px] font-black text-invitation-brown uppercase tracking-[0.15em] flex items-center gap-2">
                                                                <span className="w-5 h-5 bg-invitation-gold text-white rounded-full flex items-center justify-center text-[9px] font-black shadow-sm">
                                                                    {index + 1}
                                                                </span>
                                                                OPCIÓN #{index + 1}
                                                            </span>
                                                            {songs.length > 1 && (
                                                                <button onClick={() => removeSongRow(song.id)} className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all" type="button">
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                                                </button>
                                                            )}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            placeholder="Ej: La Morocha - Luck Ra"
                                                            value={song.text}
                                                            onChange={(e) => updateSongRow(song.id, e.target.value)}
                                                            className="w-full px-4 py-3 bg-white rounded-xl border border-invitation-gold/60 focus:outline-none focus:border-invitation-brown focus:ring-2 focus:ring-invitation-gold/20 text-sm font-sans font-bold text-invitation-brown placeholder-invitation-brown/30 transition-all shadow-inner"
                                                        />
                                                    </div>
                                                ))}
                                            </div>

                                            {songs.length < 3 && (
                                                <button
                                                    type="button"
                                                    onClick={addSongRow}
                                                    className="w-full py-3 border-2 border-dashed border-invitation-gold text-invitation-brown text-[11px] uppercase font-black tracking-[0.1em] rounded-2xl transition-all flex items-center justify-center gap-2"
                                                >
                                                    <span className="text-xl">+</span> 
                                                    Sugerir otra canción
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={handleSongSubmit}
                                                disabled={isSubmittingSong || !songs[0].text.trim()}
                                                className="w-full bg-[#4E342E] text-[#FDFBF7] py-5 px-4 rounded-2xl shadow-xl text-[15px] uppercase tracking-[0.25em] font-black transform transition-all mt-4 border-b-4 border-[#2D1B18] active:scale-95 disabled:cursor-not-allowed hover:bg-[#2D1B18]"
                                            >
                                                {isSubmittingSong ? 'Enviando...' : 'Enviar Sugerencias'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="text-5xl mb-4">😢</div>
                                <h3 className="font-serif text-3xl text-invitation-brown">¡Cuánto lo sentimos!</h3>
                                <p className="text-gray-600 italic text-xl">
                                    Te vamos a extrañar mucho.
                                </p>
                            </>
                        )}
                    </motion.div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name Input */}
                        <div className="relative">
                            <label className="block text-invitation-brown text-sm uppercase tracking-wider mb-2 font-bold">
                                Nombre y Apellido
                            </label>
                            <input
                                type="text"
                                name="fullName"
                                required
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="Escribí tu nombre..."
                                autoComplete="new-password"
                                spellCheck={false}
                                className={`w-full bg-invitation-bg border-b p-3 focus:outline-none transition-colors placeholder-gray-400 font-serif text-lg ${error ? 'border-red-500' : 'border-invitation-gold focus:border-invitation-brown'}`}
                            />

                            {error && (
                                <motion.p
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-red-500 text-xs mt-2 font-bold"
                                >
                                    {error}
                                </motion.p>
                            )}
                        </div>

                        {/* Attendance Toggle */}
                        <div>
                            <label className="block text-invitation-brown text-sm uppercase tracking-wider mb-3 font-bold">
                                ¿Vas a venir?
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                                <label className={`cursor-pointer border py-4 text-center transition-all rounded ${formData.attendance === 'yes'
                                    ? 'bg-invitation-brown text-white border-transparent shadow-md'
                                    : 'bg-transparent border-invitation-gold/50 text-gray-500 hover:border-invitation-brown'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="attendance"
                                        value="yes"
                                        checked={formData.attendance === 'yes'}
                                        onChange={handleChange}
                                        className="hidden"
                                    />
                                    <span className="text-xs md:text-sm uppercase tracking-widest font-bold block">Sí, asistiré</span>
                                </label>

                                <label className={`cursor-pointer border py-4 text-center transition-all rounded ${formData.attendance === 'no'
                                    ? 'bg-stone-500 text-white border-transparent shadow-md'
                                    : 'bg-transparent border-invitation-gold/50 text-gray-500 hover:border-invitation-brown'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="attendance"
                                        value="no"
                                        checked={formData.attendance === 'no'}
                                        onChange={handleChange}
                                        className="hidden"
                                    />
                                    <span className="text-xs md:text-sm uppercase tracking-widest font-bold block">No podré</span>
                                </label>
                            </div>
                        </div>

                        {/* Yes-Only Fields */}
                        <AnimatePresence>
                            {formData.attendance === 'yes' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-6 overflow-hidden pt-2"
                                >
                                    <div>
                                        <label className="block text-invitation-brown text-sm uppercase tracking-wider mb-3 font-bold">
                                            ¿Tenés alguna restricción alimentaria?
                                        </label>
                                        <div className="grid grid-cols-2 gap-4 mb-4">
                                            <label className={`cursor-pointer border py-3 text-center transition-all rounded ${formData.hasDietary === true
                                                ? 'bg-invitation-brown text-white border-transparent shadow-md'
                                                : 'bg-transparent border-invitation-gold/50 text-gray-500 hover:border-invitation-brown'
                                                }`}>
                                                <input
                                                    type="radio"
                                                    name="hasDietary"
                                                    value="yes"
                                                    checked={formData.hasDietary === true}
                                                    onChange={() => setFormData(p => ({ ...p, hasDietary: true }))}
                                                    className="hidden"
                                                />
                                                <span className="text-sm uppercase tracking-widest font-bold">Sí</span>
                                            </label>

                                            <label className={`cursor-pointer border py-3 text-center transition-all rounded ${formData.hasDietary === false
                                                ? 'bg-stone-500 text-white border-transparent shadow-md'
                                                : 'bg-transparent border-invitation-gold/50 text-gray-500 hover:border-invitation-brown'
                                                }`}>
                                                <input
                                                    type="radio"
                                                    name="hasDietary"
                                                    value="no"
                                                    checked={formData.hasDietary === false}
                                                    onChange={() => setFormData(p => ({ ...p, hasDietary: false, dietaryRestrictions: '' }))}
                                                    className="hidden"
                                                />
                                                <span className="text-sm uppercase tracking-widest font-bold">No</span>
                                            </label>
                                        </div>

                                        <AnimatePresence>
                                            {formData.hasDietary && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="pt-2"
                                                >
                                                    <input
                                                        type="text"
                                                        name="dietaryRestrictions"
                                                        value={formData.dietaryRestrictions}
                                                        onChange={handleChange}
                                                        placeholder="Celiaco, vegano, alérgico a..."
                                                        className="w-full bg-invitation-bg border-b border-invitation-gold py-3 focus:outline-none focus:border-invitation-brown transition-colors placeholder-gray-400 font-serif text-lg"
                                                    />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* No-Only Fields (Message) */}
                        <AnimatePresence>
                            {formData.attendance === 'no' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div>
                                        <label className="block text-invitation-brown text-sm uppercase tracking-wider mb-2 font-bold">
                                            Mensaje para los novios
                                        </label>
                                        <textarea
                                            name="message"
                                            rows="3"
                                            value={formData.message}
                                            onChange={handleChange}
                                            placeholder="Alguna dedicatoria..."
                                            className="w-full bg-invitation-bg border-b border-invitation-gold p-3 focus:outline-none focus:border-invitation-brown transition-colors placeholder-gray-400 font-serif text-lg resize-none"
                                        ></textarea>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-invitation-brown text-white py-6 mt-8 rounded-lg uppercase tracking-wider text-lg font-bold hover:bg-invitation-gold transition-all disabled:opacity-50 disabled:cursor-wait shadow-lg"
                        >
                            {submitting ? 'Enviando...' : 'Confirmar Respuesta'}
                        </button>
                    </form>
                )}
            </AnimatePresence>
        </section>
    );
};

export default RsvpForm;
