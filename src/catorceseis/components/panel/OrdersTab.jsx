import React, { useState } from 'react';
import { useOrders } from '../../hooks/useOrders';
import { useFinances } from '../../hooks/useFinances';
import { FaPlus, FaFileExport, FaExclamationTriangle, FaSearch } from 'react-icons/fa';
import OrderList from '../orders/OrderList';
import OrderForm from '../orders/OrderForm';

const OrdersTab = ({ isBalanceVisible }) => {
    const { orders, loading: ordersLoading, stats, addOrder, updateOrder, deleteOrder, getCalendarLink, hasMore, loadingMore, loadMore } = useOrders();
    const { addFinance } = useFinances();
    const [isCreating, setIsCreating] = useState(false);
    const [editingOrder, setEditingOrder] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const renderSecureAmount = (amount, prefix = '$', hideDash = false) => {
        if (!isBalanceVisible) return hideDash ? '****' : `${prefix}****`;
        const formattedAmount = amount.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return `${prefix}${formattedAmount}`;
    };

    const handleSaveOrder = async (orderData) => {
        if (editingOrder) {
            await updateOrder(editingOrder.id, orderData);
            setEditingOrder(null);
        } else {
            await addOrder(orderData);
            setIsCreating(false);
        }
    };

    const closeForm = () => {
        setIsCreating(false);
        setEditingOrder(null);
    };

    const handleUpdateStatus = async (orderId, newStatus) => {
        await updateOrder(orderId, { estado: newStatus });
    };

    const handleMarkAsPaid = async (order, saldo, metodoPago) => {
        if (!saldo || saldo <= 0) return;

        const today = new Date().toISOString().split('T')[0];
        const financeSuccess = await addFinance({
            tipo: 'ingreso',
            categoria: 'Ventas - Cobro de Saldo',
            descripcion: `Cobro de saldo - ${order.producto} (${order.cliente})`,
            monto: saldo,
            fecha: today,
            metodoPago: metodoPago 
        });

        if (financeSuccess) {
            const nuevoTotalAbonado = (parseFloat(order.sena) || 0) + saldo;
            await updateOrder(order.id, {
                sena: nuevoTotalAbonado,
                estado: order.estado === 'pendiente' ? 'produccion' : order.estado 
            });
        }
    };

    const handleExportCSV = () => {
        const headers = ['Cliente,Telefono,Producto,Cantidad,Estado,FechaPedido,FechaEntrega,PrecioTotal,Sena,Saldo'];
        const csvData = orders.map(o => {
            const saldo = Math.max(0, (parseFloat(o.precioTotal) || 0) - (parseFloat(o.sena) || 0));
            return `${o.cliente},${o.telefono},${o.producto},${o.cantidad},${o.estado},${o.fechaPedido},${o.fechaEntrega},${o.precioTotal},${o.sena},${saldo}`;
        });
        const csvBlob = new Blob([headers.concat(csvData).join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(csvBlob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `14-6-pedidos-${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (ordersLoading) return <div className="text-center py-10 opacity-50">Cargando pedidos...</div>;

    const upcomingOrders = orders.filter(o => {
        if (o.estado === 'entregado') return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [year, month, day] = o.fechaEntrega.split('-');
        const delivery = new Date(year, month - 1, day);
        const diffDays = Math.ceil((delivery - today) / (1000 * 60 * 60 * 24));
        return diffDays <= 3;
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-end gap-3">
                <button onClick={handleExportCSV} className="flex items-center gap-2 px-4 py-2 border border-brand-tan text-brand-brown-dark bg-white dark:bg-gray-800 dark:text-white dark:border-gray-600 rounded hover:bg-brand-tan/20 dark:hover:bg-gray-700 transition-colors uppercase text-xs tracking-widest font-bold shadow-sm">
                    <FaFileExport /> Exportar
                </button>
                <button onClick={() => setIsCreating(true)} className="flex items-center gap-2 px-4 py-2 bg-brand-brown-dark dark:bg-brand-tan text-white dark:text-brand-brown-dark rounded hover:bg-brand-burgundy dark:hover:bg-white transition-colors uppercase text-xs tracking-widest font-bold shadow-lg">
                    <FaPlus /> Nuevo Pedido
                </button>
            </div>

            {upcomingOrders.length > 0 && (
                <section className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/50 p-4 rounded-lg shadow-sm flex items-start gap-4">
                    <FaExclamationTriangle className="text-orange-500 text-xl mt-1 shrink-0" />
                    <div>
                        <h3 className="font-bold text-orange-800 dark:text-orange-400 uppercase text-xs tracking-widest mb-1">Entregas Próximas</h3>
                        <ul className="text-sm text-orange-700 dark:text-orange-300 space-y-1">
                            {upcomingOrders.map(o => (
                                <li key={o.id}>• <strong>{o.cliente}</strong>: {o.producto} ({o.fechaEntrega.split('-').reverse().join('/')})</li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            <section className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-brand-tan/30 transition-colors">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Pendientes</p>
                    <p className="text-2xl font-bold dark:text-white">{stats.pending}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-brand-tan/30 transition-colors">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-yellow-600 mb-1">Producción</p>
                    <p className="text-2xl font-bold dark:text-white">{stats.production}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-brand-tan/30 transition-colors">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-blue-600 mb-1">Listos</p>
                    <p className="text-2xl font-bold dark:text-white">{stats.ready}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-brand-tan/30 transition-colors">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-green-600 mb-1">Entregados</p>
                    <p className="text-2xl font-bold dark:text-white">{stats.delivered}</p>
                </div>
                <div className="bg-brand-brown-dark dark:bg-gray-700 text-white p-4 rounded-lg shadow-md flex flex-col justify-center">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-brand-tan mb-1">Monto Total</p>
                    <p className="text-xl font-bold">{renderSecureAmount(stats.totalBilled)}</p>
                </div>
                <div className="bg-brand-burgundy dark:bg-brand-brown-dark text-white p-4 rounded-lg shadow-md flex flex-col justify-center">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-white/70 mb-1">Cobrado</p>
                    <p className="text-xl font-bold">{renderSecureAmount(stats.totalCollected)}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-brand-tan border-l-4 border-l-red-500">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-red-500 mb-1">Saldo x Cobrar</p>
                    <p className="text-xl font-bold text-red-600">{renderSecureAmount(stats.totalPending)}</p>
                </div>
            </section>

            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaSearch className="text-gray-400" />
                </div>
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por cliente, producto o teléfono..."
                    className="w-full pl-10 pr-4 py-3 border border-brand-tan/50 dark:border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-burgundy bg-white dark:bg-gray-800 dark:text-white"
                />
            </div>

            <section className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-brand-tan/30 overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
                    <h2 className="font-serif font-bold text-lg text-brand-brown-dark dark:text-brand-tan">Historial de Pedidos</h2>
                </div>
                <div>
                    {orders.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">
                            <p>No hay pedidos registrados.</p>
                        </div>
                    ) : (
                        <OrderList
                            orders={orders.filter(o => {
                                const term = searchTerm.toLowerCase().trim();
                                if (!term) return true;
                                const cliente = (o.cliente || '').toLowerCase();
                                const producto = (o.producto || '').toLowerCase();
                                const telefono = (o.telefono || '').toLowerCase();
                                return cliente.includes(term) || producto.includes(term) || telefono.includes(term);
                            }).sort((a, b) => {
                                if (a.estado === 'entregado' && b.estado !== 'entregado') return 1;
                                if (a.estado !== 'entregado' && b.estado === 'entregado') return -1;
                                return 0;
                            })}
                            onEdit={setEditingOrder} onDelete={deleteOrder} getCalendarLink={getCalendarLink}
                            onMarkAsPaid={handleMarkAsPaid} onUpdateStatus={handleUpdateStatus} isBalanceVisible={isBalanceVisible}
                        />
                    )}
                </div>
                {hasMore && (
                    <div className="p-6 text-center border-t border-gray-100 dark:border-gray-700 bg-gray-50/30">
                        <button 
                            onClick={loadMore} disabled={loadingMore}
                            className="px-8 py-3 bg-white dark:bg-gray-800 border border-brand-tan/50 text-brand-brown-dark dark:text-brand-tan rounded-xl font-bold uppercase text-[10px] tracking-[0.2em] hover:bg-brand-tan/10 transition-all shadow-sm disabled:opacity-50"
                        >
                            {loadingMore ? 'Cargando...' : 'Cargar más pedidos antiguos'}
                        </button>
                    </div>
                )}
            </section>

            {(isCreating || editingOrder) && (
                <OrderForm 
                    order={editingOrder} 
                    onSubmit={handleSaveOrder} 
                    onClose={closeForm} 
                />
            )}
        </div>
    );
};
export default OrdersTab;
