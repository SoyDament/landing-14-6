import React, { useState } from 'react';
import { FaCheck, FaTimes, FaUndo, FaUserMinus, FaFilter, FaUtensils } from 'react-icons/fa';
import { AdminCard } from './AdminCard';

const AdminStatsTab = ({ guestStats, guests = [], updateGuest, rsvps = [], music = [], deleteItem }) => {
    const [selectedFamily, setSelectedFamily] = useState('Todas');
    
    // Get unique families from guests
    const families = ['Todas', ...new Set(guests.map(g => g.familyName).filter(Boolean))].sort();

    const filteredGuests = selectedFamily === 'Todas' 
        ? guests 
        : guests.filter(g => g.familyName === selectedFamily);

    const filteredRsvps = selectedFamily === 'Todas'
        ? rsvps
        : rsvps.filter(r => {
            const guest = guests.find(g => g.fullName && r.fullName && g.fullName.trim().toLowerCase() === r.fullName.trim().toLowerCase());
            return guest?.familyName === selectedFamily;
        });

    // Function to completely reset a guest's RSVP
    const handleResetGuest = async (guest) => {
        if (!window.confirm(`¿Seguro querés reiniciar la invitación de ${guest.fullName}? Se borrarán sus datos cargados (comida, mensaje, etc.)`)) return;

        try {
            // 1. Reset status and priority in whitelist
            await updateGuest(guest.id, { 
                status: 'pending',
                priority: 0 
            });

            // 2. Find and delete their RSVP record if it exists
            const rsvpRecord = (rsvps || []).find(r => r.fullName && r.fullName.trim().toLowerCase() === guest.fullName.trim().toLowerCase());
            if (rsvpRecord) {
                await deleteItem('rsvps', rsvpRecord.id);
            }
        } catch (error) {
            console.error("Error resetting guest:", error);
        }
    };

    return (
        <div className="col-span-1 md:col-span-2 lg:col-span-3 space-y-6 md:space-y-10 animate-fadeIn relative pb-20">
            {/* FAMILY FILTER ROW */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white/50 backdrop-blur-md p-4 rounded-3xl border border-invitation-gold/10">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-invitation-gold/10 rounded-xl text-invitation-gold">
                        <FaFilter size={14} />
                    </div>
                    <div>
                        <h2 className="text-sm font-black uppercase tracking-[0.1em] text-invitation-brown leading-none">Filtrar por Familia</h2>
                        <p className="text-[10px] text-invitation-gold italic mt-0.5">Organiza tu vista rápidamente</p>
                    </div>
                </div>
                
                <select 
                    value={selectedFamily}
                    onChange={(e) => setSelectedFamily(e.target.value)}
                    className="w-full md:w-64 p-3 bg-white border border-invitation-gold/20 rounded-2xl text-[14px] font-bold text-[#4A2818] outline-none focus:border-invitation-gold shadow-sm"
                >
                    {families.map(fam => (
                        <option key={fam} value={fam}>{fam}</option>
                    ))}
                </select>
            </div>

            {/* Top StatCards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <div className="bg-white/80 backdrop-blur-md p-5 md:p-8 rounded-[2rem] border border-invitation-gold/20 shadow-xl flex flex-col items-center justify-center text-center group hover:border-invitation-gold transition-all duration-500">
                    <p className="text-4xl md:text-5xl font-serif text-invitation-brown mb-2 font-bold group-hover:scale-110 transition-transform">
                        {guestStats.totalPeople}
                    </p>
                    <p className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-invitation-brown/50 leading-none">
                        Total Invitados
                    </p>
                </div>

                <div className="bg-white/80 backdrop-blur-md p-5 md:p-8 rounded-[2rem] border border-green-100 shadow-xl flex flex-col items-center justify-center text-center group hover:border-green-400 transition-all duration-500 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mt-10 opacity-50"></div>
                    <p className="text-4xl md:text-5xl font-serif text-[#1E5D28] mb-2 font-bold group-hover:scale-110 transition-transform relative z-10">
                        {guestStats.confirmedPeople}
                    </p>
                    <p className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-[#1E5D28]/60 leading-none relative z-10">
                        Confirmados
                    </p>
                </div>

                <div className="bg-white/80 backdrop-blur-md p-5 md:p-8 rounded-[2rem] border border-invitation-gold/20 shadow-xl flex flex-col items-center justify-center text-center group hover:border-invitation-gold transition-all duration-500">
                    <p className="text-4xl md:text-5xl font-serif text-invitation-gold mb-2 font-bold group-hover:scale-110 transition-transform">
                        {guestStats.pending}
                    </p>
                    <p className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-invitation-gold leading-none">
                        Falta Confirmar
                    </p>
                </div>

                <div className="bg-white/80 backdrop-blur-md p-5 md:p-8 rounded-[2rem] border border-red-50 shadow-xl flex flex-col items-center justify-center text-center group hover:border-red-200 transition-all duration-500">
                    <p className="text-4xl md:text-5xl font-serif text-red-700/60 mb-2 font-bold group-hover:scale-110 transition-transform">
                        {guestStats.declined}
                    </p>
                    <p className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-red-700/40 leading-none">
                        No Asistirán
                    </p>
                </div>
            </div>

            {/* Detailed Lists */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                {/* 1. CONFIRMED LIST */}
                <div className="bg-white/80 backdrop-blur-md p-6 md:p-8 rounded-[2.5rem] border border-invitation-gold/20 shadow-xl overflow-hidden flex flex-col max-h-[600px]">
                    <h4 className="text-invitation-brown font-serif text-xl border-b border-invitation-gold/30 pb-2 mb-4 sticky top-0 bg-white/90 z-10">
                        ✅ Confirmados ({filteredGuests.filter(g => g.status === 'confirmed').length})
                    </h4>
                    {filteredGuests.filter(g => g.status === 'confirmed').length > 0 ? (
                        <ul className="space-y-2 overflow-y-auto custom-scrollbar pr-2">
                            {filteredGuests
                                .filter(g => g.status === 'confirmed')
                                .sort((a, b) => {
                                    const timeA = a.updatedAt?.seconds || a.createdAt?.seconds || 0;
                                    const timeB = b.updatedAt?.seconds || b.createdAt?.seconds || 0;
                                    return timeA - timeB; 
                                })
                                .map(g => (
                                <li key={g.id} className="text-sm font-bold text-[#1E5D28] bg-[#EBF7EE] p-3 rounded-xl border border-[#1E5D28]/10 flex justify-between items-center group">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span>{g.fullName}</span>
                                            {g.familyName && <span className="text-[10px] bg-white/50 px-1.5 rounded text-[#1E5D28]/60 uppercase">{g.familyName}</span>}
                                        </div>
                                        {g.invited && <span className="text-[8px] uppercase tracking-widest opacity-60">Invitación enviada</span>}
                                    </div>
                                    <div className="flex gap-1">
                                        <button 
                                            onClick={() => handleResetGuest(g)}
                                            title="Reiniciar invitación"
                                            className="p-2 text-gray-400 hover:text-orange-500 transition-all"
                                        >
                                            <FaUndo size={12} />
                                        </button>
                                        <button 
                                            onClick={() => updateGuest(g.id, { status: 'pending' })} 
                                            className="p-2 text-gray-400 hover:text-red-500 transition-all"
                                        >
                                            <FaTimes size={12} />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-400 italic text-sm text-center py-10">No hay confirmados aún.</p>
                    )}
                </div>

                {/* 2. PENDING LIST */}
                <div className="bg-white/80 backdrop-blur-md p-6 md:p-8 rounded-[2.5rem] border border-invitation-gold/20 shadow-xl overflow-hidden flex flex-col max-h-[600px]">
                    <h4 className="text-invitation-brown font-serif text-xl border-b border-invitation-gold/30 pb-2 mb-4 sticky top-0 bg-white/90 z-10">
                        ⌛ Faltan responder ({filteredGuests.filter(g => g.status === 'pending').length})
                    </h4>
                    <ul className="space-y-2 overflow-y-auto custom-scrollbar pr-2">
                        {filteredGuests.filter(g => g.status === 'pending').length > 0 ? (
                            filteredGuests.filter(g => g.status === 'pending').map(g => (
                                <li key={g.id} className="text-sm font-bold text-invitation-brown bg-invitation-bg/50 p-3 rounded-xl border border-invitation-gold/10 flex justify-between items-center group">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span>{g.fullName}</span>
                                            {g.familyName && <span className="text-[10px] bg-white/50 px-1.5 rounded text-invitation-brown/60 uppercase">{g.familyName}</span>}
                                        </div>
                                        <span className={`text-[8px] uppercase tracking-widest ${g.invited ? 'text-invitation-gold' : 'text-gray-400'}`}>
                                            {g.invited ? 'Enviada' : 'Sin enviar'}
                                        </span>
                                    </div>
                                    <button onClick={() => updateGuest(g.id, { status: 'confirmed' })} className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-green-600 transition-all"><FaCheck size={12} /></button>
                                </li>
                            ))
                        ) : (
                            <li className="text-gray-400 italic text-sm text-center py-10 px-4 flex flex-col items-center gap-3">
                                <div className="p-4 bg-green-50 rounded-full text-green-500"><FaCheck size={20} /></div>
                                ¡Todos los invitados respondieron!
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            {/* 3. DETALLE RSVP (MESSAGES) Section */}
            <div className="space-y-6 pt-10 border-t border-invitation-gold/20">
                <div className="flex items-center gap-3 px-4">
                    <div className="p-3 bg-invitation-brown text-white rounded-2xl shadow-lg">
                        <FaUtensils size={18} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-serif text-invitation-brown leading-tight">Detalle de Mensajes y Dietas</h2>
                        <p className="text-[10px] font-black uppercase tracking-widest text-invitation-gold italic">Información clave para el salón</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRsvps.length > 0 ? (
                        filteredRsvps.map(rsvp => {
                            const guest = guests.find(g => g.fullName && rsvp.fullName && g.fullName.trim().toLowerCase() === rsvp.fullName.trim().toLowerCase());
                            return (
                                <AdminCard key={rsvp.id} onDelete={() => deleteItem('rsvps', rsvp.id)}>
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <h3 className="font-bold text-invitation-text leading-none">{rsvp.fullName}</h3>
                                            {guest?.familyName && (
                                                <span className="inline-block text-[8px] bg-invitation-gold/10 text-invitation-brown px-1.5 py-0.5 rounded-full font-black uppercase tracking-widest border border-invitation-gold/20">
                                                    Fam. {guest.familyName}
                                                </span>
                                            )}
                                            <div className="block pt-1">
                                                <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] uppercase font-bold 
                                                    ${rsvp.attendance === 'yes' 
                                                        ? 'bg-invitation-gold/20 text-invitation-brown border border-invitation-gold/40' 
                                                        : 'bg-red-50 text-red-700/60 border border-red-100'}`}>
                                                    {rsvp.attendance === 'yes' ? <FaCheck size={8} /> : <FaTimes size={8} />}
                                                    {rsvp.attendance === 'yes' ? 'Confirmado' : 'No Asiste'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {(rsvp.dietaryRestrictions || rsvp.message) && (
                                        <div className="bg-invitation-bg/80 p-3 rounded-xl text-xs text-invitation-text space-y-2 mt-3 border border-invitation-gold/30 shadow-inner">
                                            {rsvp.dietaryRestrictions && (
                                                <p className="flex items-center gap-2 font-bold text-orange-700/80 uppercase text-[9px] tracking-wider">
                                                    <FaUtensils size={10} /> {rsvp.dietaryRestrictions}
                                                </p>
                                            )}
                                            {rsvp.message && (
                                                <div className="relative pl-3 border-l-2 border-invitation-gold/40 py-1">
                                                    <p className="italic font-serif text-[#4A2818] leading-relaxed text-[13px]">"{rsvp.message}"</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </AdminCard>
                            );
                        })
                    ) : (
                        <div className="col-span-full py-20 text-center text-gray-400 italic bg-white/40 rounded-[2.5rem] border-2 border-dashed border-invitation-gold/10">
                            {selectedFamily === 'Todas' ? 'Aún no hay mensajes procesados.' : `No hay mensajes para la familia ${selectedFamily}.`}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminStatsTab;
