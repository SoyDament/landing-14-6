import React, { forwardRef } from 'react';

const ReceiptPDF = forwardRef(({ order, saldo, precioNulo }, ref) => {
    if (!order) return null;

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const dateToday = new Date().toLocaleDateString('es-AR');
    const deliveryDate = order.fechaEntrega.split('-').reverse().join('/');

    return (
        <div ref={ref} className="w-[800px] bg-white text-black p-12 font-sans" style={{ minHeight: '1131px' }}>
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-black pb-6 mb-10">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter mb-2">14,6</h1>
                    <p className="text-sm font-bold uppercase tracking-widest text-gray-500">Librería católica y más</p>
                </div>
                <div className="text-right">
                    <h2 className="text-2xl font-bold uppercase tracking-widest text-gray-800">Nota de Pedido</h2>
                    <p className="text-sm font-bold text-gray-500 mt-1">Nº {order.orderNumber ? String(order.orderNumber).padStart(4, '0') : order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-sm text-gray-500">Fecha de Emisión: {dateToday}</p>
                </div>
            </div>

            {/* Client Info */}
            <div className="flex justify-between mb-10 bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Datos del Cliente</h3>
                    <p className="text-lg font-bold text-black">{order.cliente}</p>
                    <p className="text-md text-gray-700">{order.telefono}</p>
                </div>
                <div className="text-right">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Fecha de Entrega</h3>
                    <p className="text-lg font-bold text-black">{deliveryDate}</p>
                </div>
            </div>

            {/* Order Details Table */}
            <table className="w-full text-left mb-10 border-collapse">
                <thead>
                    <tr className="border-b-2 border-black">
                        <th className="py-3 text-xs font-bold uppercase tracking-widest text-gray-500 w-16">Cant</th>
                        <th className="py-3 text-xs font-bold uppercase tracking-widest text-gray-500 flex-1">Descripción del Producto</th>
                        <th className="py-3 text-center text-xs font-bold uppercase tracking-widest text-gray-500 w-32">Precio Unitario</th>
                        <th className="py-3 text-center text-xs font-bold uppercase tracking-widest text-gray-500 w-32">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    <tr className="border-b border-gray-200">
                        <td className="py-5 text-lg font-bold align-top">x{order.cantidad || 1}</td>
                        <td className="py-5 align-top">
                            <p className="text-lg font-bold">{order.producto}</p>
                            <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{order.descripcion}</p>
                        </td>
                        <td className="py-5 text-center text-lg font-bold align-top">
                            {precioNulo ? '—' : formatCurrency(parseFloat(order.precioTotal) / parseInt(order.cantidad || 1))}
                        </td>
                        <td className="py-5 text-center text-lg font-bold align-top">
                            {precioNulo ? 'A Cotizar' : formatCurrency(order.precioTotal)}
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end pt-6">
                <div className="w-1/2">
                    <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-sm font-bold uppercase tracking-widest text-gray-500">Total</span>
                        <span className="font-bold">{precioNulo ? '—' : formatCurrency(order.precioTotal)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-200">
                        <span className="text-sm font-bold uppercase tracking-widest text-gray-500">Abonado / Seña</span>
                        <span className="font-bold">{precioNulo ? '—' : formatCurrency(order.sena || 0)}</span>
                    </div>
                    <div className="flex justify-between items-center py-4 mt-2 bg-gray-100 px-4 rounded-xl">
                        <span className="text-sm font-black uppercase tracking-widest text-black">Saldo Pendiente</span>
                        <span className="text-xl font-black text-black">
                            {precioNulo ? 'Pendiente' : saldo === 0 ? 'PAGADO' : formatCurrency(saldo)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-20 pt-8 border-t border-gray-200 text-center">
                <p className="text-sm font-bold text-gray-500">¡Gracias por tu compra en 14,6!</p>
                <p className="text-xs text-gray-400 mt-1">Si tenés alguna consulta, contactanos respondiendo a nuestro WhatsApp.</p>
            </div>
        </div>
    );
});

export default ReceiptPDF;
