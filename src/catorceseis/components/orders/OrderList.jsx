import React, { useState } from 'react';
import { FaEdit, FaTrash, FaCalendarPlus, FaExclamationTriangle, FaClock, FaChevronDown, FaChevronUp, FaMoneyBillWave, FaMobileAlt, FaWhatsapp } from 'react-icons/fa';

import OrderDrawer from './OrderDrawer';

const OrderList = ({ orders, onEdit, onDelete, getCalendarLink, onMarkAsPaid, onUpdateStatus, isBalanceVisible }) => {
    const [selectedOrder, setSelectedOrder] = useState(null);

    const renderSecureAmount = (amount, prefix = '$') => {
        if (!isBalanceVisible) return `${prefix}****`;
        return `${prefix}${amount.toLocaleString()}`;
    };

    const handleRowClick = (order) => {
        setSelectedOrder(order);
    };

    const calculateDeadlineStatus = (fechaEntrega, estado) => {
        if (estado === 'entregado') return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Parse "YYYY-MM-DD" safely avoiding timezone shifts
        const [year, month, day] = fechaEntrega.split('-');
        const delivery = new Date(year, month - 1, day);

        const diffTime = delivery - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            if (estado === 'listo') return { type: 'waiting', text: 'Para Retirar', icon: <FaClock />, class: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400' };
            return { type: 'overdue', text: 'Vencido', icon: <FaExclamationTriangle />, class: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400' };
        }
        if (diffDays === 0) return { type: 'today', text: 'Hoy', icon: <FaClock />, class: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400' };
        if (diffDays === 1) return { type: 'tomorrow', text: 'Mañana', icon: <FaClock />, class: 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' };
        if (diffDays <= 3) return { type: 'soon', text: `En ${diffDays} días`, icon: <FaClock />, class: 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' };

        return null;
    };

    const getStatusStyle = (estado) => {
        switch (estado) {
            case 'pendiente': return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
            case 'produccion': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300';
            case 'listo': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
            case 'entregado': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
            default: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
        }
    };

    return (
        <div className="overflow-x-hidden md:overflow-x-auto">
            <table className="w-full text-left border-collapse block md:table">
                <thead className="hidden md:table-header-group">
                    <tr className="bg-gray-50 dark:bg-gray-800 text-xs uppercase tracking-widest text-brand-brown-medium dark:text-brand-tan font-bold border-b border-gray-100 dark:border-gray-700 transition-colors">
                        <th className="p-4">Entrega</th>
                        <th className="p-4">Cliente </th>
                        <th className="p-4">Producto</th>
                        <th className="p-4">Estado</th>
                        <th className="p-4">Saldo</th>
                        <th className="p-4 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="block md:table-row-group">
                    {orders.map((order) => {
                        const precioNulo = !order.precioTotal || parseFloat(order.precioTotal) === 0;
                        const deadline = calculateDeadlineStatus(order.fechaEntrega, order.estado);
                        const saldo = precioNulo ? 0 : Math.max(0, (parseFloat(order.precioTotal) || 0) - (parseFloat(order.sena) || 0));

                        return (
                            <React.Fragment key={order.id}>
                                <tr
                                    onClick={() => handleRowClick(order)}
                                    className={`flex flex-col md:table-row mb-3 md:mb-0 border border-gray-200 md:border-0 md:border-b md:border-b-gray-50 md:dark:border-gray-700 bg-white md:bg-transparent dark:bg-gray-800 md:dark:bg-transparent rounded-2xl md:rounded-none overflow-hidden shadow-sm md:shadow-none hover:bg-brand-beige/20 dark:hover:bg-gray-700/50 transition-colors group cursor-pointer ${selectedOrder?.id === order.id ? 'md:bg-brand-beige/30 md:dark:bg-gray-700/80 ring-2 ring-brand-brown-medium/50 md:ring-0 z-10 relative' : ''}`}>

                                    {/* CONTENIDO MÓVIL COMPACTO (Visible en xs/sm, oculto en md+) */}
                                    <td className="block md:hidden p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <div className="font-bold text-gray-800 dark:text-gray-200 text-base">{order.cliente}</div>
                                                <div className="text-xs text-brand-brown-medium dark:text-brand-tan font-bold mt-0.5 opacity-60">#{order.orderNumber ? String(order.orderNumber).padStart(4, '0') : order.id.slice(0, 6).toUpperCase()}</div>
                                            </div>
                                            <div className="text-right flex flex-col items-end">
                                                <div className="text-xs font-bold text-gray-600 dark:text-gray-300 inline-flex items-center gap-1 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                    📅 {order.fechaEntrega.split('-').reverse().join('/')}
                                                </div>
                                                {deadline && (
                                                    <div className={`mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] uppercase tracking-widest font-bold ${deadline.class}`}>
                                                        {deadline.icon} {deadline.text}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="font-bold text-brand-burgundy dark:text-brand-tan text-sm mb-3">
                                            {order.producto} <span className="text-gray-400 dark:text-gray-500 font-normal text-xs ml-1">x{order.cantidad}</span>
                                        </div>

                                        <div className="flex justify-between items-center border-t border-gray-100 dark:border-gray-700 pt-3">
                                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-bold ${getStatusStyle(order.estado)}`}>
                                                {order.estado}
                                            </span>
                                            <div className="text-right">
                                                {precioNulo ? (
                                                    <span className="text-[10px] text-orange-500 font-bold italic">Sin cotizar</span>
                                                ) : saldo === 0 ? (
                                                    <span className="font-bold text-[10px] uppercase tracking-widest text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded border border-green-200 dark:border-green-800">Pagado</span>
                                                ) : (
                                                    <span className="font-bold text-red-600 dark:text-red-400 text-sm">{renderSecureAmount(saldo)}</span>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    {/* CONTENIDO ESCRITORIO (Visible en md+, oculto en sm) */}
                                    <td className="hidden md:table-cell p-4 border-b md:border-0 border-gray-100 dark:border-gray-700">
                                        <div className="font-bold text-brand-brown-dark dark:text-white flex items-center gap-2">
                                            {order.fechaEntrega.split('-').reverse().join('/')}
                                        </div>
                                        {deadline && (
                                            <div className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-bold ${deadline.class}`}>
                                                {deadline.icon} {deadline.text}
                                            </div>
                                        )}
                                    </td>
                                    <td className="hidden md:table-cell p-4 border-b md:border-0 border-gray-100 dark:border-gray-700">
                                        <div className="text-left">
                                            <div className="font-bold text-gray-800 dark:text-gray-200">{order.cliente}</div>
                                            <div className="text-xs text-brand-brown-medium font-mono font-bold mt-0.5">#{order.orderNumber ? String(order.orderNumber).padStart(4, '0') : order.id.slice(0, 6).toUpperCase()}</div>
                                        </div>
                                    </td>
                                    <td className="hidden md:table-cell p-4 border-b md:border-0 border-gray-100 dark:border-gray-700">
                                        <div className="text-left min-w-0">
                                            <div className="font-medium text-brand-burgundy dark:text-brand-tan truncate">{order.producto} <span className="text-gray-400 dark:text-gray-500 text-xs">x{order.cantidad}</span></div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 max-w-[200px]" title={order.descripcion}>{order.descripcion}</div>
                                        </div>
                                    </td>
                                    <td className="hidden md:table-cell p-4 border-b md:border-0 border-gray-100 dark:border-gray-700">
                                        <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold ${getStatusStyle(order.estado)}`}>
                                            {order.estado}
                                        </span>
                                    </td>
                                    <td className="hidden md:table-cell p-4 border-b md:border-0 border-gray-100 dark:border-gray-700">
                                        <div className="text-left">
                                            {precioNulo ? (
                                                <>
                                                    <div className="font-bold text-gray-400 dark:text-gray-500">—</div>
                                                    <div className="text-[10px] text-orange-500 font-bold italic text-nowrap">Sin cotizar</div>
                                                </>
                                            ) : saldo === 0 ? (
                                                <>
                                                    <div className="font-bold text-[10px] uppercase tracking-widest text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded inline-block mb-0.5 border border-green-200 dark:border-green-800">
                                                        Pagado
                                                    </div>
                                                    <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold text-nowrap mt-0.5">
                                                        {renderSecureAmount(order.precioTotal)}
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="font-bold text-red-600 dark:text-red-400">{renderSecureAmount(saldo)}</div>
                                                    <div className="text-[10px] text-gray-400 dark:text-gray-500 text-nowrap mt-0.5">Total: {renderSecureAmount(order.precioTotal)}</div>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                    <td className="hidden justify-end md:table-cell p-4 gap-2 border-b md:border-0 border-gray-100 dark:border-gray-700" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex gap-2">
                                            <a href={getCalendarLink(order)} target="_blank" rel="noopener noreferrer" className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors" title="Agregar a Google Calendar">
                                                <FaCalendarPlus />
                                            </a>
                                            <button onClick={() => onEdit(order)} className="p-2 text-yellow-600 dark:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/30 rounded transition-colors" title="Editar Pedido">
                                                <FaEdit />
                                            </button>
                                            <button onClick={() => onDelete(order.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors" title="Eliminar Pedido">
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            </React.Fragment>
                        );
                    })}
                </tbody>
            </table>

            <OrderDrawer
                order={selectedOrder}
                isOpen={!!selectedOrder}
                onClose={() => setSelectedOrder(null)}
                onEdit={onEdit}
                onDelete={onDelete}
                getCalendarLink={getCalendarLink}
                onMarkAsPaid={onMarkAsPaid}
                onUpdateStatus={onUpdateStatus}
                isBalanceVisible={isBalanceVisible}
            />
        </div>
    );
};

export default OrderList;
