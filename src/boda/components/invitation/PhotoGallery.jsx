import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const GALLERY_CONFIG = [
    { src: "/assets/images/galeria-1.jpg", position: "center" },
    { src: "/assets/images/galeria-2.jpg", position: "center" },
    { src: "/assets/images/galeria-3.jpg", position: "center" },
    { src: "/assets/images/galeria-4.jpg", position: "center" },
    { src: "/assets/images/galeria-5.jpg", position: "center" },
    { src: "/assets/images/galeria-7.jpg", position: "center" },
    { src: "/assets/images/galeria-8.jpg", position: "center" },
    { src: "/assets/images/galeria-9.jpg", position: "center" },
    { src: "/assets/images/galeria-10.jpg", position: "center" }
];

const PhotoGallery = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedImage, setSelectedImage] = useState(null);

    // Auto-scroll the gallery naturally
    useEffect(() => {
        const timer = setInterval(() => {
            if (!selectedImage) {
                setCurrentIndex((prev) => (prev + 1) % GALLERY_CONFIG.length);
            }
        }, 5000);
        return () => clearInterval(timer);
    }, [selectedImage]);

    const handleNext = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev + 1) % GALLERY_CONFIG.length);
    };

    const handlePrev = (e) => {
        e.stopPropagation();
        setCurrentIndex((prev) => (prev === 0 ? GALLERY_CONFIG.length - 1 : prev - 1));
    };

    return (
        <section className="space-y-8">
            <div className="text-center space-y-6 pt-12">
                <p className="text-invitation-brown font-serif italic text-3xl md:text-4xl px-4 leading-relaxed font-medium">
                    "El amor nos lo explicó todo."
                </p>
                <div className="w-12 h-0.5 bg-invitation-gold mx-auto"></div>
                <h2 className="font-serif text-sm text-invitation-brown/60 uppercase tracking-[0.4em]">Nuestra Historia</h2>
            </div>

            <div 
                className="relative w-full h-[300px] md:h-[500px] rounded-2xl overflow-hidden shadow-xl border-4 border-white cursor-zoom-in group"
                onClick={() => setSelectedImage(GALLERY_CONFIG[currentIndex])}
            >
                <AnimatePresence mode="popLayout">
                    <motion.img
                        key={currentIndex}
                        src={GALLERY_CONFIG[currentIndex].src}
                        alt="Galería Mariana y Damián"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.6, ease: "easeInOut" }}
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ objectPosition: GALLERY_CONFIG[currentIndex].position }}
                    />
                </AnimatePresence>

                {/* Manual Navigation Arrows */}
                <button 
                    onClick={handlePrev}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-invitation-brown opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-white/50"
                >
                    <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <button 
                    onClick={handleNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center text-invitation-brown opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-white/50"
                >
                    <span className="material-symbols-outlined">chevron_right</span>
                </button>

                {/* Overlay shadow for aesthetic */}
                <div className="absolute inset-0 shadow-inner rounded-xl pointer-events-none border border-invitation-gold/20"></div>

                {/* Navigation Dots */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                    {GALLERY_CONFIG.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); }}
                            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-invitation-gold w-4' : 'bg-white/50 hover:bg-white'}`}
                        />
                    ))}
                </div>
            </div>

            {/* Lightbox Modal */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedImage(null)}
                        className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md"
                    >
                        <button 
                            className="absolute top-6 right-6 text-white text-3xl z-[110]"
                            onClick={() => setSelectedImage(null)}
                        >
                            <span className="material-symbols-outlined text-4xl">close</span>
                        </button>
                        
                        <motion.img
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            src={selectedImage.src}
                            alt="Full screen view"
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                        />
                        
                        <p className="absolute bottom-8 text-white/60 font-serif italic tracking-widest text-sm">Mariana & Damián</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default PhotoGallery;
