import React, { useState, useEffect } from 'react';
import { db } from '../../../firebase';
import { 
    collection, 
    query, 
    orderBy, 
    onSnapshot, 
    doc, 
    updateDoc, 
    deleteDoc 
} from 'firebase/firestore';
import { 
    FaWhatsapp, 
    FaTrash, 
    FaCheck, 
    FaHourglassHalf, 
    FaSearch, 
    FaInbox 
} from 'react-icons/fa';
import { toast } from 'sonner';

const LeadsTab = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('Todos');
    const [filterInteres, setFilterInteres] = useState('Todos');

    useEffect(() => {
        const q = query(collection(db, 'landing_leads'), orderBy('timestamp', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setLeads(data);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching leads:", error);
            toast.error("Error al cargar los contactos.");
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const handleUpdateStatus = async (id, newStatus) => {
        try {
            const leadRef = doc(db, 'landing_leads', id);
            await updateDoc(leadRef, { status: newStatus });
            toast.success(`Contacto marcado como ${newStatus}`);
        } catch (error) {
            console.error("Error updating lead status:", error);
            toast.error("No se pudo actualizar el estado.");
        }
    };

    const handleDeleteLead = async (id) => {
        if (window.confirm("¿Estás seguro de eliminar este contacto permanentemente?")) {
            try {
                await deleteDoc(doc(db, 'landing_leads', id));
                toast.success("Contacto eliminado correctamente.");
            } catch (error) {
                console.error("Error deleting lead:", error);
                toast.error("No se pudo eliminar el contacto.");
            }
        }
    };

    const formatWhatsAppLink = (phone) => {
        // Remove spaces, dashes, parentheses
        const cleanPhone = phone.replace(/[^\d+]/g, '');
        // If it doesn't start with country code, assume Argentina (54)
        let formattedPhone = cleanPhone;
        if (!formattedPhone.startsWith('+') && !formattedPhone.startsWith('54')) {
            // Remove leading 0 or 15 if present, typical in AR formats
            let local = formattedPhone;
            if (local.startsWith('0')) local = local.slice(1);
            if (local.startsWith('15')) local = local.slice(2);
            formattedPhone = `549${local}`;
        } else if (formattedPhone.startsWith('+')) {
            formattedPhone = formattedPhone.slice(1);
        }
        return `https://wa.me/${formattedPhone}?text=Hola!%20Gracias%20por%20escribirnos%20a%2014,6%20Papelería.%20Contanos...`;
    };

    const filteredLeads = leads.filter(lead => {
        const matchesSearch = 
            lead.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lead.contacto?.includes(searchTerm) ||
            lead.mensaje?.toLowerCase().includes(searchTerm.toLowerCase());
            
        const matchesStatus = filterStatus === 'Todos' || lead.status === filterStatus;
        const matchesInteres = filterInteres === 'Todos' || lead.interes === filterInteres;

        return matchesSearch && matchesStatus && matchesInteres;
    });

    const stats = {
        total: leads.length,
        pending: leads.filter(l => l.status === 'Pendiente').length,
        contacted: leads.filter(l => l.status === 'Contactado').length
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-brand-burgundy border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-serif font-black text-brand-brown-dark dark:text-white uppercase tracking-tight">
                    Contactos de la Landing
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    Gestioná las solicitudes de cotización e ideas enviadas desde la web principal
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 border border-brand-tan/10 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
                    <p className="text-[10px] uppercase font-black tracking-widest text-gray-400">Total Solicitudes</p>
                    <p className="text-2xl font-black text-brand-brown-dark dark:text-white mt-1">{stats.total}</p>
                </div>
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-500/15 p-5 rounded-2xl shadow-sm">
                    <p className="text-[10px] uppercase font-black tracking-widest text-amber-600 dark:text-amber-400">Pendientes</p>
                    <p className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1">{stats.pending}</p>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-500/15 p-5 rounded-2xl shadow-sm">
                    <p className="text-[10px] uppercase font-black tracking-widest text-emerald-600 dark:text-emerald-400">Contactados</p>
                    <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-1">{stats.contacted}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-slate-900 border border-brand-tan/10 dark:border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
                <div className="relative w-full md:w-80">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none">
                        <FaSearch size={14} />
                    </span>
                    <input
                        type="text"
                        placeholder="Buscar por nombre, tel o mensaje..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-[#FDFCF0]/40 dark:bg-slate-800 border border-brand-tan/20 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-brand-brown-dark dark:text-white focus:outline-none focus:border-brand-burgundy transition-all"
                    />
                </div>

                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="bg-[#FDFCF0]/40 dark:bg-slate-800 border border-brand-tan/20 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-brand-brown-dark dark:text-white focus:outline-none focus:border-brand-burgundy"
                    >
                        <option value="Todos">Todos los Estados</option>
                        <option value="Pendiente">Pendientes</option>
                        <option value="Contactado">Contactados</option>
                        <option value="Descartado">Descartados</option>
                    </select>

                    <select
                        value={filterInteres}
                        onChange={(e) => setFilterInteres(e.target.value)}
                        className="bg-[#FDFCF0]/40 dark:bg-slate-800 border border-brand-tan/20 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-brand-brown-dark dark:text-white focus:outline-none focus:border-brand-burgundy"
                    >
                        <option value="Todos">Todos los Productos</option>
                        <option value="Agendas Católicas 2026">Agendas Católicas 2026</option>
                        <option value="Cuadernos Devocionales">Cuadernos Devocionales</option>
                        <option value="Stickers Religiosos">Stickers Religiosos</option>
                        <option value="Encuadernación / Diseño a medida">Encuadernación / Diseño a medida</option>
                        <option value="Otro">Otro proyecto</option>
                    </select>
                </div>
            </div>

            {/* List */}
            <div className="space-y-4">
                {filteredLeads.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 border border-brand-tan/10 dark:border-slate-800 rounded-2xl p-12 text-center text-gray-400 dark:text-gray-500">
                        <FaInbox size={40} className="mx-auto mb-4 opacity-50" />
                        <p className="text-xs uppercase font-black">No se encontraron contactos</p>
                    </div>
                ) : (
                    filteredLeads.map((lead) => (
                        <div 
                            key={lead.id}
                            className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 md:p-6 shadow-sm transition-all flex flex-col md:flex-row justify-between gap-4 ${
                                lead.status === 'Pendiente' 
                                ? 'border-amber-500/30 bg-gradient-to-r from-amber-500/[0.02] to-transparent' 
                                : 'border-brand-tan/10 dark:border-slate-800'
                            }`}
                        >
                            <div className="space-y-3 flex-1">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h3 className="font-serif font-black text-lg text-brand-brown-dark dark:text-white">
                                        {lead.nombre}
                                    </h3>
                                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-brand-burgundy/5 dark:bg-brand-tan/10 text-brand-burgundy dark:text-brand-tan border border-brand-burgundy/10 dark:border-brand-tan/20">
                                        {lead.interes}
                                    </span>
                                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
                                        lead.status === 'Pendiente' 
                                        ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400' 
                                        : lead.status === 'Contactado'
                                        ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400'
                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                                    }`}>
                                        {lead.status === 'Pendiente' ? <FaHourglassHalf size={8} /> : <FaCheck size={8} />}
                                        {lead.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-brand-brown-medium dark:text-brand-tan">Tel/WA:</span>
                                        <span>{lead.contacto}</span>
                                    </div>
                                    {lead.email && (
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-brand-brown-medium dark:text-brand-tan">Email:</span>
                                            <span>{lead.email}</span>
                                        </div>
                                    )}
                                </div>

                                {lead.mensaje && (
                                    <div className="bg-[#FDFCF0]/50 dark:bg-slate-800/50 p-4 rounded-xl border border-brand-tan/10 dark:border-slate-800 text-xs leading-relaxed text-brand-brown-dark/80 dark:text-gray-300 italic font-light">
                                        "{lead.mensaje}"
                                    </div>
                                )}

                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">
                                    Enviado: {lead.timestamp?.toDate ? lead.timestamp.toDate().toLocaleString('es-AR') : 'Recién'}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex md:flex-col justify-end gap-2 shrink-0 self-center md:self-stretch">
                                <a
                                    href={formatWhatsAppLink(lead.contacto)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all"
                                >
                                    <FaWhatsapp size={14} /> WhatsApp
                                </a>

                                <div className="flex gap-2">
                                    {lead.status !== 'Contactado' && (
                                        <button
                                            onClick={() => handleUpdateStatus(lead.id, 'Contactado')}
                                            className="flex-1 flex items-center justify-center bg-gray-100 hover:bg-emerald-100 hover:text-emerald-800 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl p-2.5 text-gray-600 dark:text-gray-400 transition-all"
                                            title="Marcar como Contactado"
                                        >
                                            <FaCheck size={12} />
                                        </button>
                                    )}
                                    {lead.status !== 'Pendiente' && (
                                        <button
                                            onClick={() => handleUpdateStatus(lead.id, 'Pendiente')}
                                            className="flex-1 flex items-center justify-center bg-gray-100 hover:bg-amber-100 hover:text-amber-800 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl p-2.5 text-gray-600 dark:text-gray-400 transition-all"
                                            title="Marcar como Pendiente"
                                        >
                                            <FaHourglassHalf size={12} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDeleteLead(lead.id)}
                                        className="flex-1 flex items-center justify-center bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 rounded-xl p-2.5 transition-all"
                                        title="Eliminar Lead"
                                    >
                                        <FaTrash size={12} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default LeadsTab;
