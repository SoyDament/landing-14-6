import React, { useState, useEffect } from 'react';
import { useInventory } from '../../hooks/useInventory';
import { FaPlus, FaTag, FaEdit, FaTrash, FaSearch, FaChartLine, FaTimes, FaLayerGroup, FaBox, FaMoneyBillWave, FaCalculator, FaCheckCircle } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = {
    'Insumos': ['Resmas', 'Tintas', 'Discos', 'Anillos', 'Tapas', 'Pegamentos', 'Otros'],
    'Papeles': ['Fotográfico', 'Autoadhesivo', 'Obra', 'Chambril', 'Kraft', 'Otros'],
    'Bijouterie': ['Rosarios', 'Pulseras', 'Llaveros', 'Collares', 'Pines', 'Medallas', 'Dijes', 'Hilos', 'Otros'],
    'Servicios': ['Impresión', 'Encuadernación', 'Diseño', 'Corte', 'Otros']
};

const InventoryTab = () => {
    const { items, loading, addItem, updateItem, deleteItem, hasMore, loadingMore, loadMore } = useInventory();
    const [viewMode, setViewMode] = useState('inventory'); // 'inventory' (Insumos/Papeles) or 'services' (Servicios/Bijou)
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCat, setFilterCat] = useState('All');
    const [showModal, setShowModal] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // Advanced Calculator States
    const [isAdvanced, setIsAdvanced] = useState(false);
    const [tempCostoPack, setTempCostoPack] = useState('');
    const [tempHojasPack, setTempHojasPack] = useState('1'); // New: to divide pack cost
    const [tempTinta, setTempTinta] = useState('25');
    const [tempMaquina, setTempMaquina] = useState('40');
    const [tempManoObra, setTempManoObra] = useState('225');
    const [unidadesPorHoja, setUnidadesPorHoja] = useState('1');
    const [multiplicador, setMultiplicador] = useState('2');
    const [useManualVenta, setUseManualVenta] = useState(true);
    const [tempVenta, setTempVenta] = useState('');
    const [selectedCat, setSelectedCat] = useState('Insumos');

    useEffect(() => {
        if (currentItem) {
            setTempCostoPack(currentItem.costoOriginalPack?.toString() || currentItem.costoTotal?.toString() || '');
            setTempHojasPack(currentItem.hojasPorPack?.toString() || '1');
            setTempVenta(currentItem.venta?.toString() || '');
            setSelectedCat(currentItem.categoria || 'Insumos');
            setIsAdvanced(!!currentItem.isAdvanced);
            if (currentItem.isAdvanced) {
                setTempTinta(currentItem.costoTinta?.toString() || '25');
                setTempMaquina(currentItem.costoMaquina?.toString() || '40');
                setTempManoObra(currentItem.costoManoObra?.toString() || '225');
                setUnidadesPorHoja(currentItem.unidadesPorHoja?.toString() || '1');
                setMultiplicador(currentItem.multiplicador?.toString() || '2');
                setUseManualVenta(false);
            } else {
                setUseManualVenta(true);
            }
        } else {
            setTempCostoPack('');
            setTempHojasPack('1');
            setTempVenta('');
            setSelectedCat('Insumos');
            setIsAdvanced(false);
            setUseManualVenta(true);
            setTempTinta('25');
            setTempMaquina('40');
            setTempManoObra('225');
            setUnidadesPorHoja('1');
            setMultiplicador('2');
        }
    }, [currentItem, showModal]);

    // Calculation Logic
    const nCostoPack = parseFloat(tempCostoPack) || 0;
    const nHojasPack = parseFloat(tempHojasPack) || 1;
    const papelPorHoja = nHojasPack > 0 ? nCostoPack / nHojasPack : 0;
    
    const nTinta = parseFloat(tempTinta) || 0;
    const nMaquina = parseFloat(tempMaquina) || 0;
    const nMano = parseFloat(tempManoObra) || 0;
    const nUnidades = parseFloat(unidadesPorHoja) || 1;
    const nMult = parseFloat(multiplicador) || 2;

    const crh = papelPorHoja + nTinta + nMaquina + nMano;
    const unitCostAdvanced = nUnidades > 0 ? crh / nUnidades : 0;
    const suggestedVenta = unitCostAdvanced * nMult;

    const finalUnitCost = isAdvanced ? unitCostAdvanced : papelPorHoja;
    const finalVenta = useManualVenta ? (parseFloat(tempVenta) || 0) : suggestedVenta;

    const filteredItems = items.filter(item => {
        const matchesSearch = item.nombre.toLowerCase().includes(searchTerm.toLowerCase());
        const isInventoryView = viewMode === 'inventory';
        const isCorrectSide = isInventoryView 
            ? ['Insumos', 'Papeles'].includes(item.categoria)
            : ['Servicios', 'Bijouterie'].includes(item.categoria);
            
        const matchesCat = filterCat === 'All' || item.categoria === filterCat;
        return matchesSearch && isCorrectSide && matchesCat;
    });

    const handleSave = async (e) => {
        e.preventDefault();
        if (isSaving) return;
        setIsSaving(true);
        
        try {
            const formData = new FormData(e.target);
            const costoPack = parseFloat(tempCostoPack) || 0;
            const hojasPack = parseFloat(tempHojasPack) || 1;
            const ventaPublico = parseFloat(tempVenta) || 0;

            if (costoPack < 0 || hojasPack <= 0 || (useManualVenta && ventaPublico < 0)) {
                alert('Los valores deben ser positivos.');
                setIsSaving(false);
                return;
            }

            const data = {
                nombre: formData.get('nombre').trim(),
                categoria: formData.get('categoria'),
                subcategoria: formData.get('subcategoria') || '',
                // Base Cost
                costoOriginalPack: nCostoPack,
                hojasPorPack: nHojasPack,
                // Advanced Cost Pillars
                isAdvanced,
                costoTinta: isAdvanced ? nTinta : 0,
                costoMaquina: isAdvanced ? nMaquina : 0,
                costoManoObra: isAdvanced ? nMano : 0,
                unidadesPorHoja: isAdvanced ? nUnidades : 1,
                multiplicador: isAdvanced ? nMult : 1,
                // Final Results
                costo: finalUnitCost,
                venta: finalVenta,
                costoTotal: nCostoPack, // Keep for backward compatibility
                cantidad: nHojasPack,   // Keep for backward compatibility
            };

            let result;
            if (currentItem) {
                result = await updateItem(currentItem.id, data);
            } else {
                result = await addItem(data);
            }

            if (result.success) {
                setShowModal(false);
                setCurrentItem(null);
            } else {
                alert('Error al guardar. Verificá tu conexión a internet.');
            }
        } catch (error) {
            console.error("Save Error:", error);
            alert('Error crítico al guardar.');
        } finally {
            setIsSaving(false);
        }
    };

    const confirmDelete = async (id) => {
        if (window.confirm('¿Eliminar este precio permanentemente?')) {
            await deleteItem(id);
        }
    };

    if (loading) return <div className="p-8 text-center animate-pulse font-bold text-brand-brown-medium uppercase tracking-widest text-sm">Cargando Precios...</div>;

    return (
        <div className="space-y-6 pb-24 px-1">
            {/* Stats Header */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 bg-gradient-to-br from-brand-brown-dark to-brand-burgundy p-6 rounded-3xl shadow-xl text-white relative overflow-hidden">
                    <div className="relative z-10">
                        <h2 className="text-3xl font-serif font-bold italic">Precios 14,6</h2>
                        <div className="flex gap-8 mt-4">
                            <div>
                                <p className="text-[10px] uppercase font-bold text-white/40">Ítems</p>
                                <p className="text-2xl font-black">{items.length}</p>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-white/40">Estado</p>
                                <p className="text-2xl font-black">Online</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-brand-tan/20 flex flex-col justify-center items-center text-center">
                    <div className="size-10 rounded-2xl bg-brand-tan/20 flex items-center justify-center text-brand-brown-dark mb-2">
                        <FaMoneyBillWave size={20} />
                    </div>
                    <p className="text-[9px] uppercase font-bold text-gray-400 tracking-widest leading-tight">Gestión</p>
                    <p className="text-lg font-black text-gray-800 dark:text-white">Pesos (ARS)</p>
                </div>

                <button 
                    onClick={() => { setCurrentItem(null); setShowModal(true); }}
                    className="bg-brand-tan dark:bg-gray-700 text-brand-brown-dark dark:text-white p-4 rounded-3xl shadow-lg flex flex-col items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all group border border-brand-tan/30"
                >
                    <FaPlus className="text-xl group-hover:rotate-90 transition-transform" />
                    <span className="font-outfit font-bold uppercase tracking-widest text-[10px]">Añadir Nuevo</span>
                </button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex bg-white dark:bg-gray-800 p-2 rounded-[2rem] shadow-sm border border-brand-tan/10 max-w-md mx-auto">
                <button 
                    onClick={() => { setViewMode('inventory'); setFilterCat('All'); }}
                    className={`flex-1 py-3 px-6 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'inventory' ? 'bg-brand-brown-dark text-white dark:bg-brand-tan shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    Stock e Insumos
                </button>
                <button 
                    onClick={() => { setViewMode('services'); setFilterCat('All'); }}
                    className={`flex-1 py-3 px-6 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'services' ? 'bg-brand-brown-dark text-white dark:bg-brand-tan shadow-lg' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    Servicios y Bijou
                </button>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-gray-800 p-3 rounded-3xl shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-3">
                <div className="w-full lg:w-1/3 relative">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-2xl outline-none focus:ring-2 focus:ring-brand-tan/30 transition-all font-medium text-sm"
                    />
                </div>
                <div className="flex-1 flex gap-2 overflow-x-auto w-full pb-1 scrollbar-hide">
                    <button 
                        onClick={() => setFilterCat('All')}
                        className={`px-5 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${filterCat === 'All' ? 'bg-brand-brown-dark text-white dark:bg-brand-tan shadow-md' : 'bg-gray-50 dark:bg-gray-700 text-gray-400'}`}
                    >
                        Todos
                    </button>
                    {Object.keys(CATEGORIES).filter(cat => {
                        return viewMode === 'inventory' 
                            ? ['Insumos', 'Papeles'].includes(cat)
                            : ['Servicios', 'Bijouterie'].includes(cat);
                    }).map(cat => (
                        <button 
                            key={cat}
                            onClick={() => setFilterCat(cat)}
                            className={`px-5 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${filterCat === cat ? 'bg-brand-brown-dark text-white dark:bg-brand-tan shadow-md' : 'bg-gray-50 dark:bg-gray-700 text-gray-400'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <AnimatePresence>
                    {filteredItems.map(item => (
                        <motion.div 
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white dark:bg-gray-800 rounded-[2rem] p-5 shadow-sm border border-gray-100 flex flex-col relative overflow-hidden"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="space-y-1 pr-10">
                                    <span className="text-[8px] uppercase font-black tracking-widest text-brand-tan bg-brand-tan/10 px-2.5 py-1 rounded-full">
                                        {item.categoria} {item.subcategoria ? `· ${item.subcategoria}` : ''}
                                    </span>
                                    <h3 className="font-serif text-lg text-gray-800 dark:text-white font-bold leading-tight line-clamp-1">{item.nombre}</h3>
                                </div>
                                <div className="flex gap-2 absolute top-5 right-5">
                                    <button onClick={() => { setCurrentItem(item); setShowModal(true); }} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors"><FaEdit size={14}/></button>
                                    <button onClick={() => confirmDelete(item.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"><FaTrash size={14}/></button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 bg-gray-50/50 dark:bg-gray-900/30 p-4 rounded-2xl mt-auto">
                                <div>
                                    <p className="text-[8px] uppercase font-black text-gray-400 tracking-[0.1em] mb-1">Costo Unit.</p>
                                    <p className="text-xl font-black font-outfit text-gray-800 dark:text-gray-100">${(item.costo || 0).toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[8px] uppercase font-black text-gray-400 tracking-[0.1em] mb-1">P. Venta</p>
                                    <div className="flex flex-col items-end">
                                        <p className="text-xl font-black font-outfit text-brand-burgundy dark:text-brand-tan">${(item.venta || 0).toLocaleString()}</p>
                                        {item.venta > 0 && item.costo > 0 && (
                                            <span className="text-[8px] font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded-md mt-1">
                                                +{Math.round(((item.venta - item.costo) / item.venta) * 100)}% margen
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {hasMore && (
                <div className="flex justify-center pt-4 pb-12">
                    <button 
                        onClick={loadMore}
                        disabled={loadingMore}
                        className="px-8 py-3 bg-white dark:bg-gray-800 border-2 border-brand-tan/30 text-brand-brown-dark dark:text-brand-tan rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-brand-tan/5 transition-all shadow-sm shadow-brand-tan/10 disabled:opacity-50"
                    >
                        {loadingMore ? 'Cargando más...' : 'Cargar más precios'}
                    </button>
                </div>
            )}

            {/* Improved Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => !isSaving && setShowModal(false)} />
                        
                        <motion.div 
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto relative z-10 border border-white/10 scrollbar-hide"
                        >
                            <button type="button" onClick={() => setShowModal(false)} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-red-500 transition-colors z-50">
                                <FaTimes size={20} />
                            </button>

                            <form onSubmit={handleSave} className="p-8 space-y-6">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="size-12 rounded-2xl bg-brand-tan/20 flex items-center justify-center text-brand-brown-dark">
                                        <FaLayerGroup size={20} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-serif text-brand-brown-dark dark:text-white font-bold leading-none">
                                            {currentItem ? 'Editar Ítem' : 'Nuevo Ítem'}
                                        </h2>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2">Gestión de Precios</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase font-black text-gray-400 tracking-widest ml-1">Nombre</label>
                                        <input type="text" name="nombre" defaultValue={currentItem?.nombre} required className="w-full bg-gray-50 dark:bg-gray-900 border-none rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-brand-tan/50 font-bold dark:text-white" placeholder="Ej: Resma A4" />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-black text-gray-400 tracking-widest ml-1">Categoría</label>
                                            <select name="categoria" value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-900 border-none rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-brand-tan/50 font-bold dark:text-white appearance-none">
                                                {Object.keys(CATEGORIES).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-black text-gray-400 tracking-widest ml-1">Subcategoría</label>
                                            <input type="text" list="sub-names" name="subcategoria" defaultValue={currentItem?.subcategoria} className="w-full bg-gray-50 dark:bg-gray-900 border-none rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-brand-tan/50 dark:text-white" />
                                            <datalist id="sub-names">
                                                {CATEGORIES[selectedCat]?.map(s => <option key={s} value={s} />)}
                                            </datalist>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-brand-burgundy/5 dark:bg-gray-900 border border-brand-burgundy/10 p-6 rounded-[2rem] space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-[10px] uppercase font-black text-brand-burgundy dark:text-brand-tan tracking-widest flex items-center gap-2">
                                            <FaCalculator /> Calculadora de Costos
                                        </h4>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" checked={isAdvanced} onChange={(e) => setIsAdvanced(e.target.checked)} className="sr-only peer" />
                                            <div className="w-9 h-5 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-checked:bg-brand-burgundy dark:peer-checked:bg-brand-tan relative transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4"></div>
                                            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Modo 14,6</span>
                                        </label>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[8px] uppercase font-bold text-gray-500 tracking-widest text-center block">Costo Pack ($)</label>
                                            <input type="number" min="0" step="any" value={tempCostoPack} onChange={(e) => setTempCostoPack(e.target.value)} className="w-full bg-white dark:bg-gray-800 border-none rounded-xl px-4 py-3 text-center font-black text-lg text-brand-brown-dark dark:text-white" placeholder="---" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[8px] uppercase font-bold text-gray-500 tracking-widest text-center block">Hojas x Pack</label>
                                            <input type="number" min="1" step="any" value={tempHojasPack} onChange={(e) => setTempHojasPack(e.target.value)} className="w-full bg-white dark:bg-gray-800 border-none rounded-xl px-4 py-3 text-center font-black text-lg text-brand-brown-dark dark:text-white" />
                                        </div>
                                    </div>

                                    {isAdvanced && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 pt-2 border-t border-brand-burgundy/10">
                                            <div className="grid grid-cols-3 gap-2">
                                                <div className="space-y-1">
                                                    <label className="text-[7px] uppercase font-black text-gray-400 tracking-widest text-center block">Tinta</label>
                                                    <input type="number" value={tempTinta} onChange={(e) => setTempTinta(e.target.value)} className="w-full bg-white dark:bg-gray-800 border-none rounded-lg p-2 text-center font-bold text-xs" />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[7px] uppercase font-black text-gray-400 tracking-widest text-center block">Máquina</label>
                                                    <input type="number" value={tempMaquina} onChange={(e) => setTempMaquina(e.target.value)} className="w-full bg-white dark:bg-gray-800 border-none rounded-lg p-2 text-center font-bold text-xs" />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[7px] uppercase font-black text-gray-400 tracking-widest text-center block">M. Obra</label>
                                                    <input type="number" value={tempManoObra} onChange={(e) => setTempManoObra(e.target.value)} className="w-full bg-white dark:bg-gray-800 border-none rounded-lg p-2 text-center font-bold text-xs" />
                                                </div>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <label className="text-[8px] uppercase font-bold text-gray-500 tracking-widest block">Unids. x Hoja</label>
                                                    <input type="number" value={unidadesPorHoja} onChange={(e) => setUnidadesPorHoja(e.target.value)} className="w-full bg-white dark:bg-gray-800 border-none rounded-xl px-4 py-2 font-bold text-sm" />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[8px] uppercase font-bold text-gray-500 tracking-widest block">Multiplicador</label>
                                                    <select value={multiplicador} onChange={(e) => setMultiplicador(e.target.value)} className="w-full bg-white dark:bg-gray-800 border-none rounded-xl px-4 py-2 font-bold text-sm appearance-none">
                                                        <option value="2">Simple (x2)</option>
                                                        <option value="2.5">Manual (x2.5)</option>
                                                        <option value="3">Trabajado (x3)</option>
                                                        <option value="5">Pequeño (x5)</option>
                                                        <option value="6">Mini (x6)</option>
                                                    </select>
                                                </div>
                                            </div>
                                            
                                            {/* Helper Description for Multiplier */}
                                            <p className="text-[9px] text-brand-brown-medium dark:text-gray-400 italic px-2">
                                                {multiplicador === '2' && "✓ Volumen, impresiones rápidas, poco proceso manual."}
                                                {multiplicador === '2.5' && "✓ Trabajos con un toque de armado o cuidado especial."}
                                                {multiplicador === '3' && "✓ Encuadernación, cajas, productos de valor artesanal."}
                                                {multiplicador === '5' && "✓ Corte minucioso (Stickers, Polaroid), alto valor de diseño."}
                                                {multiplicador === '6' && "✓ Productos muy pequeños o personalizados al extremo."}
                                            </p>
                                        </motion.div>
                                    )}

                                    <div className="flex justify-between items-center px-2 pt-2 border-t border-brand-burgundy/10">
                                        <div className="text-left">
                                            <span className="text-[8px] font-black uppercase text-gray-400 block tracking-widest">Costo Unitario Real</span>
                                            <span className="text-xl font-black text-brand-burgundy dark:text-brand-tan">${finalUnitCost.toFixed(2)}</span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[8px] font-black uppercase text-brand-burgundy dark:text-brand-tan block tracking-widest">
                                                {useManualVenta ? 'Margen Ganancia' : 'Venta Sugerida'}
                                            </p>
                                            {useManualVenta ? (
                                                <span className={`text-xl font-black ${((finalVenta - finalUnitCost) / finalVenta * 100) > 50 ? 'text-green-600' : 'text-orange-500'}`}>
                                                    {finalVenta > 0 ? Math.round(((finalVenta - finalUnitCost) / finalVenta) * 100) : 0}%
                                                </span>
                                            ) : (
                                                <span className="text-xl font-black text-green-600 dark:text-green-400">${suggestedVenta.toFixed(0)}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2 pt-2">
                                    <div className="flex justify-between items-center px-1">
                                        <label className="text-[10px] uppercase font-black text-brand-burgundy dark:text-brand-tan tracking-widest">Precio de Venta ($)</label>
                                        <button type="button" onClick={() => setUseManualVenta(!useManualVenta)} className="text-[8px] font-bold uppercase tracking-widest text-gray-400 hover:text-brand-burgundy transition-colors">
                                            {useManualVenta ? 'Usar Sugerido' : 'Editar Manual'}
                                        </button>
                                    </div>
                                    <input 
                                        type="number" 
                                        name="venta" 
                                        min="0"
                                        step="any"
                                        disabled={!useManualVenta}
                                        value={useManualVenta ? tempVenta : Math.round(suggestedVenta)}
                                        onChange={(e) => setTempVenta(e.target.value)}
                                        required 
                                        className={`w-full bg-brand-burgundy/5 dark:bg-brand-tan/10 border-2 border-brand-burgundy/20 dark:border-brand-tan/20 rounded-2xl px-6 py-4 text-3xl font-black text-brand-burgundy dark:text-brand-tan text-center outline-none transition-opacity ${!useManualVenta ? 'opacity-70' : 'focus:ring-4 focus:ring-brand-burgundy/10'}`}
                                        placeholder="---"
                                    />
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button type="button" onClick={() => setShowModal(false)} className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Cancelar</button>
                                    <button 
                                        type="submit" 
                                        disabled={isSaving} 
                                        className="flex-1 py-4 bg-brand-brown-dark dark:bg-brand-tan text-white dark:text-brand-brown-dark rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl flex items-center justify-center gap-3 disabled:opacity-50"
                                    >
                                        {isSaving ? (
                                            <div className="size-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <><FaCheckCircle /> {currentItem ? 'Guardar' : 'Confirmar'}</>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default InventoryTab;
