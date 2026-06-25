import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePhotos } from '../../hooks/usePhotos';

const CHALLENGES = [
    "Selfie con los novios",
    "Foto del trago más rico",
    "Alguien bailando cumbia",
    "Beso apasionado",
    "Foto grupal en la mesa",
    "El mejor outfit de la noche"
];

const PhotoChallenge = () => {
    const { photos, uploading, uploadSuccess, uploadPhoto, isEventStarted } = usePhotos();
    const [currentChallenge, setCurrentChallenge] = useState(CHALLENGES[0]);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const success = await uploadPhoto(file, currentChallenge);

        if (success) {
            // Change challenge after success animation
            setTimeout(() => {
                const randomChallenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
                setCurrentChallenge(randomChallenge);
            }, 3000);
        }
    };

    return (
        <section className="px-6 py-4 space-y-8">
            {/* Active Mission Card - Only visible if event started */}
            <div className="glass-card rounded-2xl overflow-hidden border-party-neon/40 relative shadow-[0_0_30px_rgba(124,18,217,0.15)]">
                {/* Abstract Background Pattern */}
                <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,#7c12d9,transparent_70%)]"></div>

                <div className="p-6 relative z-10 text-center">
                    <div className="inline-block bg-party-neon/20 p-3 rounded-full border border-party-neon/50 mb-4">
                        <span className="material-symbols-outlined text-party-neon text-4xl">photo_camera</span>
                    </div>

                    <h2 className="text-2xl font-bold text-white font-party mb-1">Cámara de la Fiesta</h2>
                    <p className="text-gray-400 text-sm mb-6">Captura y comparte el momento.</p>

                    <AnimatePresence mode="wait">
                        {uploading ? (
                            <button disabled className="w-full bg-gray-700 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 cursor-wait opacity-80 mb-6">
                                <span className="animate-spin material-symbols-outlined text-sm">progress_activity</span>
                                Subiendo...
                            </button>
                        ) : uploadSuccess ? (
                            <button disabled className="w-full bg-green-500/20 border border-green-500 text-green-400 font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 mb-6">
                                <span className="material-symbols-outlined">check</span>
                                ¡Foto Compartida!
                            </button>
                        ) : (
                            <label className="w-full bg-white text-black font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-100 transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(255,255,255,0.3)] mb-6">
                                <span className="material-symbols-outlined">add_a_photo</span>
                                Subir Foto Ahora
                                <input
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                />
                            </label>
                        )}
                    </AnimatePresence>

                    {/* Mission as 'Extra' Idea */}
                    {!isEventStarted ? (
                        <div className="bg-black/30 border border-white/5 rounded-xl p-3">
                            <div className="flex items-center justify-center gap-2 text-gray-500 text-xs uppercase tracking-widest mb-1">
                                <span className="material-symbols-outlined text-sm">lock_clock</span>
                                Misiones Ocultas
                            </div>
                            <p className="text-party-neon font-bold text-sm">Se desbloquean el 16 MAYO 2026</p>
                        </div>
                    ) : (
                        <div className="bg-party-neon/10 border border-party-neon/20 rounded-xl p-4 animate-pulse-slow">
                            <p className="text-xs text-party-neon uppercase tracking-wider font-bold mb-1">💡 Idea para tu foto</p>
                            <p className="text-white text-lg font-bold leading-tight relative">
                                "{currentChallenge}"
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Live Gallery Grid */}
            <div>
                <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-party-neon">grid_view</span>
                    Galería en Vivo
                </h3>

                {photos.length === 0 ? (
                    <div className="text-center py-10 text-gray-600 border border-dashed border-gray-800 rounded-xl">
                        <p>Aún no hay fotos subidas.</p>
                    </div>
                ) : (
                    <div className="columns-2 md:columns-3 gap-3 space-y-3">
                        {photos.map((photo) => (
                            <motion.div
                                key={photo.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="break-inside-avoid rounded-xl overflow-hidden relative group bg-black/20"
                            >
                                <img
                                    src={photo.url}
                                    alt={photo.challenge}
                                    className="w-full h-auto object-cover"
                                    loading="lazy"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <p className="text-[10px] text-white truncate font-bold">{photo.uploadedBy}</p>
                                    <p className="text-[9px] text-gray-300 truncate">{photo.challenge}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default PhotoChallenge;
