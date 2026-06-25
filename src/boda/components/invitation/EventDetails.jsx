import React from 'react';
import { motion } from 'framer-motion';
import { useWeddingConfig } from '../../hooks/useWeddingConfig';

const EventCard = ({ title, location, address, time, mapUrl, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay }}
        whileHover={{ y: -10 }}
        className="bg-white p-8 rounded-2xl shadow-lg border border-invitation-gold/20 relative overflow-hidden group transition-all duration-500 hover:shadow-2xl hover:border-invitation-gold cursor-pointer"
    >
        {/* Decorative elements that glow on hover */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-invitation-gold/5 rounded-bl-full -mr-16 -mt-16 transition-all duration-700 group-hover:bg-invitation-gold/20 group-hover:scale-110"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-invitation-brown/5 rounded-tr-full -ml-8 -mb-8 transition-all duration-700 group-hover:bg-invitation-brown/10 group-hover:scale-125"></div>

        <div className="relative z-10">
            <h3 className="font-serif text-3xl text-invitation-brown mb-1 transition-transform duration-500 group-hover:translate-x-1">{title}</h3>
            <div className="flex items-center gap-2 mb-6">
                <span className="w-8 h-px bg-invitation-gold group-hover:w-12 transition-all duration-500"></span>
                <p className="text-invitation-brown font-serif italic text-xl font-bold">{time}</p>
            </div>
            
            <div className="space-y-3 mb-8">
                <p className="font-bold text-invitation-text text-lg leading-tight transition-colors duration-500 group-hover:text-invitation-brown">{location}</p>
                <div className="flex items-center gap-2 text-gray-500 transition-colors duration-500 group-hover:text-gray-700">
                    <span className="material-symbols-outlined text-sm">location_on</span>
                    <p className="text-sm font-medium">{address}</p>
                </div>
            </div>

            <div className="w-full h-44 rounded-xl overflow-hidden border border-invitation-gold/30 shadow-inner relative transition-all duration-700 group-hover:border-invitation-gold group-hover:shadow-lg">
                <iframe
                    src={mapUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 grayscale brightness-90 contrast-110 opacity-80 group-hover:grayscale-0 group-hover:brightness-100 group-hover:opacity-100 transition-all duration-700 ease-out"
                    title={`Mapa de ${title}`}
                ></iframe>
            </div>
            
            <p className="text-[10px] text-invitation-gold/60 uppercase tracking-[0.3em] text-center mt-5 transition-all duration-500 group-hover:opacity-100 group-hover:text-invitation-brown group-hover:tracking-[0.4em] font-bold">
                Toca para abrir ubicación
            </p>
        </div>
    </motion.div>
);

const EventDetails = () => {
    const { config, loading } = useWeddingConfig();

    if (loading) return null;

    const ceremony = {
        name: config?.ceremony?.name || "Parroquia Sagrado Corazón de Jesús",
        address: config?.ceremony?.address || "Fray Mamerto Esquiú 1396, El Jagüel",
        time: config?.ceremony?.time || "20:00 hs",
        mapUrl: config?.ceremony?.mapUrl || "https://maps.google.com/maps?q=Parroquia+Sagrado+Corazón+de+Jesús+Fray+Mamerto+Esquiú+1396+El+Jagüel&t=&z=17&ie=UTF8&iwloc=&output=embed"
    };

    const party = {
        name: config?.party?.name || "Salón Capilla San José",
        address: config?.party?.address || "Pedro Gandulfo 1122, El Jagüel",
        time: config?.party?.time || "21:30 hs",
        mapUrl: config?.party?.mapUrl || "https://maps.google.com/maps?q=Salón+Capilla+San+José+Pedro+Gandulfo+1122+El+Jagüel&t=&z=15&ie=UTF8&iwloc=&output=embed"
    };

    return (
        <section className="space-y-12">
            <div className="text-center space-y-4">
                <span className="text-invitation-brown/70 uppercase tracking-[0.3em] text-xs font-bold">Itinerario</span>
                <h2 className="font-serif text-4xl text-invitation-brown">Celebración</h2>
                <p className="text-invitation-brown font-medium max-w-md mx-auto italic text-lg leading-relaxed">
                    Dios pensó en este día para nosotros. Nosotros queremos compartirlo con vos.
                </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <EventCard
                    title="Ceremonia Religiosa"
                    location={ceremony.name}
                    address={ceremony.address}
                    time={ceremony.time}
                    mapUrl={ceremony.mapUrl}
                    delay={0.2}
                />
                <EventCard
                    title="Fiesta"
                    location={party.name}
                    address={party.address}
                    time={party.time}
                    mapUrl={party.mapUrl}
                    delay={0.4}
                />
            </div>

            {/* Dress Code Section - Unified with GiftSection style */}
            <motion.section 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
                className="text-center space-y-6 pt-12 border-t border-invitation-gold/30"
            >
                <div className="inline-block p-4 rounded-full border border-invitation-gold/30 mb-2">
                    <span className="material-symbols-outlined text-invitation-gold text-3xl">checkroom</span>
                </div>

                <h2 className="font-serif text-3xl md:text-4xl text-invitation-brown uppercase tracking-[0.2em] font-medium">Dress Code</h2>

                <div className="space-y-4">
                    <p className="font-serif text-invitation-brown italic text-2xl font-bold">Semi-formal</p>
                    <p className="font-serif text-invitation-brown max-w-lg mx-auto leading-relaxed text-lg px-4 font-medium">
                        La idea es estar elegante pero sin complicaciones. Queremos un look festivo pero auténtico, donde lo único obligatorio es venir con ganas de pasarla bien con nosotros.
                    </p>
                </div>
            </motion.section>
        </section>
    );
};

export default EventDetails;
