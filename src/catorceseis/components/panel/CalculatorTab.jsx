import React, { useState, useEffect } from 'react';
import { FaCalculator, FaCopy, FaCog, FaTimes, FaShoppingCart, FaClock, FaSave, FaCut } from 'react-icons/fa';
import { useInventory } from '../../hooks/useInventory';
import { useOrders } from '../../hooks/useOrders';
import { useSettings } from '../../hooks/useSettings';
import { toast } from 'sonner';

const PAPER_TYPES = [
    { id: 'comun_bn_simple', label: 'Común B&N Simple Faz', rateKey: 'rateComunBNSimple', defaultRate: 250 },
    { id: 'comun_bn_doble', label: 'Común B&N Doble Faz', rateKey: 'rateComunBNDoble', defaultRate: 350 },
    { id: 'comun_color_simple', label: 'Común Color Simple Faz', rateKey: 'rateComunColorSimple', defaultRate: 350 },
    { id: 'comun_color_doble', label: 'Común Color Doble Faz', rateKey: 'rateComunColorDoble', defaultRate: 450 },
    { id: 'matelina', label: 'Matelina', rateKey: 'rateMatelina', defaultRate: 350 },
    { id: 'fotografico', label: 'Fotográfico', rateKey: 'rateFotografico', defaultRate: 500 },
    { id: 'kraft', label: 'Kraft / Ecológico', rateKey: 'rateKraft', defaultRate: 200 }
];

const CalculatorTab = () => {
    const { settings, updateSettings, loading: settingsLoading } = useSettings();
    // Modos: simple, artesanal, chico
    const [productType, setProductType] = useState('artesanal'); 
    const [sheets, setSheets] = useState('');
    const [jobMinutes, setJobMinutes] = useState('15'); 
    const [unitsPerSheet, setUnitsPerSheet] = useState('1'); // Nuevo: prorrateo
    const [paperType, setPaperType] = useState('comun_bn_simple');
    const [showConfig, setShowConfig] = useState(false);

    // Temp state for editing config
    const [tempSettings, setTempSettings] = useState(null);

    const { addOrder } = useOrders();
    const [isCreatingOrder, setIsCreatingOrder] = useState(false);

    // Advanced CRM Props
    const [localMargin, setLocalMargin] = useState(3); // Default inicial x3

    useEffect(() => {
        if (settings) {
            setTempSettings(settings);
            if (settings.defaultPaperType) {
                setPaperType(settings.defaultPaperType);
            }
        }
    }, [settings]);

    // Cambiar configuraciones por defecto según el modo
    useEffect(() => {
        if (productType === 'simple') {
            setLocalMargin(2);
            setUnitsPerSheet('1');
        } else if (productType === 'artesanal') {
            setLocalMargin(3);
            setUnitsPerSheet('1');
        } else if (productType === 'chico') {
            setLocalMargin(5);
            setUnitsPerSheet('8');
        }
    }, [productType]);

    const handleSaveConfig = async () => {
        const success = await updateSettings(tempSettings);
        if (success) {
            toast.success('Configuración guardada en la nube');
            setShowConfig(false);
        } else {
            toast.error('Error al guardar');
        }
    };

    // Calculation Logic
    const calculatePrice = () => {
        const numSheets = parseInt(sheets, 10);
        const units = parseInt(unitsPerSheet, 10) || 1;
        if (isNaN(numSheets) || numSheets <= 0 || !settings) return { total: 0, breakdown: null };

        const { costTapas, bindTier1, bindTier2, bindTier3, costHoraMano, desperdicioPercent = 10 } = settings;
        
        // 1. Costo Base de Impresión Unificada con desperdicio
        const activePaper = PAPER_TYPES.find(p => p.id === paperType) || PAPER_TYPES[0];
        const basePrintCost = Number(settings[activePaper.rateKey] !== undefined ? settings[activePaper.rateKey] : activePaper.defaultRate);
        const unitPrintCost = basePrintCost * (1 + (desperdicioPercent / 100)); // Aplica desperdicio al costo base de imprenta
        
        // 2. Prorrateo por unidad y multiplicación por cantidad de hojas
        const totalPrintCost = (unitPrintCost / units) * numSheets;
        
        // 3. Mano de obra
        const laborCost = (costHoraMano / 60) * parseInt(jobMinutes || 0);

        let finalPrice = 0;
        let breakdownData = {};

        if (productType === 'artesanal') {
            // Regla Tiers de Anillado
            let bindingPrice = bindTier1;
            if (numSheets > 50 && numSheets <= 84) bindingPrice = bindTier2;
            else if (numSheets > 84) bindingPrice = bindTier3;

            // Prorrateo de tapas y anillado
            const unitTapas = costTapas / units;
            const unitBinding = bindingPrice / units;

            const totalCost = totalPrintCost + unitTapas + unitBinding + laborCost;
            finalPrice = totalCost * localMargin;
            
            breakdownData = {
                type: 'artesanal',
                productionCost: totalCost,
                laborCost,
                margin: finalPrice - totalCost,
                details: [
                    { label: `Imprenta (${activePaper.label} - ${numSheets} hjs)`, value: totalPrintCost },
                    { label: 'Tapas (Par)', value: unitTapas },
                    { label: 'Anillado', value: unitBinding },
                    { label: `MO (${jobMinutes} min)`, value: laborCost }
                ]
            };
        } else {
            // Simple y Chico
            const totalCost = totalPrintCost + laborCost;
            finalPrice = totalCost * localMargin;
            
            breakdownData = {
                type: productType,
                productionCost: totalCost,
                laborCost,
                margin: finalPrice - totalCost,
                details: [
                    { label: `Imprenta (${activePaper.label} - ${numSheets} hjs)`, value: totalPrintCost },
                    { label: `MO (${jobMinutes} min)`, value: laborCost }
                ]
            };
        }

        return {
            total: finalPrice,
            breakdown: breakdownData
        };
    };

    const { total, breakdown } = calculatePrice();

    const handleCopy = () => {
        if (total === 0) return;
        
        let productName = '';
        const activePaper = PAPER_TYPES.find(p => p.id === paperType) || PAPER_TYPES[0];
        
        if (productType === 'simple') productName = `tus impresiones (Papel ${activePaper.label})`;
        if (productType === 'artesanal') productName = `tu agenda/cuaderno artesanal (Papel ${activePaper.label})`;
        if (productType === 'chico') productName = `tu pedido detallado (Papel ${activePaper.label})`;

        const msg = `¡Hola! 🌟 Ya armé el presupuesto para ${productName}. El trabajo está confeccionado a medida, con un alto estándar de calidad en todos los materiales y terminación artesanal.\n\nEl precio final es de *$${Math.round(total).toLocaleString()}*.\n\nCualquier consulta decime y lo vemos. ¡Quedo a tu disposición!`;
        navigator.clipboard.writeText(msg);
        toast.success('Presupuesto profesional copiado');
    };

    const handleCreateOrder = async () => {
        if (total === 0 || isCreatingOrder) return;

        const clientName = window.prompt('Ingresá el nombre del cliente:');
        if (!clientName) return;

        setIsCreatingOrder(true);
        try {
            const activePaper = PAPER_TYPES.find(p => p.id === paperType) || PAPER_TYPES[0];
            const orderData = {
                cliente: clientName.trim(),
                producto: `${productType.toUpperCase()} - ${sheets} hjs (${activePaper.label})`,
                precioTotal: Math.round(total),
                estado: 'pendiente',
                descripcion: `Costo Real: $${Math.round(breakdown.productionCost)}. MO: $${Math.round(breakdown.laborCost)}. Net Profit: $${Math.round(breakdown.margin)}`,
            };
            await addOrder(orderData);
            toast.success('Pedido creado');
        } catch (e) {
            toast.error('Error al crear pedido');
        } finally {
            setIsCreatingOrder(false);
        }
    };

    if (settingsLoading) return <div className="text-center py-10 opacity-50">Cargando ajustes...</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6 pb-10">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-brand-tan/30 dark:border-slate-800 shadow-xl transition-colors">
                
                {/* Mode Selector */}
                <div className="flex bg-gray-100 dark:bg-slate-800/50 rounded-2xl p-1 mb-6 overflow-x-auto scrollbar-hide">
                    {[
                        { id: 'simple', label: 'Simple / Volumen' },
                        { id: 'artesanal', label: 'Artesanal / Cuadernos' },
                        { id: 'chico', label: 'Detalle / Chicos' }
                    ].map(mode => (
                        <button 
                            key={mode.id}
                            onClick={() => setProductType(mode.id)}
                            className={`flex-1 min-w-[120px] py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${productType === mode.id ? 'bg-white dark:bg-slate-800 text-brand-brown-dark dark:text-brand-tan shadow-sm' : 'text-gray-400 hover:bg-gray-200/50 dark:hover:bg-slate-700'}`}
                        >
                            {mode.label}
                        </button>
                    ))}
                </div>

                <div className="flex justify-end mb-4">
                    <button onClick={() => { setTempSettings(settings); setShowConfig(true); }} className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full text-brand-brown-medium dark:text-brand-tan hover:bg-brand-tan/20 transition-all">
                        <FaCog size={16} />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <label className="text-xs uppercase font-black tracking-widest text-brand-brown-medium dark:text-slate-400 block px-1">Configuración Operativa</label>
                            
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-bold text-gray-500 block ml-1">Tipo de Papel / Tarifa</label>
                                <select
                                    value={paperType}
                                    onChange={(e) => setPaperType(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-slate-800/50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all appearance-none cursor-pointer"
                                >
                                    {PAPER_TYPES.map(p => (
                                        <option key={p.id} value={p.id} className="text-gray-800 dark:text-white bg-white dark:bg-slate-900">
                                            {p.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 block ml-1">Cant. Hojas</label>
                                    <input
                                        type="number"
                                        value={sheets}
                                        onChange={(e) => setSheets(e.target.value)}
                                        placeholder="80"
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none rounded-2xl px-4 py-3 text-lg font-bold text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-gray-500 flex items-center gap-1 ml-1">
                                        <FaCut size={10} /> U. por Hoja
                                    </label>
                                    <input
                                        type="number"
                                        value={unitsPerSheet}
                                        onChange={(e) => setUnitsPerSheet(e.target.value)}
                                        placeholder="1"
                                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-none rounded-2xl px-4 py-3 text-lg font-bold text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-bold text-gray-500 block ml-1 flex items-center gap-2">
                                    <FaClock size={10} /> Mano de Obra (Minutos totales)
                                </label>
                                <input
                                    type="number"
                                    value={jobMinutes}
                                    onChange={(e) => setJobMinutes(e.target.value)}
                                    placeholder="15"
                                    className="w-full bg-gray-50 dark:bg-slate-800/50 border-none rounded-2xl px-5 py-4 text-xl font-bold text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-burgundy transition-all"
                                />
                            </div>

                            <div className="pt-2">
                                <label className="text-[10px] uppercase font-bold text-gray-500 block ml-1 mb-2">
                                    Multiplicador de Margen sugerido
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {productType === 'simple' && [1.5, 2, 2.5].map(m => (
                                        <button key={m} onClick={() => setLocalMargin(m)} className={`py-2 rounded-xl border-2 font-black transition-all ${localMargin === m ? 'border-brand-burgundy bg-brand-burgundy/5 text-brand-brown-dark dark:text-brand-tan' : 'border-gray-100 dark:border-slate-800 text-gray-400'}`}>x{m}</button>
                                    ))}
                                    {productType === 'artesanal' && [2, 2.5, 3].map(m => (
                                        <button key={m} onClick={() => setLocalMargin(m)} className={`py-2 rounded-xl border-2 font-black transition-all ${localMargin === m ? 'border-brand-burgundy bg-brand-burgundy/5 text-brand-brown-dark dark:text-brand-tan' : 'border-gray-100 dark:border-slate-800 text-gray-400'}`}>x{m}</button>
                                    ))}
                                    {productType === 'chico' && [4, 5, 6].map(m => (
                                        <button key={m} onClick={() => setLocalMargin(m)} className={`py-2 rounded-xl border-2 font-black transition-all ${localMargin === m ? 'border-brand-burgundy bg-brand-burgundy/5 text-brand-brown-dark dark:text-brand-tan' : 'border-gray-100 dark:border-slate-800 text-gray-400'}`}>x{m}</button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Result Card */}
                    <div className="bg-brand-brown-dark dark:bg-slate-950 text-white rounded-3xl p-6 md:p-8 flex flex-col justify-between relative overflow-hidden shadow-2xl">
                        <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-burgundy/20 rounded-full blur-3xl"></div>
                        <div className="relative z-10 space-y-4">
                            <h3 className="text-[10px] uppercase font-black tracking-widest text-brand-tan/60 mb-2">Desglose Técnico</h3>
                            
                            {breakdown ? (
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-white/60">Costo Real Prod.</span>
                                        <span className="font-bold">${Math.round(breakdown.productionCost)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-t border-white/10 pt-2">
                                        <span className="text-white/60">Ganancia Neta</span>
                                        <span className="font-bold text-green-400">+${Math.round(breakdown.margin)}</span>
                                    </div>
                                    
                                    <div className="bg-white/5 p-3 rounded-xl space-y-1.5 text-[9px] uppercase font-bold text-white/40">
                                        {breakdown.details.map((item, idx) => (
                                            <div key={idx} className="flex justify-between">
                                                <span>{item.label}</span>
                                                <span className="text-white">${Math.round(item.value)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <p className="text-center italic opacity-30 text-sm py-4">Faltan datos</p>
                            )}
                        </div>

                        <div className="relative z-10 pt-6">
                            <div className="flex items-center justify-between mb-1">
                                <p className="text-[10px] font-black uppercase text-brand-tan tracking-widest">Precio Sugerido</p>
                                <span className="text-[9px] font-bold text-white/40 bg-white/10 px-2 py-0.5 rounded-full">Margen x{localMargin}</span>
                            </div>
                            <p className="text-5xl font-black tracking-tighter mb-6">${Math.round(total).toLocaleString()}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <button onClick={handleCopy} disabled={total === 0} className="w-full flex items-center justify-center gap-2 py-3 bg-white/10 text-white rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-white/20 transition-all border border-white/10"><FaCopy /> Propuesta</button>
                                <button onClick={handleCreateOrder} disabled={total === 0 || isCreatingOrder} className="w-full flex items-center justify-center gap-2 py-3 bg-brand-burgundy dark:bg-brand-tan text-white dark:text-brand-brown-dark rounded-xl font-black uppercase tracking-widest text-[10px] hover:scale-105 active:scale-95 transition-all shadow-xl"><FaShoppingCart /> Pedido</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Config Modal */}
            {showConfig && tempSettings && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-brand-tan/20 scrollbar-hide">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-black uppercase tracking-tight">Costos Base</h3>
                            <button onClick={() => setShowConfig(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-white"><FaTimes /></button>
                        </div>
                        
                        <div className="space-y-6">
                            <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                <p className="text-[10px] font-black uppercase text-brand-burgundy dark:text-brand-tan mb-4 tracking-widest">Tarifas Unificadas (x Hoja)</p>
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    {PAPER_TYPES.map(p => (
                                        <div key={p.id}>
                                            <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1 leading-tight">{p.label}</label>
                                            <input 
                                                type="number" 
                                                value={tempSettings[p.rateKey] !== undefined ? tempSettings[p.rateKey] : p.defaultRate} 
                                                onChange={e => setTempSettings({...tempSettings, [p.rateKey]: Number(e.target.value)})} 
                                                className="w-full bg-white dark:bg-slate-800 p-2 rounded-lg font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan" 
                                            />
                                        </div>
                                    ))}
                                </div>
                                
                                <div className="border-t border-gray-200 dark:border-slate-700 pt-3 space-y-3">
                                    <div>
                                        <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">Papel Predeterminado</label>
                                        <select
                                            value={tempSettings.defaultPaperType || 'comun_bn_simple'}
                                            onChange={e => setTempSettings({...tempSettings, defaultPaperType: e.target.value})}
                                            className="w-full bg-white dark:bg-slate-800 p-2 rounded-lg font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan border-none appearance-none"
                                        >
                                            {PAPER_TYPES.map(p => (
                                                <option key={p.id} value={p.id}>{p.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    
                                    <div>
                                        <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">% Factor Desperdicio / Riesgo</label>
                                        <input 
                                            type="number" 
                                            value={tempSettings.desperdicioPercent || 10} 
                                            onChange={e => setTempSettings({...tempSettings, desperdicioPercent: Number(e.target.value)})} 
                                            className="w-full bg-white dark:bg-slate-800 p-2 rounded-lg font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan" 
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                <p className="text-[10px] font-black uppercase text-brand-burgundy dark:text-brand-tan mb-4 tracking-widest">Anillados (Tiers por Hojas)</p>
                                <div className="grid grid-cols-3 gap-3">
                                    {[1, 2, 3].map(t => (
                                        <div key={t}>
                                            <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">Tier {t}</label>
                                            <input 
                                                type="number" 
                                                value={tempSettings[`bindTier${t}`]} 
                                                onChange={e => setTempSettings({...tempSettings, [`bindTier${t}`]: Number(e.target.value)})} 
                                                className="w-full bg-white dark:bg-slate-800 p-2 rounded-lg font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan" 
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                                <p className="text-[10px] font-black uppercase text-brand-burgundy dark:text-brand-tan mb-4 tracking-widest">Mano de Obra y Tapas</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">Valor Hora ($)</label>
                                        <input 
                                            type="number" 
                                            value={tempSettings.costHoraMano} 
                                            onChange={e => setTempSettings({...tempSettings, costHoraMano: Number(e.target.value)})} 
                                            className="w-full bg-white dark:bg-slate-800 p-2 rounded-lg font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan" 
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">Tapas (Par)</label>
                                        <input 
                                            type="number" 
                                            value={tempSettings.costTapas} 
                                            onChange={e => setTempSettings({...tempSettings, costTapas: Number(e.target.value)})} 
                                            className="w-full bg-white dark:bg-slate-800 p-2 rounded-lg font-bold text-sm outline-none focus:ring-1 focus:ring-brand-tan" 
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={handleSaveConfig} 
                            className="w-full mt-6 bg-brand-brown-dark dark:bg-brand-tan text-white dark:text-brand-brown-dark py-4 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                        >
                            <FaSave /> Guardar en la Nube
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalculatorTab;
