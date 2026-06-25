import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWeddingConfig } from '../../hooks/useWeddingConfig';

const GiftSection = () => {
    const { config } = useWeddingConfig();
    const [showCbu, setShowCbu] = useState(false);

    if (config && config.showGifts === false) return null;

    return (
        <section className="text-center space-y-6">
            <div className="inline-block p-4 rounded-full border border-invitation-gold/30 mb-4">
                <span className="material-symbols-outlined text-invitation-gold text-3xl">redeem</span>
            </div>

            <h2 className="font-serif text-4xl text-invitation-brown uppercase tracking-[0.2em] font-medium">Un detalle</h2>

            <p className="font-serif text-invitation-brown italic max-w-lg mx-auto leading-relaxed text-lg px-4">
                Con que estés ahí, ya tenemos todo. Pero si querés regalarnos algo, podés ayudarnos a cumplir nuestros sueños juntos.
            </p>

            <button
                onClick={() => setShowCbu(!showCbu)}
                className="text-invitation-brown border-b border-invitation-brown pb-0.5 text-sm uppercase tracking-widest hover:text-invitation-gold hover:border-invitation-gold transition-colors"
            >
                {showCbu ? 'Ocultar Datos' : 'Ver Datos Bancarios'}
            </button>

            <AnimatePresence>
                {showCbu && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white/70 backdrop-blur-md p-8 rounded-2xl shadow-xl max-w-sm mx-auto overflow-hidden border border-invitation-gold/40 space-y-6 text-left relative group"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-invitation-gold/5 rounded-bl-full -mr-16 -mt-16 group-hover:bg-invitation-gold/10 transition-colors"></div>
                        
                        <div className="space-y-4 relative z-10">
                            <div>
                                <p className="text-[10px] uppercase tracking-[0.3em] text-invitation-brown/50 mb-1">Titular</p>
                                <p className="font-serif text-invitation-brown text-lg font-medium">{config?.bank?.owner || 'Damián Gonzalo Carballo'}</p>
                            </div>
                            
                            <div>
                                <p className="text-[10px] uppercase tracking-[0.3em] text-invitation-brown/50 mb-1">CBU</p>
                                <p className="font-mono text-invitation-brown text-sm tracking-wide bg-invitation-gold/10 p-2 rounded select-all break-all border border-invitation-gold/20">{config?.bank?.cbu || '4530000800018119091200'}</p>
                            </div>

                            <div>
                                <p className="text-[10px] uppercase tracking-[0.3em] text-invitation-brown/50 mb-1">Alias</p>
                                <p className="font-serif text-invitation-brown text-lg font-medium">{config?.bank?.alias || 'Mariana.Damian.Boda'}</p>
                            </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-invitation-gold/20 text-center">
                            <p className="text-[10px] text-invitation-gold italic uppercase tracking-[0.1em]">¡Muchas gracias por el detalle!</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default GiftSection;
