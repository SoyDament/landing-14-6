import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { db } from '../../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const MusicNere = () => {
  const [song, setSong] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!song.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'nere_music'), {
        song,
        timestamp: serverTimestamp()
      });
      setSubmitted(true);
      setSong('');
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error("Error al enviar canción:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-10 sm:gap-16 md:gap-24">
      
      {/* Dress Code */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center text-center bg-slate-800/30 p-6 sm:p-10 rounded-2xl sm:rounded-3xl border border-slate-700/50"
      >
        <span className="material-symbols-outlined text-3xl md:text-4xl text-slate-400 mb-4">styler</span>
        <h2 className="text-2xl sm:text-3xl font-['Playfair_Display'] italic text-slate-100 mb-3">
          Dress Code
        </h2>
        <p className="font-['Space_Grotesk'] text-slate-300 font-light mb-2 text-base sm:text-lg">
          Elegante / Noche
        </p>
        <p className="font-['Outfit'] text-xs sm:text-sm text-slate-500">
          (El azul noche y el blanco son reservados para la cumpleañera)
        </p>
      </motion.div>

      {/* Regalos */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="flex flex-col items-center text-center bg-slate-800/30 p-6 sm:p-10 rounded-2xl sm:rounded-3xl border border-slate-700/50 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600 rounded-full blur-[80px] opacity-20"></div>
        
        <span className="material-symbols-outlined text-3xl md:text-4xl text-slate-400 mb-4">featured_seasonal_and_gifts</span>
        <h2 className="text-2xl sm:text-3xl font-['Playfair_Display'] italic text-slate-100 mb-4">
          Regalos
        </h2>
        <p className="font-['Space_Grotesk'] text-slate-300 font-light mb-6 max-w-sm mx-auto text-sm sm:text-base">
          El mejor regalo es tu presencia. Pero si querés ayudarme a cumplir mis sueños, podés colaborar a la siguiente cuenta:
        </p>
        
        <div className="bg-slate-900/60 border border-slate-600 rounded-xl p-5 sm:p-6 w-full max-w-sm backdrop-blur-md">
          <div className="flex flex-col gap-2 text-left mb-4">
            <span className="text-slate-500 text-xs uppercase font-['Outfit'] tracking-wider">CBU</span>
            <span className="text-slate-200 font-mono text-xs sm:text-sm break-all">0000000000000000000000</span>
          </div>
          <div className="flex flex-col gap-2 text-left">
            <span className="text-slate-500 text-xs uppercase font-['Outfit'] tracking-wider">Alias</span>
            <span className="text-slate-200 font-mono text-base sm:text-lg text-indigo-300 font-semibold">NERE.MIS.15</span>
          </div>
        </div>
      </motion.div>

      {/* Música */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="flex flex-col items-center text-center"
      >
        <span className="material-symbols-outlined text-3xl md:text-4xl text-slate-400 mb-4">queue_music</span>
        <h2 className="text-2xl sm:text-3xl font-['Playfair_Display'] italic text-slate-100 mb-3">
          ¿Qué canción no puede faltar?
        </h2>
        <p className="font-['Space_Grotesk'] text-slate-300 font-light mb-8 max-w-sm mx-auto text-sm sm:text-base">
          Ayudame a armar la playlist perfecta para la fiesta.
        </p>

        <form onSubmit={handleSubmit} className="w-full max-w-md flex flex-col sm:flex-row gap-3">
          <input 
            type="text" 
            required
            value={song}
            onChange={(e) => setSong(e.target.value)}
            className="flex-1 bg-slate-800/80 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 font-['Space_Grotesk'] placeholder-slate-500 text-base"
            placeholder="Nombre de la canción o artista..."
          />
          <button 
            type="submit" 
            disabled={loading || submitted}
            className="bg-slate-200 hover:bg-white active:bg-slate-300 text-slate-900 px-6 py-3 rounded-xl font-['Outfit'] tracking-wide font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2 touch-manipulation"
          >
            {loading ? (
              <span className="material-symbols-outlined animate-spin text-lg">sync</span>
            ) : submitted ? (
              <span className="material-symbols-outlined text-lg text-green-600">check</span>
            ) : (
              "Sugerir 🎵"
            )}
          </button>
        </form>
      </motion.div>

    </div>
  );
};

export default MusicNere;
