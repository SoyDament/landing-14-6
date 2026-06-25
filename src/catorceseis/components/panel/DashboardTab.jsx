import React from 'react';
import { 
    FaBoxOpen, 
    FaWallet, 
    FaCalculator, 
    FaTag, 
    FaShoppingCart, 
    FaGem, 
    FaCog, 
    FaArrowRight,
    FaInbox
} from 'react-icons/fa';

const DashboardTab = ({ setActiveTab }) => {
    const shortcuts = [
        {
            id: 'orders',
            title: 'Pedidos',
            description: 'Gestionar pedidos, entregas y estados de producción.',
            icon: FaBoxOpen,
            color: 'from-amber-500/10 to-amber-600/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
        },
        {
            id: 'leads',
            title: 'Contactos Landing',
            description: 'Ver y responder consultas de clientes desde la web principal.',
            icon: FaInbox,
            color: 'from-sky-500/10 to-sky-600/10 text-sky-700 dark:text-sky-300 border-sky-500/20'
        },
        {
            id: 'finances',
            title: 'Finanzas',
            description: 'Registrar ingresos, egresos y control de ganancias netas.',
            icon: FaWallet,
            color: 'from-emerald-500/10 to-emerald-600/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
        },
        {
            id: 'inventory',
            title: 'Precios e Inventario',
            description: 'Configurar valores de materiales y mano de obra base.',
            icon: FaTag,
            color: 'from-blue-500/10 to-blue-600/10 text-blue-700 dark:text-blue-300 border-blue-500/20'
        },
        {
            id: 'calculator',
            title: 'Presupuestador',
            description: 'Cotizar encuadernaciones y crear pedidos al instante.',
            icon: FaCalculator,
            color: 'from-rose-500/10 to-rose-600/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
        },
        {
            id: 'wishlist',
            title: 'Deseos',
            description: 'Revisar lista de deseos de clientes interesados.',
            icon: FaShoppingCart,
            color: 'from-indigo-500/10 to-indigo-600/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20'
        },
        {
            id: 'bijouterie',
            title: 'Bijou',
            description: 'Inventario y precios de artículos de bijouterie.',
            icon: FaGem,
            color: 'from-purple-500/10 to-purple-600/10 text-purple-700 dark:text-purple-300 border-purple-500/20'
        },
        {
            id: 'settings',
            title: 'Configuración',
            description: 'Gestión operativa, reparto de ganancias y copias de seguridad Blaze.',
            icon: FaCog,
            color: 'from-slate-500/10 to-slate-600/10 text-slate-700 dark:text-slate-300 border-slate-500/20'
        }
    ];

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto pb-10">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-br from-brand-brown-dark to-brand-brown-medium text-white rounded-3xl p-6 md:p-10 shadow-xl mb-8 relative overflow-hidden transition-all duration-300">
                {/* Decorative shapes */}
                <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-white/5 rounded-l-full translate-x-12 blur-lg pointer-events-none"></div>
                <div className="relative z-10 space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-brand-tan/90 bg-white/10 px-3 py-1 rounded-full">
                        Espacio de Trabajo
                    </span>
                    <h2 className="text-3xl md:text-4xl font-serif font-black tracking-tight leading-tight">
                        ¡Hola, Mariana y Damián! 👋
                    </h2>
                    <p className="text-xs md:text-sm font-medium text-brand-tan/80 max-w-xl leading-relaxed">
                        Bienvenidos al centro de control centralizado de <strong>14,6 Libros</strong>. 
                        Desde aquí pueden coordinar su taller artesanal, cotizar encuadernaciones a medida, 
                        controlar saldos de caja y gestionar sus pedidos con facilidad.
                    </p>
                </div>
            </div>

            {/* Hub Title */}
            <div className="mb-6 px-1">
                <h3 className="text-sm font-black uppercase tracking-widest text-brand-brown-medium dark:text-brand-tan/80">
                    Secciones del Sistema
                </h3>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-black">
                    Selecciona una herramienta para comenzar a trabajar
                </p>
            </div>

            {/* Shortcuts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {shortcuts.map(shortcut => {
                    const Icon = shortcut.icon;
                    return (
                        <button
                            key={shortcut.id}
                            onClick={() => setActiveTab(shortcut.id)}
                            className="group text-left bg-white dark:bg-slate-900 border border-brand-tan/10 dark:border-slate-800 rounded-2xl p-5 flex items-start gap-4 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:border-brand-tan/40 hover:shadow-lg active:scale-98"
                        >
                            <div className={`p-3.5 rounded-xl bg-gradient-to-br ${shortcut.color} border flex items-center justify-center shrink-0`}>
                                <Icon size={20} />
                            </div>
                            <div className="flex-1 min-w-0 pr-2">
                                <h4 className="font-black text-brand-brown-dark dark:text-white uppercase tracking-tight text-sm mb-1 group-hover:text-brand-burgundy dark:group-hover:text-brand-tan transition-colors">
                                    {shortcut.title}
                                </h4>
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                                    {shortcut.description}
                                </p>
                            </div>
                            <div className="self-center text-gray-300 group-hover:text-brand-burgundy dark:group-hover:text-brand-tan transition-all transform translate-x-0 group-hover:translate-x-1 shrink-0">
                                <FaArrowRight size={14} />
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Quick Note Footer */}
            <div className="mt-10 text-center px-4">
                <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">
                    14,6 Libros • Hecho a mano, con amor • Panel v2.0
                </span>
            </div>
        </div>
    );
};

export default DashboardTab;
