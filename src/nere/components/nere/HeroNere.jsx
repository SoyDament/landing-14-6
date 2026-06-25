import React from 'react';
import { motion } from 'framer-motion';

const HeroNere = () => {
  return (
    <div className="relative w-full flex flex-col items-center justify-center min-h-[100dvh] text-center px-5 py-16">
      
      {/* Contenedor de la foto placeholder */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="w-40 h-52 sm:w-48 sm:h-64 md:w-64 md:h-80 rounded-[3rem] bg-slate-800/80 border border-slate-700/50 shadow-2xl overflow-hidden relative mb-8 backdrop-blur-sm"
      >
        {/* Placeholder de imagen */}
        <div className="w-full h-full flex items-center justify-center text-slate-600">
          <span className="material-symbols-outlined text-5xl opacity-50">photo_camera</span>
        </div>
        
        {/* Adorno de mariposa superpuesto a la foto */}
        <div className="absolute -top-3 -right-3 text-2xl md:text-3xl rotate-45 text-slate-300 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
          🦋
        </div>
      </motion.div>

      {/* Títulos */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="flex flex-col items-center"
      >
        <h2 className="text-xs sm:text-sm uppercase tracking-[0.3em] text-slate-400 mb-2 font-['Outfit'] font-light">
          Mis 15 Años
        </h2>
        <h1 className="text-6xl sm:text-7xl md:text-9xl font-['Great_Vibes'] text-slate-100 mb-4 drop-shadow-md leading-tight">
          Nere
        </h1>
        
        <p className="font-['Space_Grotesk'] text-slate-300 font-light max-w-xs sm:max-w-md mx-auto text-base sm:text-lg leading-relaxed px-2">
          Hay momentos inolvidables que se atesoran para siempre.<br/>
          Quiero que seas parte de este.
        </p>
      </motion.div>
      
      {/* Scroll indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 sm:bottom-10 flex flex-col items-center animate-bounce text-slate-500"
      >
        <span className="text-xs uppercase tracking-widest mb-2 font-['Outfit']">Deslizá</span>
        <span className="material-symbols-outlined">expand_more</span>
      </motion.div>
    </div>
  );
};

export default HeroNere;
