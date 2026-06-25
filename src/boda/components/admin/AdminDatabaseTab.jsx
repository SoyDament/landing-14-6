import React, { useState, useMemo } from 'react';
import { FaTrash, FaCheck, FaTimes, FaUndo, FaFilter, FaUtensils, FaEdit, FaChevronDown, FaChevronUp, FaEnvelope } from 'react-icons/fa';
import { toast } from 'sonner';

const AdminDatabaseTab = ({ guests = [], guestStats, rsvps = [], deleteItem, deleteGuest, updateGuest, addGuest, hasMore, loadMore, loadingMore }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFamily, setSelectedFamily] = useState('Todas');
    const [statusFilter, setStatusFilter] = useState('all'); // all, confirmed, pending, declined
    const [sortByRecent, setSortByRecent] = useState(true);
    const [newGuestName, setNewGuestName] = useState('');
    const [editingGuest, setEditingGuest] = useState(null);
    const [expandedGuestId, setExpandedGuestId] = useState(null);

    const handleAddGuest = async (e) => {
        e.preventDefault();
        if (!newGuestName.trim()) return;
        const name = newGuestName;
        setNewGuestName('');
        await addGuest(name, 1);
    };

    const handleUpdateGuest = async (id, field, value) => {
        setEditingGuest(null);
        await updateGuest(id, { [field]: value });
    };

    const handleResetGuest = async (guest) => {
        if (!window.confirm(`¿Seguro querés reiniciar la invitación de ${guest.fullName}? Se borrarán sus datos cargados.`)) return;

        try {
            await updateGuest(guest.id, { status: 'pending', priority: 0 });
            const rsvpRecord = (rsvps || []).find(r => r.fullName && r.fullName.trim().toLowerCase() === guest.fullName.trim().toLowerCase());
            if (rsvpRecord) {
                await deleteItem('rsvps', rsvpRecord.id);
            }
        } catch (error) {
            console.error("Error resetting guest:", error);
        }
    };

    const families = ['Todas', ...new Set(guests.map(g => g.familyName).filter(Boolean))].sort();

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate();
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours} h`;
        return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
    };

    const getRsvpDetails = (guest) => {
        return rsvps.find(r => r.fullName && r.fullName.trim().toLowerCase() === guest.fullName.trim().toLowerCase());
    };

    const filteredGuests = useMemo(() => {
        return guests.filter(g => {
            const matchesSearch = g.fullName.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesFamily = selectedFamily === 'Todas' || g.familyName === selectedFamily;
            const matchesStatus = statusFilter === 'all' || g.status === statusFilter;
            return matchesSearch && matchesFamily && matchesStatus;
        }).sort((a, b) => {
            if (sortByRecent) {
                const rsvpA = getRsvpDetails(a);
                const rsvpB = getRsvpDetails(b);
                if (rsvpA && rsvpB) return (rsvpB.createdAt?.seconds || 0) - (rsvpA.createdAt?.seconds || 0);
                if (rsvpA) return -1;
                if (rsvpB) return 1;
            }
            if (a.status === 'confirmed' && b.status !== 'confirmed') return -1;
            if (a.status !== 'confirmed' && b.status === 'confirmed') return 1;
            return a.fullName.localeCompare(b.fullName);
        });
    }, [guests, searchTerm, selectedFamily, statusFilter, sortByRecent, rsvps]);

    return (
        <div className="space-y-6 animate-fadeIn pb-20">
            {/* STATS ROW */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <div className="bg-white/80 backdrop-blur-md p-5 rounded-[2rem] border border-gray-100 shadow-xl flex flex-col items-center justify-center text-center relative">
                    <p className="text-3xl md:text-4xl font-serif text-[#4A2818] mb-1 font-bold">{guestStats.total}</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#4A2818]/50 leading-none">Total Invitaciones</p>
                </div>
                <div className="bg-white/80 backdrop-blur-md p-5 rounded-[2rem] border border-green-100 shadow-xl flex flex-col items-center justify-center text-center relative">
                    <p className="text-3xl md:text-4xl font-serif text-[#1E5D28] mb-1 font-bold">{guestStats.confirmed}</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1E5D28]/60 leading-none">Confirmadas</p>
                </div>
                <div className="bg-white/80 backdrop-blur-md p-5 rounded-[2rem] border border-amber-100 shadow-xl flex flex-col items-center justify-center text-center">
                    <p className="text-3xl md:text-4xl font-serif text-amber-600 mb-1 font-bold">{guestStats.pending}</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600/60 leading-none">Inv. sin responder</p>
                </div>
                <div className="bg-white/80 backdrop-blur-md p-5 rounded-[2rem] border border-red-50 shadow-xl flex flex-col items-center justify-center text-center">
                    <p className="text-3xl md:text-4xl font-serif text-red-700/60 mb-1 font-bold">{guestStats.declined}</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-700/40 leading-none">Inv. canceladas</p>
                </div>
            </div>

            {/* CONTROLS ROW */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 bg-white p-4 rounded-[2rem] border border-gray-100 shadow-lg">
                    <form onSubmit={handleAddGuest} className="flex gap-2">
                        <input type="text" placeholder="Añadir invitado..." value={newGuestName} onChange={e => setNewGuestName(e.target.value)} className="flex-1 p-3 bg-gray-50 border rounded-xl text-sm font-bold outline-none" />
                        <button type="submit" className="bg-[#4A2818] text-white px-5 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#3A1F13] transition-colors">Añadir</button>
                    </form>
                </div>
                <div className="md:w-2/3 bg-white p-4 rounded-[2rem] border border-gray-100 shadow-lg flex flex-col md:flex-row gap-4 items-center">
                    <input type="text" placeholder="Buscar nombre..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full md:w-auto flex-1 p-3 bg-gray-50 border rounded-xl text-sm font-bold outline-none" />
                    
                    <select value={selectedFamily} onChange={(e) => setSelectedFamily(e.target.value)} className="w-full md:w-auto p-3 bg-gray-50 border rounded-xl text-sm font-bold text-[#4A2818] outline-none">
                        {families.map(fam => <option key={fam} value={fam}>{fam}</option>)}
                    </select>

                    <div className="flex bg-gray-50 rounded-xl border p-1 w-full md:w-auto">
                        <button onClick={() => setStatusFilter('all')} className={`flex-1 px-3 py-2 text-[10px] uppercase font-bold rounded-lg ${statusFilter === 'all' ? 'bg-white shadow text-[#4A2818]' : 'text-gray-400'}`}>Todos</button>
                        <button onClick={() => setStatusFilter('confirmed')} className={`flex-1 px-3 py-2 text-[10px] uppercase font-bold rounded-lg ${statusFilter === 'confirmed' ? 'bg-green-100 text-green-700' : 'text-gray-400'}`}>Sí</button>
                        <button onClick={() => setStatusFilter('pending')} className={`flex-1 px-3 py-2 text-[10px] uppercase font-bold rounded-lg ${statusFilter === 'pending' ? 'bg-amber-100 text-amber-700' : 'text-gray-400'}`}>Pend</button>
                        <button onClick={() => setStatusFilter('declined')} className={`flex-1 px-3 py-2 text-[10px] uppercase font-bold rounded-lg ${statusFilter === 'declined' ? 'bg-red-100 text-red-700' : 'text-gray-400'}`}>No</button>
                    </div>

                    <button 
                        onClick={() => setSortByRecent(!sortByRecent)} 
                        className={`p-3 rounded-xl border text-[10px] font-bold uppercase tracking-widest transition-all ${sortByRecent ? 'bg-amber-600 text-white border-amber-600 shadow-md' : 'bg-gray-50 text-gray-400'}`}
                        title="Ver confirmados recientes primero"
                    >
                        Recientes
                    </button>
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 text-[10px] uppercase tracking-widest font-black text-gray-500 border-b">
                                <th className="px-6 py-4">Invitado</th>
                                <th className="px-4 py-4 text-center">Estado</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredGuests.map(guest => {
                                const rsvpInfo = getRsvpDetails(guest);
                                const isExpanded = expandedGuestId === guest.id;
                                const isRecent = rsvpInfo?.createdAt && (new Date() - rsvpInfo.createdAt.toDate()) < 86400000;
                                
                                return (
                                    <React.Fragment key={guest.id}>
                                        <tr className={`hover:bg-gray-50/50 transition-colors group ${isRecent ? 'bg-green-50/30' : ''}`}>
                                            <td className="px-6 py-4">
                                                {editingGuest === guest.id ? (
                                                    <div className="flex flex-col gap-2">
                                                        <input autoFocus onBlur={e => handleUpdateGuest(guest.id, 'fullName', e.target.value)} defaultValue={guest.fullName} className="text-sm font-bold border-b outline-none bg-transparent" placeholder="Nombre completo" />
                                                        <input onBlur={e => handleUpdateGuest(guest.id, 'familyName', e.target.value)} defaultValue={guest.familyName} className="text-xs border-b outline-none bg-transparent text-gray-500 uppercase" placeholder="Familia (opcional)" />
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-sm text-[#4A2818] cursor-pointer hover:text-amber-600" onClick={() => setEditingGuest(guest.id)}>{guest.fullName}</span>
                                                            {isRecent && (
                                                                <span className="bg-green-500 text-white text-[7px] font-black px-1.5 py-0.5 rounded-full animate-pulse uppercase tracking-tighter">NUEVO</span>
                                                            )}
                                                            {rsvpInfo && (rsvpInfo.message || rsvpInfo.dietaryRestrictions) && (
                                                                <button onClick={() => setExpandedGuestId(isExpanded ? null : guest.id)} className="text-blue-500 hover:text-blue-700 bg-blue-50 p-1 rounded" title="Ver mensaje/dieta">
                                                                    <FaEnvelope size={10} />
                                                                </button>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 mt-0.5">
                                                            {guest.familyName && <span className="text-[10px] text-gray-400 uppercase font-bold">{guest.familyName}</span>}
                                                            {rsvpInfo && (
                                                                <span className="text-[9px] font-bold text-amber-600/60 uppercase tracking-tighter italic">
                                                                    Confirmó {formatTime(rsvpInfo.createdAt)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-4 py-4 text-center">
                                                {guest.status === 'confirmed' ? (
                                                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded text-[10px] font-bold uppercase"><FaCheck size={8}/> Confirmado</span>
                                                ) : guest.status === 'declined' ? (
                                                    <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded text-[10px] font-bold uppercase"><FaTimes size={8}/> No va</span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded text-[10px] font-bold uppercase border border-amber-100">Pendiente</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    {guest.status === 'pending' && (
                                                        <>
                                                            <button onClick={() => updateGuest(guest.id, { status: 'confirmed' })} className="p-2 text-gray-400 hover:text-green-600" title="Marcar confirmado"><FaCheck size={12} /></button>
                                                            <button onClick={() => updateGuest(guest.id, { status: 'declined' })} className="p-2 text-gray-400 hover:text-red-600" title="Marcar que no asiste"><FaTimes size={12} /></button>
                                                        </>
                                                    )}
                                                    {guest.status !== 'pending' && (
                                                        <button onClick={() => handleResetGuest(guest)} className="p-2 text-gray-400 hover:text-orange-500" title="Reiniciar RSVP"><FaUndo size={12} /></button>
                                                    )}
                                                    <button onClick={() => deleteGuest(guest.id)} className="p-2 text-gray-400 hover:text-red-500" title="Eliminar"><FaTrash size={12} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                        {isExpanded && rsvpInfo && (rsvpInfo.message || rsvpInfo.dietaryRestrictions) && (
                                            <tr className="bg-blue-50/30">
                                                <td colSpan="3" className="px-6 py-4">
                                                    <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-sm flex flex-col md:flex-row gap-6">
                                                        {rsvpInfo.dietaryRestrictions && (
                                                            <div className="flex-1">
                                                                <p className="text-[10px] font-black uppercase text-orange-600 mb-1 flex items-center gap-1"><FaUtensils/> Restricción Alimentaria</p>
                                                                <p className="text-sm font-bold text-gray-700">{rsvpInfo.dietaryRestrictions}</p>
                                                            </div>
                                                        )}
                                                        {rsvpInfo.message && (
                                                            <div className="flex-2">
                                                                <p className="text-[10px] font-black uppercase text-blue-600 mb-1">Mensaje para los novios</p>
                                                                <p className="text-sm italic text-gray-600 border-l-2 border-blue-200 pl-3 py-1">"{rsvpInfo.message}"</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                    {filteredGuests.length === 0 && (
                        <div className="p-10 text-center text-gray-400 font-bold text-sm">
                            No se encontraron invitados.
                        </div>
                    )}
                </div>
            </div>

            {hasMore && (
                <div className="text-center pt-4">
                    <button onClick={loadMore} disabled={loadingMore} className="px-8 py-3 bg-white border border-gray-200 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-gray-50 transition-all shadow-sm">
                        {loadingMore ? 'Cargando...' : 'Cargar más invitados'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default AdminDatabaseTab;
