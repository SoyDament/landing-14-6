import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../../firebase';
import { FaSave, FaChurch, FaGlassCheers, FaUsers } from 'react-icons/fa';

const GlobalConfigTab = ({ updateConfig }) => {
    const [config, setConfig] = useState({
        brideName: 'Mariana',
        groomName: 'Damian',
        eventDate: '2026-05-16',
        ceremony: {
            name: 'Parroquia Sagrado Corazón de Jesús y Ntra Sra del Rosario de San Nicolás',
            address: 'Fray Mamerto Esquiú 1396, El Jagüel',
            time: '20:00 hs',
            mapUrl: 'https://maps.google.com/maps?q=Parroquia+Sagrado+Corazón+de+Jesús+y+Ntra+Sra+del+Rosario+de+San+Nicolás+Fray+Mamerto+Esquiú+1396+El+Jagüel&t=&z=15&ie=UTF8&iwloc=&output=embed'
        },
        party: {
            name: 'Salón Capilla San José',
            address: 'Pedro Gandulfo 1122, El Jagüel',
            time: '21:30 hs',
            mapUrl: 'https://maps.google.com/maps?q=Salón+Capilla+San+José+Pedro+Gandulfo+1122+El+Jagüel&t=&z=15&ie=UTF8&iwloc=&output=embed'
        },
        bank: {
            owner: 'Damian Gonzalo Carballo',
            cbu: '4530000800018119091200',
            alias: 'Mariana.Damian.Boda'
        },
        backupAlbumUrl: '',
        rsvpOpen: true,
        showGifts: true
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const docRef = doc(db, 'settings', 'wedding_config');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setConfig(prev => ({ ...prev, ...docSnap.data() }));
                }
            } catch (error) {
                console.error("Error fetching config:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchConfig();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateConfig(config);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Cargando configuración...</div>;

    return (
        <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="col-span-1 md:col-span-2 lg:col-span-3 space-y-8"
        >
            <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-invitation-gold/20 shadow-xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl font-serif text-invitation-brown">Configuración Global</h2>
                        <p className="text-sm text-invitation-gold italic">Gestioná los datos principales de la invitación</p>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-invitation-brown text-white px-6 py-3 rounded-xl font-bold text-xs tracking-widest uppercase hover:bg-invitation-text transition-all disabled:opacity-50"
                    >
                        {saving ? 'Guardando...' : <><FaSave /> Guardar Cambios</>}
                    </button>
                </div>


                <div className="grid md:grid-cols-2 gap-8">
                    {/* Sección Nombres */}
                    <div className="space-y-4 p-6 bg-invitation-bg/50 rounded-2xl border border-invitation-gold/10">
                        <div className="flex items-center gap-2 text-invitation-brown mb-2">
                            <FaUsers /> <h3 className="font-bold uppercase tracking-wider text-xs">Los Novios</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest text-invitation-gold font-bold">Novia</label>
                                <input 
                                    className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                                    value={config.brideName}
                                    onChange={e => setConfig({...config, brideName: e.target.value})}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest text-invitation-gold font-bold">Novio</label>
                                <input 
                                    className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                                    value={config.groomName}
                                    onChange={e => setConfig({...config, groomName: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Sección Fecha */}
                    <div className="space-y-4 p-6 bg-invitation-bg/50 rounded-2xl border border-invitation-gold/10">
                        <div className="flex items-center gap-2 text-invitation-brown mb-2">
                            <FaSave /> <h3 className="font-bold uppercase tracking-wider text-xs">Fecha del Evento</h3>
                        </div>
                        <input 
                            type="date"
                            className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                            value={config.eventDate}
                            onChange={e => setConfig({...config, eventDate: e.target.value})}
                        />
                    </div>

                    {/* Configuración de Invitación */}
                    <div className="space-y-4 p-6 bg-invitation-bg/50 rounded-2xl border border-invitation-gold/10">
                        <div className="flex items-center gap-2 text-invitation-brown mb-2">
                            <FaSave /> <h3 className="font-bold uppercase tracking-wider text-xs">Ajustes de Interacción</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-invitation-gold/20 shadow-sm">
                                <div>
                                    <p className="text-sm font-bold text-invitation-brown">Estado de Confirmaciones</p>
                                    <p className="text-[10px] text-invitation-gold italic uppercase">Habilitar/Deshabilitar RSVPs</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        className="sr-only peer"
                                        checked={config.rsvpOpen ?? true}
                                        onChange={e => setConfig({...config, rsvpOpen: e.target.checked})}
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-invitation-gold"></div>
                                </label>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-invitation-gold/20 shadow-sm">
                                <div>
                                    <p className="text-sm font-bold text-invitation-brown">Gestor de Regalos</p>
                                    <p className="text-[10px] text-invitation-gold italic uppercase">Mostrar/Ocultar sección "Un Detalle"</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        className="sr-only peer"
                                        checked={config.showGifts ?? true}
                                        onChange={e => setConfig({...config, showGifts: e.target.checked})}
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-invitation-gold"></div>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Ceremonia */}
                    <div className="space-y-4 p-6 bg-invitation-bg/50 rounded-2xl border border-invitation-gold/10">
                        <div className="flex items-center gap-2 text-invitation-brown mb-2">
                            <FaChurch /> <h3 className="font-bold uppercase tracking-wider text-xs">Ceremonia</h3>
                        </div>
                        <input 
                            placeholder="Nombre del lugar"
                            className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                            value={config.ceremony.name}
                            onChange={e => setConfig({...config, ceremony: {...config.ceremony, name: e.target.value}})}
                        />
                        <input 
                            placeholder="Dirección"
                            className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                            value={config.ceremony.address}
                            onChange={e => setConfig({...config, ceremony: {...config.ceremony, address: e.target.value}})}
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input 
                                placeholder="Horario (ej: 20:00 hs)"
                                className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                                value={config.ceremony.time}
                                onChange={e => setConfig({...config, ceremony: {...config.ceremony, time: e.target.value}})}
                            />
                            <input 
                                placeholder="Link Google Maps"
                                className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                                value={config.ceremony.mapUrl}
                                onChange={e => setConfig({...config, ceremony: {...config.ceremony, mapUrl: e.target.value}})}
                            />
                        </div>
                    </div>

                    {/* Fiesta */}
                    <div className="space-y-4 p-6 bg-invitation-bg/50 rounded-2xl border border-invitation-gold/10">
                        <div className="flex items-center gap-2 text-invitation-brown mb-2">
                            <FaGlassCheers /> <h3 className="font-bold uppercase tracking-wider text-xs">Fiesta</h3>
                        </div>
                        <input 
                            placeholder="Nombre del salón"
                            className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                            value={config.party.name}
                            onChange={e => setConfig({...config, party: {...config.party, name: e.target.value}})}
                        />
                        <input 
                            placeholder="Dirección"
                            className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                            value={config.party.address}
                            onChange={e => setConfig({...config, party: {...config.party, address: e.target.value}})}
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input 
                                placeholder="Horario (ej: 21:30 hs)"
                                className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                                value={config.party.time}
                                onChange={e => setConfig({...config, party: {...config.party, time: e.target.value}})}
                            />
                            <input 
                                placeholder="Link Google Maps"
                                className="w-full bg-white border border-invitation-gold/30 p-3 rounded-lg text-sm focus:outline-none focus:border-invitation-brown"
                                value={config.party.mapUrl}
                                onChange={e => setConfig({...config, party: {...config.party, mapUrl: e.target.value}})}
                            />
                        </div>
                    </div>

                    {/* Plan B - Álbum Externo */}
                    <div className="space-y-4 p-6 bg-red-50 rounded-2xl border border-red-200 col-span-1 md:col-span-2">
                        <div className="flex items-center gap-2 text-red-800 mb-2">
                            <span className="material-symbols-outlined text-sm">warning</span> 
                            <h3 className="font-bold uppercase tracking-wider text-xs">Plan B: Álbum de Fotos Externo</h3>
                        </div>
                        <p className="text-[10px] text-red-600 uppercase font-bold tracking-widest mb-2">
                            Solo se activará en la web de invitados si pegás un link aquí.
                        </p>
                        <div className="flex gap-3">
                            <input 
                                placeholder="Link de Google Photos, iCloud o Drive..."
                                className="flex-1 bg-white border border-red-200 p-3 rounded-lg text-sm focus:outline-none focus:border-red-500"
                                value={config.backupAlbumUrl || ''}
                                onChange={e => setConfig({...config, backupAlbumUrl: e.target.value})}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default GlobalConfigTab;
