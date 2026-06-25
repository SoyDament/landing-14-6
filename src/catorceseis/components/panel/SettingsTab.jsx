import React, { useState, useEffect } from 'react';
import { db } from '../../../firebase';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { useSettings } from '../../hooks/useSettings';
import { 
    FaCog, 
    FaDownload, 
    FaUpload, 
    FaFilePdf, 
    FaCoins, 
    FaCalculator, 
    FaPercent, 
    FaSpinner, 
    FaDatabase,
    FaRegFileAlt
} from 'react-icons/fa';
import { toast } from 'sonner';
import jsPDF from 'jspdf';

const SettingsTab = () => {
    const { settings, updateSettings, loading: settingsLoading } = useSettings();
    
    // Calculator settings states
    const [calcSettings, setCalcSettings] = useState(null);
    const [isSavingCalc, setIsSavingCalc] = useState(false);

    // Distribution settings states (stored in localStorage under 'financeDist146')
    const [distribution, setDistribution] = useState({ caja: 50, mariana: 35, damian: 15, boda: 0, servicios: 10 });
    const [isSavingDist, setIsSavingDist] = useState(false);

    // Backup & Export states
    const [isExporting, setIsExporting] = useState(false);
    const [isExportingCSV, setIsExportingCSV] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

    useEffect(() => {
        if (settings) {
            setCalcSettings(settings);
        }
    }, [settings]);

    useEffect(() => {
        const savedDist = localStorage.getItem('financeDist146');
        if (savedDist) {
            try {
                setDistribution(JSON.parse(savedDist));
            } catch (error) {
                console.error("Error al cargar reparto:", error);
            }
        }
    }, []);

    const handleSaveCalcSettings = async (e) => {
        e.preventDefault();
        setIsSavingCalc(true);
        const success = await updateSettings(calcSettings);
        if (success) {
            toast.success('Configuración del presupuestador guardada correctamente.');
        } else {
            toast.error('Error al guardar la configuración.');
        }
        setIsSavingCalc(false);
    };

    const handleSaveDistSettings = (e) => {
        e.preventDefault();
        setIsSavingDist(true);
        
        // Validate total sum is 100
        const total = distribution.caja + distribution.mariana + distribution.damian + distribution.boda;
        if (total !== 100) {
            toast.error(`La suma de los porcentajes de reparto debe ser exactamente 100%. Actualmente es: ${total}%`);
            setIsSavingDist(false);
            return;
        }

        localStorage.setItem('financeDist146', JSON.stringify(distribution));
        // Dispatches custom event to notify other tabs if needed
        window.dispatchEvent(new Event('storage'));
        
        toast.success('Porcentajes de reparto actualizados.');
        setIsSavingDist(false);
    };

    // Firebase Blaze Boost: Full JSON backup exporter
    const handleExportBackup = async () => {
        setIsExporting(true);
        try {
            toast.loading('Generando copia de seguridad...');
            
            // Fetch Orders
            const ordersSnap = await getDocs(collection(db, 'orders'));
            const orders = ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Fetch Finances
            const financesSnap = await getDocs(collection(db, 'finances'));
            const finances = financesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // Fetch Inventory/Products
            const inventorySnap = await getDocs(collection(db, 'products'));
            const products = inventorySnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            const backupData = {
                exportedAt: new Date().toISOString(),
                settings: settings,
                distribution: distribution,
                orders,
                finances,
                products
            };

            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `146_respaldo_${new Date().toISOString().split('T')[0]}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();

            toast.dismiss();
            toast.success('Copia de seguridad descargada.');
        } catch (error) {
            console.error("Error al exportar:", error);
            toast.dismiss();
            toast.error('Error al generar copia de seguridad.');
        } finally {
            setIsExporting(false);
        }
    };

    // Firebase Blaze Boost: CSV Finance Exporter
    const handleExportFinancesCSV = async () => {
        setIsExportingCSV(true);
        try {
            toast.loading('Generando planilla de finanzas...');
            
            const financesSnap = await getDocs(collection(db, 'finances'));
            const finances = financesSnap.docs.map(doc => doc.data());

            if (finances.length === 0) {
                toast.dismiss();
                toast.error('No hay datos de finanzas para exportar.');
                setIsExportingCSV(false);
                return;
            }

            // Define headers
            const headers = ['Fecha', 'Tipo', 'Monto', 'Categoría', 'Método de Pago', 'Descripción'];
            const rows = finances.map(f => [
                f.fecha || '',
                f.tipo || '',
                f.monto || '0',
                f.categoria || '',
                f.metodoPago || '',
                `"${(f.descripcion || '').replace(/"/g, '""')}"`
            ]);

            const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
                + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
            
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `146_finanzas_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.dismiss();
            toast.success('Planilla CSV de Finanzas descargada.');
        } catch (error) {
            console.error("Error al exportar CSV:", error);
            toast.dismiss();
            toast.error('Error al generar planilla CSV.');
        } finally {
            setIsExportingCSV(false);
        }
    };

    // Firebase Blaze Boost: jsPDF Performance Report Generator
    const handleGeneratePDFReport = async () => {
        setIsGeneratingPDF(true);
        try {
            toast.loading('Generando reporte en PDF...');
            
            const financesSnap = await getDocs(collection(db, 'finances'));
            const finances = financesSnap.docs.map(doc => doc.data())
                .sort((a, b) => b.fecha.localeCompare(a.fecha));

            const docPDF = new jsPDF();
            
            // Styling & Header
            docPDF.setFillColor(92, 55, 23); // #5c3717 (Brand Brown Dark)
            docPDF.rect(0, 0, 210, 40, 'F');
            
            docPDF.setTextColor(255, 255, 255);
            docPDF.setFont('helvetica', 'bold');
            docPDF.setFontSize(22);
            docPDF.text("14,6 LIBROS", 20, 26);
            
            docPDF.setFont('helvetica', 'normal');
            docPDF.setFontSize(10);
            docPDF.setTextColor(223, 194, 170); // #dfc2aa (Brand Tan)
            docPDF.text("REPORTE OPERATIVO Y FINANCIERO", 130, 26);
            
            // Subtitle info
            docPDF.setTextColor(60, 60, 60);
            docPDF.setFontSize(11);
            docPDF.setFont('helvetica', 'bold');
            docPDF.text("Detalles del Reporte", 20, 55);
            docPDF.setFont('helvetica', 'normal');
            docPDF.text(`Fecha de Emisión: ${new Date().toLocaleDateString('es-AR')}`, 20, 62);
            docPDF.text(`Servicio: Firebase Blaze Premium Core`, 20, 68);
            
            // Calculate basic stats
            let ingresos = 0;
            let egresos = 0;
            finances.forEach(f => {
                const val = parseFloat(f.monto) || 0;
                if (f.tipo === 'ingreso') ingresos += val;
                else if (f.tipo === 'egreso') egresos += val;
            });
            const neto = ingresos - egresos;

            // Render stats table block
            docPDF.setFillColor(247, 238, 223); // Cream base #f7eedf
            docPDF.rect(120, 50, 70, 35, 'F');
            docPDF.setTextColor(92, 55, 23);
            docPDF.setFont('helvetica', 'bold');
            docPDF.text("RESUMEN DE CAJA", 125, 58);
            docPDF.setFont('helvetica', 'normal');
            docPDF.setFontSize(9);
            docPDF.text(`Total Ingresos: $${ingresos.toLocaleString('es-AR')}`, 125, 65);
            docPDF.text(`Total Egresos: $${egresos.toLocaleString('es-AR')}`, 125, 71);
            docPDF.setFont('helvetica', 'bold');
            docPDF.text(`Ganancia Neta: $${neto.toLocaleString('es-AR')}`, 125, 78);

            // Settings values summary
            docPDF.setFontSize(11);
            docPDF.setTextColor(92, 55, 23);
            docPDF.text("CONFIGURACIÓN DE COSTOS DE ENCUADERNACIÓN", 20, 85);
            docPDF.line(20, 88, 190, 88);

            docPDF.setFontSize(9);
            docPDF.setFont('helvetica', 'normal');
            docPDF.setTextColor(50, 50, 50);
            docPDF.text(`Tarifa Común B&N: $${settings.rateComunBNSimple || 250}`, 20, 95);
            docPDF.text(`Tarifa Común Color: $${settings.rateComunColorSimple || 350}`, 20, 101);
            docPDF.text(`Tarifa Matelina: $${settings.rateMatelina || 350}`, 20, 107);
            docPDF.text(`Tarifa Fotográfico: $${settings.rateFotografico || 500}`, 20, 113);
            
            docPDF.text(`Costo de Tapas: $${settings.costTapas}`, 110, 95);
            docPDF.text(`Mano de Obra: $${settings.costHoraMano}/hr`, 110, 101);
            docPDF.text(`Margen General: x${settings.globalMargin}`, 110, 107);
            docPDF.text(`Papel Defecto: ${settings.defaultPaperType || 'comun_bn_simple'}`, 110, 113);

            // Last movements table
            docPDF.setFontSize(11);
            docPDF.setTextColor(92, 55, 23);
            docPDF.setFont('helvetica', 'bold');
            docPDF.text("ÚLTIMOS MOVIMIENTOS REGISTRADOS", 20, 128);
            docPDF.line(20, 131, 190, 131);

            docPDF.setFontSize(8);
            docPDF.setFont('helvetica', 'bold');
            docPDF.text("Fecha", 20, 138);
            docPDF.text("Tipo", 40, 138);
            docPDF.text("Categoría", 60, 138);
            docPDF.text("Descripción", 95, 138);
            docPDF.text("Monto", 170, 138);
            docPDF.line(20, 140, 190, 140);

            docPDF.setFont('helvetica', 'normal');
            let y = 146;
            finances.slice(0, 15).forEach(f => {
                docPDF.text(f.fecha || '', 20, y);
                docPDF.text((f.tipo || '').toUpperCase(), 40, y);
                docPDF.text(f.categoria || '', 60, y);
                docPDF.text((f.descripcion || '').substring(0, 35), 95, y);
                docPDF.setFont('helvetica', 'bold');
                docPDF.text(`$${parseFloat(f.monto || 0).toLocaleString('es-AR')}`, 170, y);
                docPDF.setFont('helvetica', 'normal');
                y += 7;
            });

            // Page border details
            docPDF.setStrokeColor(223, 194, 170);
            docPDF.rect(5, 5, 200, 287);

            // Save PDF
            docPDF.save(`146_reporte_financiero_${new Date().toISOString().split('T')[0]}.pdf`);
            
            toast.dismiss();
            toast.success('Reporte financiero PDF generado.');
        } catch (error) {
            console.error("Error al generar PDF:", error);
            toast.dismiss();
            toast.error('Error al generar el reporte en PDF.');
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    if (settingsLoading || !calcSettings) {
        return (
            <div className="flex justify-center items-center py-20 text-brand-brown-medium dark:text-brand-tan">
                <FaSpinner className="animate-spin text-3xl" />
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto pb-20 space-y-8">
            
            {/* Header section */}
            <div className="flex items-center gap-3 px-1 mb-2">
                <div className="w-10 h-10 rounded-xl bg-brand-burgundy/10 dark:bg-brand-tan/10 text-brand-burgundy dark:text-brand-tan flex items-center justify-center shadow-sm">
                    <FaCog size={20} />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-brand-brown-dark dark:text-white uppercase tracking-tight leading-none mb-1">
                        Configuración General
                    </h2>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-black tracking-widest leading-none">
                        Gestión operativa, finanzas y respaldos premium
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Calculator settings panel */}
                <div className="bg-white dark:bg-slate-900 border border-brand-tan/10 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
                    <div className="flex items-center gap-2 border-b border-gray-100 dark:border-slate-800 pb-3">
                        <FaCalculator className="text-brand-burgundy dark:text-brand-tan" />
                        <h3 className="font-black text-xs uppercase tracking-widest text-brand-brown-dark dark:text-white">
                            Ajustes del Presupuestador
                        </h3>
                    </div>

                    <form onSubmit={handleSaveCalcSettings} className="space-y-6">
                        <span className="text-[9px] font-black text-brand-burgundy dark:text-brand-tan uppercase block px-1 tracking-wider">Tarifas por Hoja (Tinta + Papel + Servicio)</span>
                        <div className="grid grid-cols-2 gap-4 bg-gray-50/50 dark:bg-[#211713]/40 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                            <div>
                                <label className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Común B&N Simple ($)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.rateComunBNSimple || ''}
                                    onChange={e => setCalcSettings({...calcSettings, rateComunBNSimple: Number(e.target.value)})}
                                    className="w-full bg-white dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Común B&N Doble ($)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.rateComunBNDoble || ''}
                                    onChange={e => setCalcSettings({...calcSettings, rateComunBNDoble: Number(e.target.value)})}
                                    className="w-full bg-white dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Común Color Simple ($)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.rateComunColorSimple || ''}
                                    onChange={e => setCalcSettings({...calcSettings, rateComunColorSimple: Number(e.target.value)})}
                                    className="w-full bg-white dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Común Color Doble ($)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.rateComunColorDoble || ''}
                                    onChange={e => setCalcSettings({...calcSettings, rateComunColorDoble: Number(e.target.value)})}
                                    className="w-full bg-white dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Matelina ($)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.rateMatelina || ''}
                                    onChange={e => setCalcSettings({...calcSettings, rateMatelina: Number(e.target.value)})}
                                    className="w-full bg-white dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Fotográfico ($)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.rateFotografico || ''}
                                    onChange={e => setCalcSettings({...calcSettings, rateFotografico: Number(e.target.value)})}
                                    className="w-full bg-white dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Kraft / Ecológico ($)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.rateKraft || ''}
                                    onChange={e => setCalcSettings({...calcSettings, rateKraft: Number(e.target.value)})}
                                    className="w-full bg-white dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                        </div>

                        <span className="text-[9px] font-black text-brand-burgundy dark:text-brand-tan uppercase block px-1 tracking-wider">Costos Base Generales & Márgenes</span>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Costo Tapas ($)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.costTapas}
                                    onChange={e => setCalcSettings({...calcSettings, costTapas: Number(e.target.value)})}
                                    className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Mano de Obra ($/hr)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.costHoraMano}
                                    onChange={e => setCalcSettings({...calcSettings, costHoraMano: Number(e.target.value)})}
                                    className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Desperdicio (%)</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.desperdicioPercent}
                                    onChange={e => setCalcSettings({...calcSettings, desperdicioPercent: Number(e.target.value)})}
                                    className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Margen General</label>
                                <input 
                                    type="number" 
                                    step="0.1"
                                    value={calcSettings.globalMargin}
                                    onChange={e => setCalcSettings({...calcSettings, globalMargin: Number(e.target.value)})}
                                    className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Multiplicador Sticker</label>
                                <input 
                                    type="number" 
                                    value={calcSettings.stickerMult}
                                    onChange={e => setCalcSettings({...calcSettings, stickerMult: Number(e.target.value)})}
                                    className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Papel Predeterminado</label>
                                <select 
                                    value={calcSettings.defaultPaperType || 'comun_bn_simple'}
                                    onChange={e => setCalcSettings({...calcSettings, defaultPaperType: e.target.value})}
                                    className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-800 dark:text-white outline-none focus:ring-1 focus:ring-brand-tan"
                                >
                                    <option value="comun_bn_simple">Común B&N - Simple Faz</option>
                                    <option value="comun_bn_doble">Común B&N - Doble Faz</option>
                                    <option value="comun_color_simple">Común Color - Simple Faz</option>
                                    <option value="comun_color_doble">Común Color - Doble Faz</option>
                                    <option value="matelina">Matelina</option>
                                    <option value="fotografico">Fotográfico</option>
                                    <option value="kraft">Kraft / Ecológico</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2 pt-2">
                            <span className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase block px-1">Escalones de Anillado ($)</span>
                            <div className="grid grid-cols-3 gap-2">
                                <div>
                                    <label className="text-[8px] font-bold text-gray-400 uppercase block mb-0.5">Tier 1 (Base)</label>
                                    <input 
                                        type="number" 
                                        value={calcSettings.bindTier1}
                                        onChange={e => setCalcSettings({...calcSettings, bindTier1: Number(e.target.value)})}
                                        className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 rounded-xl px-3 py-2 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-[8px] font-bold text-gray-400 uppercase block mb-0.5">Tier 2</label>
                                    <input 
                                        type="number" 
                                        value={calcSettings.bindTier2}
                                        onChange={e => setCalcSettings({...calcSettings, bindTier2: Number(e.target.value)})}
                                        className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 rounded-xl px-3 py-2 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-[8px] font-bold text-gray-400 uppercase block mb-0.5">Tier 3</label>
                                    <input 
                                        type="number" 
                                        value={calcSettings.bindTier3}
                                        onChange={e => setCalcSettings({...calcSettings, bindTier3: Number(e.target.value)})}
                                        className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 rounded-xl px-3 py-2 text-xs font-bold"
                                    />
                                </div>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isSavingCalc}
                            className="w-full py-3 bg-brand-brown-dark text-white dark:bg-brand-tan dark:text-brand-brown-dark rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isSavingCalc ? <FaSpinner className="animate-spin" /> : null}
                            <span>Guardar Valores</span>
                        </button>
                    </form>
                </div>

                {/* Distribution & Premium settings panel */}
                <div className="space-y-6 flex flex-col">
                    
                    {/* Distribution Form */}
                    <div className="bg-white dark:bg-slate-900 border border-brand-tan/10 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex-1 space-y-6">
                        <div className="flex items-center gap-2 border-b border-gray-100 dark:border-slate-800 pb-3">
                            <FaPercent className="text-brand-burgundy dark:text-brand-tan" />
                            <h3 className="font-black text-xs uppercase tracking-widest text-brand-brown-dark dark:text-white">
                                Reparto de Ganancias
                            </h3>
                        </div>

                        <form onSubmit={handleSaveDistSettings} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Caja taller (%)</label>
                                    <input 
                                        type="number" 
                                        value={distribution.caja}
                                        onChange={e => setDistribution({...distribution, caja: Number(e.target.value)})}
                                        className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 rounded-xl px-3 py-2.5 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Mariana (%)</label>
                                    <input 
                                        type="number" 
                                        value={distribution.mariana}
                                        onChange={e => setDistribution({...distribution, mariana: Number(e.target.value)})}
                                        className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 rounded-xl px-3 py-2.5 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Damián (%)</label>
                                    <input 
                                        type="number" 
                                        value={distribution.damian}
                                        onChange={e => setDistribution({...distribution, damian: Number(e.target.value)})}
                                        className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 rounded-xl px-3 py-2.5 text-xs font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Fondo Boda (%)</label>
                                    <input 
                                        type="number" 
                                        value={distribution.boda}
                                        onChange={e => setDistribution({...distribution, boda: Number(e.target.value)})}
                                        className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 rounded-xl px-3 py-2.5 text-xs font-bold"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase block mb-1">Servicios internos (% de Caja)</label>
                                <input 
                                    type="number" 
                                    value={distribution.servicios}
                                    onChange={e => setDistribution({...distribution, servicios: Number(e.target.value)})}
                                    className="w-full bg-gray-50 dark:bg-[#2b1f1a] border border-gray-100 rounded-xl px-3 py-2.5 text-xs font-bold"
                                />
                                <span className="text-[8px] text-gray-400 dark:text-gray-500 font-bold block mt-1 px-1">
                                    Porcentaje de la caja del taller reservado para servicios del servidor Blaze.
                                </span>
                            </div>

                            <button 
                                type="submit" 
                                disabled={isSavingDist}
                                className="w-full py-3 bg-brand-brown-dark text-white dark:bg-brand-tan dark:text-brand-brown-dark rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isSavingDist ? <FaSpinner className="animate-spin" /> : null}
                                <span>Actualizar Reparto</span>
                            </button>
                        </form>
                    </div>

                </div>
            </div>

            {/* Firebase Blaze Boost utilities */}
            <div className="bg-white dark:bg-slate-900 border border-brand-tan/10 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 dark:border-slate-800 pb-3">
                    <FaDatabase className="text-brand-burgundy dark:text-brand-tan" />
                    <h3 className="font-black text-xs uppercase tracking-widest text-brand-brown-dark dark:text-white">
                        Herramientas de Exportación y Respaldo (Premium Blaze Boost)
                    </h3>
                </div>

                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 leading-relaxed px-1">
                    Tu servidor cuenta con un plan de base de datos **Firebase Blaze**. 
                    Aprovecha estas utilidades premium para exportar balances comerciales completos, realizar 
                    copias de seguridad del taller o generar informes para impresión.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    {/* JSON Full backup export */}
                    <button
                        onClick={handleExportBackup}
                        disabled={isExporting}
                        className="flex flex-col items-center justify-center p-6 bg-gray-50/50 hover:bg-brand-tan/5 dark:bg-[#2b1f1a] dark:hover:bg-[#211713] border border-brand-tan/15 hover:border-brand-tan/40 rounded-2xl transition-all hover:scale-102 duration-300 text-center space-y-3 group"
                    >
                        <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            {isExporting ? <FaSpinner className="animate-spin" /> : <FaDownload size={20} />}
                        </div>
                        <div>
                            <h4 className="font-black text-brand-brown-dark dark:text-white uppercase tracking-tight text-xs">Copia de Seguridad</h4>
                            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-bold block mt-0.5 leading-snug">Exportar todo el taller en JSON</p>
                        </div>
                    </button>

                    {/* CSV Finance Export */}
                    <button
                        onClick={handleExportFinancesCSV}
                        disabled={isExportingCSV}
                        className="flex flex-col items-center justify-center p-6 bg-gray-50/50 hover:bg-brand-tan/5 dark:bg-[#2b1f1a] dark:hover:bg-[#211713] border border-brand-tan/15 hover:border-brand-tan/40 rounded-2xl transition-all hover:scale-102 duration-300 text-center space-y-3 group"
                    >
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            {isExportingCSV ? <FaSpinner className="animate-spin" /> : <FaRegFileAlt size={20} />}
                        </div>
                        <div>
                            <h4 className="font-black text-brand-brown-dark dark:text-white uppercase tracking-tight text-xs">Planilla de Finanzas</h4>
                            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-bold block mt-0.5 leading-snug">Descargar tabla en formato CSV</p>
                        </div>
                    </button>

                    {/* jsPDF performance report generation */}
                    <button
                        onClick={handleGeneratePDFReport}
                        disabled={isGeneratingPDF}
                        className="flex flex-col items-center justify-center p-6 bg-gray-50/50 hover:bg-brand-tan/5 dark:bg-[#2b1f1a] dark:hover:bg-[#211713] border border-brand-tan/15 hover:border-brand-tan/40 rounded-2xl transition-all hover:scale-102 duration-300 text-center space-y-3 group"
                    >
                        <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            {isGeneratingPDF ? <FaSpinner className="animate-spin" /> : <FaFilePdf size={20} />}
                        </div>
                        <div>
                            <h4 className="font-black text-brand-brown-dark dark:text-white uppercase tracking-tight text-xs">Reporte Financiero</h4>
                            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-bold block mt-0.5 leading-snug">Generar informe formal en PDF</p>
                        </div>
                    </button>

                </div>
            </div>

        </div>
    );
};

export default SettingsTab;
