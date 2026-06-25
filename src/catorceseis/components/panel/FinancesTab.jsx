import React, { useState } from 'react';
import { useFinances } from '../../hooks/useFinances';
import { FaPlus, FaTrash, FaFilter, FaEdit, FaEye, FaEyeSlash, FaTimes, FaBackspace, FaLock, FaCog } from 'react-icons/fa';
import FinanceForm from './FinanceForm';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const FinancesTab = ({ isBalanceVisible, toggleBalanceVisibility }) => {
    const { finances, filteredFinances, loading, stats, chartData, selectedMonth, setSelectedMonth, distribution, setDistribution, addFinance, updateFinance, deleteFinance, hasMore, loadingMore, loadMore } = useFinances();
    const [isCreating, setIsCreating] = useState(false);
    const [editingFinance, setEditingFinance] = useState(null);
    const [showDistConfig, setShowDistConfig] = useState(false);
    const [editingBalance, setEditingBalance] = useState(null); 
    const [newBalanceValue, setNewBalanceValue] = useState('');

    const renderSecureAmount = (amount, prefix = '$', hideDash = false) => {
        if (!isBalanceVisible) return hideDash ? '****' : `${prefix}****`;
        const formattedAmount = (amount || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return `${prefix}${formattedAmount}`;
    };

    const handleSave = async (data) => {
        if (editingFinance) {
            await updateFinance(editingFinance.id, data);
            setEditingFinance(null);
        } else {
            await addFinance(data);
            setIsCreating(false);
        }
    };

    const handleBalanceAdjust = async (type) => {
        const currentBalance = type === 'efectivo' ? stats.efectivo : stats.billetera;
        const targetBalance = parseFloat(newBalanceValue);
        if (!isNaN(targetBalance) && targetBalance !== currentBalance) {
            const difference = targetBalance - currentBalance;
            const isIngreso = difference > 0;
            await addFinance({
                fecha: new Date().toISOString().split('T')[0],
                tipo: isIngreso ? 'ingreso' : 'egreso',
                monto: Math.abs(difference).toString(),
                descripcion: `Ajuste manual de saldo (${type})`,
                categoria: 'Ajuste Manual',
                metodoPago: type
            });
        }
        setEditingBalance(null);
        setNewBalanceValue('');
    };

    if (loading) return <div className="text-center py-10 opacity-50">Cargando finanzas...</div>;

    const uniqueMonths = Array.from(new Set(finances.map(f => f.fecha.substring(0, 7)))).sort().reverse();
    const formatMonthLabel = (mStr) => {
        if (!mStr) return '';
        const [year, month] = mStr.split('-');
        const date = new Date(year, month - 1);
        const mLabel = date.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
        return mLabel.charAt(0).toUpperCase() + mLabel.slice(1);
    };

    return (
        <div className="space-y-6 max-w-lg mx-auto pb-10">
            {/* Filter Bar */}
            <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-xl shadow-sm border border-brand-tan/30 transition-colors">
                <div className="flex items-center gap-2 text-brand-brown-dark font-bold uppercase tracking-widest text-xs">
                    <FaFilter /> Filtrar por Mes
                </div>
                <div className="flex gap-2">
                    <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="bg-gray-50 dark:bg-gray-900 border border-gray-200 text-gray-700 text-sm rounded-lg block p-2 outline-none font-bold">
                        <option value="all">Histórico Completo</option>
                        {uniqueMonths.map(m => <option key={m} value={m}>{formatMonthLabel(m)}</option>)}
                    </select>
                    <button onClick={() => setShowDistConfig(true)} className="p-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 hover:text-brand-burgundy transition-colors"><FaCog size={16} /></button>
                </div>
            </div>

            {/* Config Modal */}
            {showDistConfig && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-2xl w-full max-w-sm relative">
                        <button onClick={() => setShowDistConfig(false)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500"><FaTimes size={20} /></button>
                        <h3 className="text-lg font-black text-brand-brown-dark dark:text-white uppercase tracking-tight mb-6">Reparto de Ingresos</h3>
                        <div className="space-y-4">
                            {['caja', 'mariana', 'damian', 'boda'].map(key => (
                                <div key={key}>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-1">{key.toUpperCase()} (%)</label>
                                    <input type="number" value={distribution[key]} onChange={e => setDistribution({...distribution, [key]: Number(e.target.value)})} className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 p-3 rounded-xl font-bold outline-none dark:text-white" />
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setShowDistConfig(false)} className="w-full mt-6 bg-brand-brown-dark dark:bg-brand-tan text-white dark:text-brand-brown-dark py-4 rounded-xl font-bold uppercase tracking-widest">Guardar</button>
                    </div>
                </div>
            )}

            {/* Main Balance Card */}
            <div className="bg-brand-brown-dark text-white rounded-2xl p-6 flex flex-col items-center justify-center shadow-xl relative overflow-hidden transition-colors">
                <div className="flex items-center gap-2 mb-1 relative z-10">
                    <p className="text-xs uppercase tracking-widest text-brand-tan/80 font-bold">Ganancia Neta Real</p>
                    <button onClick={toggleBalanceVisibility} className="text-brand-tan/60 hover:text-white">{isBalanceVisible ? <FaEyeSlash size={14} /> : <FaEye size={14} />}</button>
                </div>
                <h2 className="text-5xl font-bold tracking-tight mb-4 relative z-10">{renderSecureAmount(stats.gananciaNeta)}</h2>
                <div className="flex gap-4 w-full justify-between items-center bg-black/20 rounded-xl p-4 relative z-10">
                    <div className="text-left">
                        <p className="text-[10px] text-brand-tan/60 uppercase font-bold">Ingresos</p>
                        <p className="text-green-400 font-bold text-sm">{renderSecureAmount(stats.totalIngresos, '+$')}</p>
                    </div>
                    <div className="h-8 w-px bg-white/10"></div>
                    <div className="text-right">
                        <p className="text-[10px] text-brand-tan/60 uppercase font-bold">Egresos</p>
                        <p className="text-red-400 font-bold text-sm">{renderSecureAmount(stats.totalEgresos, '-$')}</p>
                    </div>
                </div>
            </div>

            {/* Split Wallets */}
            <div className="grid grid-cols-2 gap-3">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-brand-tan/30 flex flex-col justify-center">
                    <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">💵 Efectivo</p>
                    <p className="text-xl font-bold text-brand-brown-dark dark:text-white">{renderSecureAmount(stats.efectivo)}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-brand-tan/30 flex flex-col justify-center">
                    <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">📱 Billetera</p>
                    <p className="text-xl font-bold text-brand-brown-dark dark:text-white">{renderSecureAmount(stats.billetera)}</p>
                </div>
            </div>

            <button onClick={() => setIsCreating(true)} className="w-full py-4 bg-brand-brown-dark dark:bg-brand-tan text-white dark:text-brand-brown-dark rounded-xl font-bold uppercase text-sm shadow-lg flex items-center justify-center gap-2">
                <FaPlus /> Nuevo Movimiento
            </button>

            {/* Movements List */}
            <div>
                <h3 className="text-sm uppercase tracking-widest font-bold text-gray-400 mb-3 px-1">Movimientos</h3>
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-brand-tan/30 overflow-hidden divide-y divide-gray-100">
                    {filteredFinances.length === 0 ? (
                        <div className="p-8 text-center text-gray-400 text-sm">Sin registros.</div>
                    ) : (
                        filteredFinances.map(mov => (
                            <div key={mov.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${mov.tipo === 'ingreso' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'}`}>
                                        {mov.tipo === 'ingreso' ? '+' : '-'}
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-brand-brown-dark dark:text-white line-clamp-1">{mov.descripcion}</p>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold">{mov.fecha} • {mov.categoria}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`font-bold text-sm ${mov.tipo === 'ingreso' ? 'text-green-600' : 'text-red-500'}`}>{renderSecureAmount(parseFloat(mov.monto))}</p>
                                    <div className="flex gap-2 justify-end mt-1">
                                        <button onClick={() => setEditingFinance(mov)} className="text-gray-300 hover:text-blue-500"><FaEdit size={12} /></button>
                                        <button onClick={() => deleteFinance(mov.id)} className="text-gray-300 hover:text-red-500"><FaTrash size={12} /></button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                {hasMore && (
                    <div className="mt-4 text-center">
                        <button onClick={loadMore} disabled={loadingMore} className="text-[10px] font-bold uppercase text-gray-400 hover:text-brand-brown-dark disabled:opacity-50 tracking-widest">
                            {loadingMore ? 'Cargando...' : 'Ver más movimientos antiguos'}
                        </button>
                    </div>
                )}
            </div>

            {/* Trends Chart */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-brand-tan/30">
                <h3 className="text-xs uppercase font-bold text-gray-400 mb-4 text-center">Tendencia Mensual</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                            <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} />
                            <Bar dataKey="Ingresos" fill="#22c55e" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Egresos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {(isCreating || editingFinance) && <FinanceForm finance={editingFinance} onClose={() => { setIsCreating(false); setEditingFinance(null); }} onSubmit={handleSave} />}
        </div>
    );
};

export default FinancesTab;
