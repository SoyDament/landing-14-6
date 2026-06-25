import React from 'react';
import { motion } from 'framer-motion';

const LocationNere = () => {
  return (
    <div className="w-full flex flex-col items-center text-center">
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mb-10"
      >
        <span className="material-symbols-outlined text-3xl md:text-4xl text-slate-400 mb-4 block">celebration</span>
        <h2 className="text-2xl sm:text-3xl md:text-5xl font-['Playfair_Display'] italic text-slate-100 mb-4">
          Cuándo &amp; Dónde
        </h2>
        <div className="w-16 h-px bg-slate-600 mx-auto"></div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8 w-full max-w-2xl">
        
        {/* Fecha y Hora */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col items-center bg-slate-800/40 p-6 sm:p-8 rounded-3xl border border-slate-700/50 backdrop-blur-sm relative"
        >
          <div className="absolute top-4 right-4 text-slate-500 opacity-50 rotate-12 text-lg">🦋</div>
          <h3 className="font-['Outfit'] text-slate-200 mb-4 tracking-widest uppercase text-xs sm:text-sm">Ceremonia &amp; Fiesta</h3>
          
          <div className="text-4xl sm:text-5xl font-['Playfair_Display'] text-slate-100 mb-2">
            DD
          </div>
          <div className="text-base sm:text-xl font-['Outfit'] font-light tracking-[0.2em] uppercase text-slate-400 mb-4">
            MES 2026
          </div>
          
          <div className="font-['Space_Grotesk'] text-slate-300 text-sm sm:text-base">
            A las <span className="font-bold">HH:MM hs</span>
          </div>
        </motion.div>

        {/* Ubicación */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-col items-center bg-slate-800/40 p-6 sm:p-8 rounded-3xl border border-slate-700/50 backdrop-blur-sm relative"
        >
          <div className="absolute bottom-4 left-4 text-slate-500 opacity-50 -rotate-12 text-lg">🦋</div>
          <h3 className="font-['Outfit'] text-slate-200 mb-4 tracking-widest uppercase text-xs sm:text-sm">Lugar</h3>
          
          <div className="text-xl sm:text-2xl font-['Playfair_Display'] text-slate-100 mb-4">
            Salón de San José
          </div>
          
          <p className="font-['Space_Grotesk'] text-slate-400 text-xs sm:text-sm mb-6 max-w-[200px]">
            Dirección a confirmar.<br/>
            Localidad, Provincia.
          </p>
          
          <a 
            href="#" 
            onClick={(e) => e.preventDefault()}
            className="mt-auto px-5 sm:px-6 py-2 rounded-full border border-slate-500 text-slate-300 font-['Outfit'] text-xs sm:text-sm tracking-wide hover:bg-slate-700 hover:text-white transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">map</span>
            Ver Mapa
          </a>
        </motion.div>

      </div>
    </div>
  );
};

export default LocationNere;
