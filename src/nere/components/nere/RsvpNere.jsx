import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { db } from '../../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const RsvpNere = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    asistira: 'si',
    menuEspecial: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nombre.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'nere_rsvps'), {
        ...formData,
        timestamp: serverTimestamp()
      });
      setSubmitted(true);
    } catch (error) {
      console.error("Error al enviar RSVP:", error);
      alert("Hubo un error al enviar tu confirmación. Intentá de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mb-8 sm:mb-10 text-center px-2"
      >
        <h2 className="text-2xl sm:text-3xl md:text-5xl font-['Playfair_Display'] italic text-slate-100 mb-4">
          Confirmar Asistencia
        </h2>
        <p className="font-['Space_Grotesk'] text-slate-400 font-light max-w-xs sm:max-w-md mx-auto text-sm sm:text-base">
          Por favor, confirmá tu presencia antes del <span className="font-semibold text-slate-200">DD de Mes</span>.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="w-full max-w-lg bg-slate-800/60 p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-slate-700 backdrop-blur-md shadow-xl"
      >
        {submitted ? (
          <div className="text-center py-8 sm:py-10 flex flex-col items-center">
            <span className="material-symbols-outlined text-5xl sm:text-6xl text-indigo-400 mb-4">check_circle</span>
            <h3 className="text-xl sm:text-2xl font-['Playfair_Display'] text-white mb-2">¡Gracias por confirmar!</h3>
            <p className="text-slate-300 font-['Space_Grotesk'] text-sm sm:text-base">Tu respuesta fue enviada correctamente.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-slate-300 font-['Outfit'] text-sm tracking-wide">Nombre y Apellido</label>
              <input 
                type="text" 
                required
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                className="bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors font-['Space_Grotesk'] text-base"
                placeholder="Ej: Familia García"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-slate-300 font-['Outfit'] text-sm tracking-wide">¿Asistirá?</label>
              <div className="flex gap-3">
                <label className="flex-1 cursor-pointer">
                  <input 
                    type="radio" 
                    name="asistira" 
                    value="si"
                    checked={formData.asistira === 'si'}
                    onChange={(e) => setFormData({...formData, asistira: e.target.value})}
                    className="peer sr-only"
                  />
                  <div className="text-center py-3 rounded-xl border border-slate-600 peer-checked:bg-indigo-600/30 peer-checked:border-indigo-400 text-slate-400 peer-checked:text-white transition-all font-['Outfit'] text-sm sm:text-base">
                    ✓ Confirmo
                  </div>
                </label>
                <label className="flex-1 cursor-pointer">
                  <input 
                    type="radio" 
                    name="asistira" 
                    value="no"
                    checked={formData.asistira === 'no'}
                    onChange={(e) => setFormData({...formData, asistira: e.target.value})}
                    className="peer sr-only"
                  />
                  <div className="text-center py-3 rounded-xl border border-slate-600 peer-checked:bg-slate-700 peer-checked:border-slate-400 text-slate-400 peer-checked:text-white transition-all font-['Outfit'] text-sm sm:text-base">
                    No podré ir
                  </div>
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-slate-300 font-['Outfit'] text-sm tracking-wide">Menú especial (opcional)</label>
              <input 
                type="text" 
                value={formData.menuEspecial}
                onChange={(e) => setFormData({...formData, menuEspecial: e.target.value})}
                className="bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors font-['Space_Grotesk'] text-base"
                placeholder="Ej: Celíaco, Vegetariano, etc."
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="mt-2 bg-indigo-600 active:bg-indigo-700 hover:bg-indigo-500 text-white py-4 rounded-xl font-['Outfit'] tracking-wider uppercase text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2 touch-manipulation"
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin text-lg">sync</span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-lg">send</span>
                  Enviar Respuesta
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default RsvpNere;
