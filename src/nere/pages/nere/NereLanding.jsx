import React from 'react';
import { motion } from 'framer-motion';

import HeroNere from '../../components/nere/HeroNere';
import LocationNere from '../../components/nere/LocationNere';
import RsvpNere from '../../components/nere/RsvpNere';
import MusicNere from '../../components/nere/MusicNere';

const NereLanding = () => {
  return (
    <div className="w-full flex flex-col items-center">
      {/* Portada */}
      <section className="w-full min-h-[100dvh] flex flex-col justify-center items-center relative">
        <HeroNere />
      </section>

      {/* Ubicación y Fecha */}
      <section className="w-full py-16 sm:py-20 px-4 sm:px-6 md:px-8 max-w-4xl mx-auto border-t border-slate-700/50">
        <LocationNere />
      </section>

      {/* RSVP */}
      <section className="w-full py-16 sm:py-20 px-4 sm:px-6 md:px-8 max-w-4xl mx-auto border-t border-slate-700/50">
        <RsvpNere />
      </section>

      {/* Música, Dress Code y Regalos */}
      <section className="w-full py-16 sm:py-20 px-4 sm:px-6 md:px-8 max-w-4xl mx-auto border-t border-slate-700/50">
        <MusicNere />
      </section>

      {/* Footer */}
      <footer className="w-full py-8 text-center text-slate-500 text-xs sm:text-sm border-t border-slate-800 px-4">
        <p>¡Te espero para compartir una noche inolvidable!</p>
        <p className="mt-2 font-['Great_Vibes'] text-2xl sm:text-3xl text-slate-400">Nere</p>
      </footer>
    </div>
  );
};

export default NereLanding;
