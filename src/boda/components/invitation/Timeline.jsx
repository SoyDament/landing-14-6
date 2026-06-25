import React from 'react';
import { motion } from 'framer-motion';

const TimelineStep = ({ time, title, icon, isLast }) => (
    <div className="relative flex gap-8 pb-12">
        {!isLast && (
            <div className="absolute left-[19px] top-8 bottom-0 w-0.5 bg-invitation-gold/30"></div>
        )}
        
        <motion.div 
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            className="relative z-10 flex items-center justify-center w-10 h-10 rounded-full bg-invitation-bg border-2 border-invitation-gold shadow-sm"
        >
            <span className="material-symbols-outlined text-invitation-brown text-xl">{icon}</span>
        </motion.div>

        <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col pt-1"
        >
            <span className="text-invitation-gold font-serif italic text-lg leading-none mb-1">{time}</span>
            <h4 className="font-serif text-xl text-invitation-brown font-medium">{title}</h4>
        </motion.div>
    </div>
);

const Timeline = () => {
    return (
        <section className="py-12 px-4 max-w-md mx-auto">
            <div className="text-center mb-16">
                <span className="text-invitation-brown/70 uppercase tracking-[0.3em] text-xs font-bold">Cronograma</span>
                <h2 className="font-serif text-4xl text-invitation-brown mt-2">Nuestra Historia en el Día</h2>
                <div className="w-12 h-0.5 bg-invitation-gold mx-auto mt-6"></div>
            </div>

            <div className="flex flex-col">
                <TimelineStep 
                    time="20:00 hs" 
                    title="Ceremonia Religiosa" 
                    icon="church" 
                />
                <TimelineStep 
                    time="21:30 hs" 
                    title="Recepción & Fiesta" 
                    icon="celebration" 
                />
                <TimelineStep 
                    time="--:-- hs" 
                    title="Cena de Boda" 
                    icon="restaurant" 
                />
                <TimelineStep 
                    time="--:-- hs" 
                    title="¡A Bailar!" 
                    icon="music_note" 
                    isLast={true}
                />
            </div>

            <p className="text-center text-sm text-gray-400 italic mt-8">
                Próximamente actualizaremos los horarios detallados
            </p>
        </section>
    );
};

export default Timeline;
