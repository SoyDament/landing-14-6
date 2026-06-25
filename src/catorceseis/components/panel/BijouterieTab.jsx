import React, { useState } from 'react';
import { useBijouterie } from '../../hooks/useBijouterie';
import { 
    FaGem, 
    FaPlus, 
    FaTrash, 
    FaCheckCircle, 
    FaExclamationTriangle, 
    FaEdit, 
    FaSearch, 
    FaTimes, 
    FaSave, 
    FaBoxes, 
    FaInfoCircle 
} from 'react-icons/fa';
import { toast } from 'sonner';

const CATEGORIES = [
    { id: 'todas', label: 'Todas las piezas', emoji: '💎' },
    { id: 'medallas', label: 'Medallas', emoji: '🏅' },
    { id: 'centros', label: 'Centros de Rosarios', emoji: '📿' },
    { id: 'cruces_dijes', label: 'Cruces y Dijes', emoji: '✝️' },
    { id: 'insumos_otros', label: 'Insumos y Otros', emoji: '⚙️' }
];

const BijouterieTab = () => {
    const { items, loading, addItem, deleteItem, updateItem } = useBijouterie();
    
    // States for filtering & searching
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('todas');
    const [stockFilter, setStockFilter] = useState('todos');
    const [sortBy, setSortBy] = useState('nombre_asc');
    
    // UI states
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    // Form states
    const [newItem, setNewItem] = useState({
        nombre: '',
        categoria: 'medallas',
        costo: '',
        precioMinorista: '',
        stock: '0',
        stockMinimo: '5',
        descripcion: ''
    });

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newItem.nombre || !newItem.costo || !newItem.precioMinorista) {
            toast.error('Completa los campos obligatorios (Nombre, Costo e Insumo)');
            return;
        }

        const success = await addItem({
            nombre: newItem.nombre,
            categoria: newItem.categoria,
            costo: Number(newItem.costo),
            precioMinorista: Number(newItem.precioMinorista),
            stock: Number(newItem.stock || 0),
            stockMinimo: Number(newItem.stockMinimo || 5),
            descripcion: newItem.descripcion.trim(),
        });

        if (success) {
            toast.success('Producto catalogado en la base de datos');
            setNewItem({
                nombre: '',
                categoria: 'medallas',
                costo: '',
                precioMinorista: '',
                stock: '0',
                stockMinimo: '5',
                descripcion: ''
            });
            setShowAddForm(false);
        } else {
            toast.error('Error al registrar artículo');
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!editingItem.nombre || !editingItem.costo || !editingItem.precioMinorista) {
            toast.error('Completa los campos obligatorios');
            return;
        }

        const success = await updateItem(editingItem.id, {
            nombre: editingItem.nombre,
            categoria: editingItem.categoria,
            costo: Number(editingItem.costo),
            precioMinorista: Number(editingItem.precioMinorista),
            stock: Number(editingItem.stock || 0),
            stockMinimo: Number(editingItem.stockMinimo || 5),
            descripcion: editingItem.descripcion?.trim() || '',
        });

        if (success) {
            toast.success('Artículo actualizado correctamente');
            setEditingItem(null);
        } else {
            toast.error('Error al guardar cambios');
        }
    };

    const handleDelete = async (id, nombre) => {
        const confirmDelete = window.confirm(`¿Estás seguro de que deseas eliminar "${nombre}" de la base de datos?`);
        if (!confirmDelete) return;

        const success = await deleteItem(id);
        if (success) {
            toast.success('Artículo eliminado de la base de datos');
        } else {
            toast.error('Error al eliminar artículo');
        }
    };

    // Profit calculation helper
    const getProfitability = (cost, retail) => {
        if (!cost || !retail) return null;
        const profit = retail - cost;
        const margin = (profit / retail) * 100;
        const multiplier = retail / cost;
        
        let status = 'good';
        if (multiplier < 2) status = 'low';
        if (multiplier >= 3) status = 'premium';

        return { profit, margin, multiplier, status };
    };

    // Stats calculations
    const totalUnique = items.length;
    const totalValueCost = items.reduce((acc, item) => acc + (Number(item.costo || 0) * Number(item.stock || 0)), 0);
    const totalValueRetail = items.reduce((acc, item) => acc + (Number(item.precioMinorista || 0) * Number(item.stock || 0)), 0);
    const totalProjectedProfit = totalValueRetail - totalValueCost;
    const roiPercent = totalValueCost > 0 ? (totalProjectedProfit / totalValueCost) * 100 : 0;
    
    const lowStockAlerts = items.filter(item => {
        const stockCount = Number(item.stock || 0);
        const minStock = Number(item.stockMinimo || 5);
        return stockCount <= minStock;
    }).length;

    // Filters and search logic
    const filteredItems = items.filter(item => {
        const matchesSearch = item.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              item.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesCategory = selectedCategory === 'todas' || item.categoria === selectedCategory;
        
        const stockCount = Number(item.stock || 0);
        const minStock = Number(item.stockMinimo || 5);
        let matchesStock = true;
        
        if (stockFilter === 'en_stock') matchesStock = stockCount > 0;
        else if (stockFilter === 'bajo_stock') matchesStock = stockCount > 0 && stockCount <= minStock;
        else if (stockFilter === 'sin_stock') matchesStock = stockCount === 0;

        return matchesSearch && matchesCategory && matchesStock;
    });

    // Sorting logic
    const sortedItems = [...filteredItems].sort((a, b) => {
        if (sortBy === 'nombre_asc') return (a.nombre || '').localeCompare(b.nombre || '');
        if (sortBy === 'nombre_desc') return (b.nombre || '').localeCompare(a.nombre || '');
        if (sortBy === 'precio_desc') return Number(b.precioMinorista || 0) - Number(a.precioMinorista || 0);
        if (sortBy === 'precio_asc') return Number(a.precioMinorista || 0) - Number(b.precioMinorista || 0);
        if (sortBy === 'costo_desc') return Number(b.costo || 0) - Number(a.costo || 0);
        if (sortBy === 'costo_asc') return Number(a.costo || 0) - Number(b.costo || 0);
        if (sortBy === 'margen_desc') {
            const profitA = Number(a.precioMinorista || 0) - Number(a.costo || 0);
            const profitB = Number(b.precioMinorista || 0) - Number(b.costo || 0);
            return profitB - profitA;
        }
        return 0;
    });

    if (loading) return <div className="text-center py-10 opacity-50 text-brand-brown-medium dark:text-brand-tan">Cargando base de datos de Bijou...</div>;

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            
            {/* Header & Global Stats Dashboard */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-brand-brown-dark/40 border border-brand-tan/10 p-5 rounded-3xl backdrop-blur-sm shadow-md">
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="p-2 bg-brand-tan/20 rounded-xl text-brand-tan"><FaGem size={14} /></div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#c9b4a4] opacity-80">Artículos Únicos</span>
                    </div>
                    <p className="text-2xl font-black text-brand-brown-dark dark:text-brand-tan">{totalUnique}</p>
                    <span className="text-[8px] font-bold uppercase opacity-40">Piezas Catalogadas</span>
                </div>

                <div className="bg-brand-brown-dark/40 border border-brand-tan/10 p-5 rounded-3xl backdrop-blur-sm shadow-md">
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="p-2 bg-brand-tan/20 rounded-xl text-brand-tan"><FaBoxes size={14} /></div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#c9b4a4] opacity-80">Valor Costo Stock</span>
                    </div>
                    <p className="text-2xl font-black text-brand-brown-dark dark:text-brand-tan">${totalValueCost.toLocaleString()}</p>
                    <span className="text-[8px] font-bold uppercase opacity-40">Inversión Activa</span>
                </div>

                <div className="bg-brand-brown-dark/40 border border-brand-tan/10 p-5 rounded-3xl backdrop-blur-sm shadow-md">
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="p-2 bg-green-500/20 rounded-xl text-green-400"><FaCheckCircle size={14} /></div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-green-300 opacity-80">Valor Venta Stock</span>
                    </div>
                    <p className="text-2xl font-black text-green-400">${totalValueRetail.toLocaleString()}</p>
                    <span className="text-[8px] font-bold uppercase opacity-40">Venta Proyectada</span>
                </div>

                <div className="bg-brand-brown-dark/40 border border-brand-tan/10 p-5 rounded-3xl backdrop-blur-sm shadow-md">
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className="p-2 bg-brand-burgundy/20 rounded-xl text-brand-tan"><FaSave size={14} /></div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-brand-tan opacity-80">Ganancia Estimada</span>
                    </div>
                    <p className="text-2xl font-black text-[#f7e3d4]">${totalProjectedProfit.toLocaleString()}</p>
                    <span className="text-[8px] font-bold uppercase text-[#c9b4a4]">{roiPercent.toFixed(0)}% ROI Promedio</span>
                </div>

                <div className={`p-5 rounded-3xl border shadow-md transition-colors ${
                    lowStockAlerts > 0 
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' 
                        : 'bg-brand-brown-dark/40 border-brand-tan/10 text-[#c9b4a4]'
                }`}>
                    <div className="flex items-center gap-2.5 mb-2">
                        <div className={`p-2 rounded-xl ${lowStockAlerts > 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-brand-tan/20 text-brand-tan'}`}>
                            <FaExclamationTriangle size={14} />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest opacity-80">Alertas de Stock</span>
                    </div>
                    <p className="text-2xl font-black">{lowStockAlerts}</p>
                    <span className="text-[8px] font-bold uppercase opacity-40">{lowStockAlerts > 0 ? 'Reponer Materiales' : 'Stock Saludable'}</span>
                </div>
            </div>

            {/* Quick Actions & Carga Form */}
            <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-black uppercase tracking-widest text-brand-brown-dark dark:text-brand-tan">Base de Datos de Piezas</h2>
                    <button 
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="flex items-center gap-2 px-5 py-3 bg-brand-burgundy dark:bg-brand-tan text-white dark:text-brand-brown-dark font-black uppercase tracking-widest text-[10px] rounded-xl hover:scale-105 active:scale-95 transition-all shadow-md"
                    >
                        {showAddForm ? <><FaTimes /> Cancelar Carga</> : <><FaPlus /> Agregar Nueva Pieza</>}
                    </button>
                </div>

                {showAddForm && (
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-brand-tan/20 shadow-xl transition-all animate-in slide-in-from-top-4 duration-300">
                        <h3 className="text-xs font-black uppercase tracking-widest text-brand-burgundy dark:text-brand-tan mb-6 flex items-center gap-2">
                            <FaPlus /> Catalogar Nueva Medalla, Centro o Insumo
                        </h3>
                        <form onSubmit={handleAdd} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 block">Nombre del Artículo *</label>
                                    <input 
                                        type="text" 
                                        required
                                        placeholder="ej. Medalla San Benito 22mm" 
                                        value={newItem.nombre}
                                        onChange={e => setNewItem({...newItem, nombre: e.target.value})}
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none p-3.5 rounded-2xl font-bold text-sm text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 block">Categoría *</label>
                                    <select 
                                        value={newItem.categoria}
                                        onChange={e => setNewItem({...newItem, categoria: e.target.value})}
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none p-3.5 rounded-2xl font-bold text-sm text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    >
                                        <option value="medallas">🏅 Medallas</option>
                                        <option value="centros">📿 Centros de Rosarios</option>
                                        <option value="cruces_dijes">✝️ Cruces y Dijes</option>
                                        <option value="insumos_otros">⚙️ Insumos y Otros</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 block">Notas / Medida / Proveedor</label>
                                    <input 
                                        type="text" 
                                        placeholder="ej. Metal Zamak Plateado - Importado" 
                                        value={newItem.descripcion}
                                        onChange={e => setNewItem({...newItem, descripcion: e.target.value})}
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none p-3.5 rounded-2xl font-bold text-sm text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 block">Costo unitario ($) *</label>
                                    <input 
                                        type="number" 
                                        required
                                        min="0"
                                        step="0.01"
                                        placeholder="120" 
                                        value={newItem.costo}
                                        onChange={e => setNewItem({...newItem, costo: e.target.value})}
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none p-3.5 rounded-2xl font-bold text-sm text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 block">Precio de Venta ($) *</label>
                                    <input 
                                        type="number" 
                                        required
                                        min="0"
                                        step="0.01"
                                        placeholder="360" 
                                        value={newItem.precioMinorista}
                                        onChange={e => setNewItem({...newItem, precioMinorista: e.target.value})}
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none p-3.5 rounded-2xl font-bold text-sm text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 block">Stock Inicial (unidades)</label>
                                    <input 
                                        type="number" 
                                        min="0"
                                        placeholder="100" 
                                        value={newItem.stock}
                                        onChange={e => setNewItem({...newItem, stock: e.target.value})}
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none p-3.5 rounded-2xl font-bold text-sm text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 block">Stock Mínimo (Alerta)</label>
                                    <input 
                                        type="number" 
                                        min="0"
                                        placeholder="10" 
                                        value={newItem.stockMinimo}
                                        onChange={e => setNewItem({...newItem, stockMinimo: e.target.value})}
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none p-3.5 rounded-2xl font-bold text-sm text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                className="w-full bg-brand-brown-dark dark:bg-brand-tan text-white dark:text-brand-brown-dark font-black uppercase tracking-widest text-[10px] rounded-2xl py-4 hover:opacity-95 transition-all shadow-lg"
                            >
                                Guardar en la Base de Datos
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {/* Advanced Filters & Search Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-brand-tan/15 shadow-xl space-y-6">
                
                {/* Visual Category Pills */}
                <div className="flex bg-gray-50 dark:bg-slate-800/40 p-1.5 rounded-2xl overflow-x-auto scrollbar-hide gap-1">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`flex items-center gap-2 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                                selectedCategory === cat.id 
                                    ? 'bg-white dark:bg-slate-800 text-brand-brown-dark dark:text-brand-tan shadow-sm border border-brand-tan/20' 
                                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-white'
                            }`}
                        >
                            <span>{cat.emoji}</span>
                            <span>{cat.label}</span>
                        </button>
                    ))}
                </div>

                {/* Form Controls Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative md:col-span-2">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                            <FaSearch size={13} />
                        </span>
                        <input
                            type="text"
                            placeholder="Buscar por nombre, medida, metal..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-slate-800/40 border-none rounded-2xl font-bold text-sm text-gray-800 dark:text-white focus:ring-1 focus:ring-brand-tan transition-all"
                        />
                        {searchTerm && (
                            <button 
                                onClick={() => setSearchTerm('')} 
                                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-red-500"
                            >
                                <FaTimes size={13} />
                            </button>
                        )}
                    </div>

                    <div>
                        <select
                            value={stockFilter}
                            onChange={e => setStockFilter(e.target.value)}
                            className="w-full bg-gray-50 dark:bg-slate-800/40 border-none px-4 py-3 rounded-2xl font-bold text-sm text-gray-800 dark:text-white cursor-pointer focus:ring-1 focus:ring-brand-tan"
                        >
                            <option value="todos">📦 Ver Todos (Stock)</option>
                            <option value="en_stock">✅ Con Stock</option>
                            <option value="bajo_stock">⚠️ Stock Bajo</option>
                            <option value="sin_stock">🚨 Agotados</option>
                        </select>
                    </div>

                    <div>
                        <select
                            value={sortBy}
                            onChange={e => setSortBy(e.target.value)}
                            className="w-full bg-gray-50 dark:bg-slate-800/40 border-none px-4 py-3 rounded-2xl font-bold text-sm text-gray-800 dark:text-white cursor-pointer focus:ring-1 focus:ring-brand-tan"
                        >
                            <option value="nombre_asc">🔤 Nombre: A a Z</option>
                            <option value="nombre_desc">🔤 Nombre: Z a A</option>
                            <option value="precio_desc">💰 Precio Venta: Mayor</option>
                            <option value="precio_asc">💰 Precio Venta: Menor</option>
                            <option value="costo_desc">💸 Costo Insumo: Mayor</option>
                            <option value="costo_asc">💸 Costo Insumo: Menor</option>
                            <option value="margen_desc">📈 Mayor ROI (Ganancia)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Dynamic Items Cards Grid */}
            {sortedItems.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-brand-tan/10 p-8 shadow-inner">
                    <FaInfoCircle size={32} className="mx-auto text-brand-brown-medium dark:text-brand-tan opacity-30 mb-4 animate-bounce" />
                    <h3 className="text-lg font-black text-gray-400 uppercase tracking-widest">No se encontraron artículos</h3>
                    <p className="text-xs text-gray-500 mt-2 max-w-sm mx-auto font-medium">
                        Intenta cambiando las categorías, ajustando el término de búsqueda o cargando tu primer artículo si no hay registros.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sortedItems.map(item => {
                        const stats = getProfitability(item.costo, item.precioMinorista);
                        const isLowStock = Number(item.stock || 0) <= Number(item.stockMinimo || 5) && Number(item.stock || 0) > 0;
                        const isOutStock = Number(item.stock || 0) === 0;

                        // Category label & styling
                        const categoryInfo = CATEGORIES.find(c => c.id === item.categoria) || CATEGORIES[4];

                        return (
                            <div 
                                key={item.id} 
                                className={`bg-white dark:bg-slate-900 rounded-3xl border overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative group ${
                                    isOutStock 
                                        ? 'border-red-500/20 hover:border-red-500/50' 
                                        : isLowStock 
                                            ? 'border-amber-500/20 hover:border-amber-500/50' 
                                            : 'border-brand-tan/10 hover:border-brand-tan/40'
                                }`}
                            >
                                {/* Stock Glow Indicator */}
                                {isOutStock && <div className="absolute top-0 inset-x-0 h-1.5 bg-red-500/70"></div>}
                                {isLowStock && <div className="absolute top-0 inset-x-0 h-1.5 bg-amber-500/70"></div>}
                                
                                <div className="p-6 space-y-4">
                                    {/* Badges & Actions */}
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <span className="text-[8px] font-black uppercase tracking-wider bg-brand-tan/10 text-brand-brown-dark dark:text-brand-tan px-2 py-0.5 rounded-full inline-block w-fit">
                                                {categoryInfo.emoji} {categoryInfo.label}
                                            </span>
                                            <h4 className="font-black text-lg text-brand-brown-dark dark:text-[#f7e3d4] leading-snug">{item.nombre}</h4>
                                            {item.descripcion && (
                                                <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold italic line-clamp-1">{item.descripcion}</p>
                                            )}
                                        </div>

                                        <div className="flex gap-1.5 shrink-0">
                                            <button 
                                                onClick={() => setEditingItem(item)} 
                                                className="bg-gray-50 dark:bg-slate-800/80 hover:bg-brand-tan/20 text-gray-400 hover:text-brand-brown-dark dark:hover:text-brand-tan p-2 rounded-xl transition-all"
                                                title="Editar artículo"
                                            >
                                                <FaEdit size={12} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(item.id, item.nombre)} 
                                                className="bg-gray-50 dark:bg-slate-800/80 hover:bg-red-500/20 text-gray-400 hover:text-red-500 p-2 rounded-xl transition-all"
                                                title="Eliminar artículo"
                                            >
                                                <FaTrash size={12} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Cost vs Retail */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-2xl text-center">
                                            <span className="text-[8px] uppercase font-bold text-gray-400 block mb-0.5">Costo Unitario</span>
                                            <span className="font-black text-lg text-gray-800 dark:text-white">${item.costo}</span>
                                        </div>
                                        <div className="bg-brand-tan/5 dark:bg-brand-tan/10 p-3 rounded-2xl text-center">
                                            <span className="text-[8px] uppercase font-bold text-gray-400 block mb-0.5">Venta Minorista</span>
                                            <span className="font-black text-lg text-brand-burgundy dark:text-brand-tan">${item.precioMinorista}</span>
                                        </div>
                                    </div>

                                    {/* Profitability Panel */}
                                    {stats && (
                                        <div className={`p-4 rounded-2xl flex items-center justify-between border ${
                                            stats.status === 'low' 
                                                ? 'bg-red-500/5 border-red-500/10 text-red-500' 
                                                : stats.status === 'premium' 
                                                    ? 'bg-green-500/5 border-green-500/10 text-green-500' 
                                                    : 'bg-brand-tan/10 border-brand-tan/10 text-brand-brown-dark dark:text-brand-tan'
                                        }`}>
                                            <div className="flex items-center gap-2.5">
                                                {stats.status === 'low' ? <FaExclamationTriangle size={12} /> : <FaCheckCircle size={12} />}
                                                <div>
                                                    <p className="text-[9px] font-black uppercase leading-none mb-0.5">
                                                        {stats.status === 'low' ? 'Margen Aislado' : stats.status === 'premium' ? 'ROI Premium' : 'Margen Ideal'}
                                                    </p>
                                                    <p className="text-xs font-black">Neto: +${stats.profit}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-black leading-none mb-0.5">x{stats.multiplier.toFixed(1)}</p>
                                                <p className="text-[8px] font-bold uppercase">{stats.margin.toFixed(0)}% ROI</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Stock Status Badge */}
                                    <div className="pt-2 border-t border-gray-100 dark:border-slate-800/80 flex items-center justify-between">
                                        <span className="text-[9px] font-bold text-gray-400">Existencias actuales:</span>
                                        <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                                            isOutStock 
                                                ? 'bg-red-500/10 text-red-500' 
                                                : isLowStock 
                                                    ? 'bg-amber-500/10 text-amber-500 animate-pulse' 
                                                    : 'bg-green-500/10 text-green-400'
                                        }`}>
                                            {isOutStock ? 'Agotado 🚨' : isLowStock ? `Stock Bajo: ${item.stock} u.` : `En Stock: ${item.stock} u.`}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Advanced Editing Modal */}
            {editingItem && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-brand-tan/20 scrollbar-hide animate-in zoom-in-95 duration-200">
                        
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-lg font-black uppercase tracking-tight text-brand-brown-dark dark:text-brand-tan">Editar Artículo</h3>
                                <p className="text-[10px] text-gray-400 uppercase font-black">ID del registro: {editingItem.id}</p>
                            </div>
                            <button 
                                onClick={() => setEditingItem(null)} 
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-white bg-gray-50 dark:bg-slate-800 p-2.5 rounded-full transition-all"
                            >
                                <FaTimes size={12} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleUpdate} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] uppercase font-black text-gray-400 block ml-1">Nombre de la pieza *</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={editingItem.nombre} 
                                        onChange={e => setEditingItem({...editingItem, nombre: e.target.value})} 
                                        className="w-full bg-gray-50 dark:bg-slate-800 p-3 rounded-2xl font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan border-none"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase font-black text-gray-400 block ml-1">Categoría *</label>
                                        <select 
                                            value={editingItem.categoria || 'medallas'} 
                                            onChange={e => setEditingItem({...editingItem, categoria: e.target.value})} 
                                            className="w-full bg-gray-50 dark:bg-slate-800 p-3 rounded-2xl font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan border-none"
                                        >
                                            <option value="medallas">🏅 Medallas</option>
                                            <option value="centros">📿 Centros de Rosarios</option>
                                            <option value="cruces_dijes">✝️ Cruces y Dijes</option>
                                            <option value="insumos_otros">⚙️ Insumos y Otros</option>
                                        </select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase font-black text-gray-400 block ml-1">Medida / Materiales / Notas</label>
                                        <input 
                                            type="text" 
                                            value={editingItem.descripcion || ''} 
                                            onChange={e => setEditingItem({...editingItem, descripcion: e.target.value})} 
                                            className="w-full bg-gray-50 dark:bg-slate-800 p-3 rounded-2xl font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan border-none"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase font-black text-gray-400 block ml-1">Costo Unitario ($) *</label>
                                        <input 
                                            type="number" 
                                            required
                                            min="0"
                                            step="0.01"
                                            value={editingItem.costo} 
                                            onChange={e => setEditingItem({...editingItem, costo: e.target.value})} 
                                            className="w-full bg-gray-50 dark:bg-slate-800 p-3 rounded-2xl font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan border-none"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase font-black text-gray-400 block ml-1">Precio Venta Minorista ($) *</label>
                                        <input 
                                            type="number" 
                                            required
                                            min="0"
                                            step="0.01"
                                            value={editingItem.precioMinorista} 
                                            onChange={e => setEditingItem({...editingItem, precioMinorista: e.target.value})} 
                                            className="w-full bg-gray-50 dark:bg-slate-800 p-3 rounded-2xl font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan border-none"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase font-black text-gray-400 block ml-1">Stock Actual (unidades)</label>
                                        <input 
                                            type="number" 
                                            min="0"
                                            value={editingItem.stock || 0} 
                                            onChange={e => setEditingItem({...editingItem, stock: e.target.value})} 
                                            className="w-full bg-gray-50 dark:bg-slate-800 p-3 rounded-2xl font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan border-none"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase font-black text-gray-400 block ml-1">Stock Mínimo (Alerta)</label>
                                        <input 
                                            type="number" 
                                            min="0"
                                            value={editingItem.stockMinimo || 5} 
                                            onChange={e => setEditingItem({...editingItem, stockMinimo: e.target.value})} 
                                            className="w-full bg-gray-50 dark:bg-slate-800 p-3 rounded-2xl font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan border-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button 
                                    type="button"
                                    onClick={() => setEditingItem(null)}
                                    className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-600 dark:text-white py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all"
                                >
                                    Cerrar sin guardar
                                </button>
                                <button 
                                    type="submit" 
                                    className="flex-1 bg-brand-burgundy dark:bg-brand-tan text-white dark:text-brand-brown-dark py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                                >
                                    <FaSave /> Guardar Cambios
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BijouterieTab;
