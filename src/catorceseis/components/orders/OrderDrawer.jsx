import React, { useRef, useState } from 'react';
import { FaTimes, FaEdit, FaTrash, FaCalendarPlus, FaExclamationTriangle, FaClock, FaMoneyBillWave, FaMobileAlt, FaWhatsapp, FaReceipt, FaSpinner } from 'react-icons/fa';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ReceiptPDF from './ReceiptPDF';

const OrderDrawer = ({
    order,
    isOpen,
    onClose,
    onEdit,
    onDelete,
    getCalendarLink,
    onMarkAsPaid,
    onUpdateStatus,
    isBalanceVisible
}) => {
    const receiptRef = useRef(null);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

    const renderSecureAmount = (amount, prefix = '$') => {
        if (!isBalanceVisible) return `${prefix}****`;
        return `${prefix}${amount.toLocaleString()}`;
    };

    if (!isOpen || !order) return null;

    const handlePrint = async () => {
        if (!receiptRef.current) return;
        setIsGeneratingPDF(true);
        try {
            const canvas = await html2canvas(receiptRef.current, { scale: 2, useCORS: true, logging: false });
            const imgData = canvas.toDataURL('image/png');

            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Recibo_14-6_${order.cliente.replace(/\s+/g, '_')}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Hubo un error al generar el PDF.");
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    const precioNulo = !order.precioTotal || parseFloat(order.precioTotal) === 0;
    const saldo = precioNulo ? 0 : Math.max(0, (parseFloat(order.precioTotal) || 0) - (parseFloat(order.sena) || 0));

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
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/50 z-40 transition-opacity backdrop-blur-sm print:hidden"
                onClick={onClose}
            ></div>

            {/* Drawer */}
            <div className={`fixed top-0 right-0 h-full w-full sm:w-[500px] md:w-[600px] bg-brand-beige dark:bg-gray-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out text-left overflow-y-auto flex flex-col print:hidden ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-brand-brown-medium/20 dark:border-gray-700 bg-white dark:bg-gray-900 sticky top-0 z-10">
                    <div>
                        <h2 className="text-xl font-bold text-brand-brown-dark dark:text-white flex items-center gap-2">
                            {order.cliente}
                        </h2>
                        <span className={`px-3 py-1 mt-2 inline-block rounded-full text-[10px] uppercase tracking-widest font-bold ${getStatusStyle(order.estado)}`}>
                            {order.estado}
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full text-gray-500 transition-colors"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 flex-1 flex flex-col gap-6">

                    {/* Quick Actions Grid */}
                    <div className="grid grid-cols-4 gap-2">
                        <button onClick={() => { onEdit(order); onClose(); }} className="flex flex-col items-center justify-center p-3 text-brand-brown-medium hover:bg-white dark:hover:bg-gray-700 rounded-xl transition-colors gap-2 bg-white/50 dark:bg-gray-900/50">
                            <FaEdit className="text-xl" />
                            <span className="text-[10px] items-center text-center font-bold tracking-widest uppercase">Editar</span>
                        </button>
                        <a href={getCalendarLink(order)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center p-3 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-colors gap-2 bg-white/50 dark:bg-gray-900/50">
                            <FaCalendarPlus className="text-xl" />
                            <span className="text-[10px] items-center text-center font-bold tracking-widest uppercase">Agendar</span>
                        </a>
                        <button onClick={handlePrint} disabled={isGeneratingPDF} className="flex flex-col items-center justify-center p-3 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-xl transition-colors gap-2 bg-white/50 dark:bg-gray-900/50 disabled:opacity-50">
                            {isGeneratingPDF ? <FaSpinner className="text-xl animate-spin" /> : <FaReceipt className="text-xl" />}
                            <span className="text-[10px] items-center text-center font-bold tracking-widest uppercase">{isGeneratingPDF ? 'Creando...' : 'Recibo'}</span>
                        </button>
                        <button onClick={() => { onDelete(order.id); onClose(); }} className="flex flex-col items-center justify-center p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-colors gap-2 bg-white/50 dark:bg-gray-900/50">
                            <FaTrash className="text-xl" />
                            <span className="text-[10px] items-center text-center font-bold tracking-widest uppercase">Borrar</span>
                        </button>
                    </div>

                    {/* Order Information */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-brand-brown-medium/10 dark:border-gray-700">
                        <h4 className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest mb-4">Detalles del Producto</h4>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-lg font-bold text-brand-burgundy dark:text-brand-tan">{order.producto} <span className="text-sm text-gray-400">x{order.cantidad}</span></h3>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Descripción</p>
                                <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap mt-1">{order.descripcion}</p>
                            </div>

                            {order.notas && (
                                <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-600 p-3 rounded">
                                    <h4 className="text-[10px] uppercase font-bold text-yellow-800 dark:text-yellow-500 mb-1 tracking-widest">Notas Internas</h4>
                                    <p className="text-sm text-yellow-900 dark:text-yellow-400 whitespace-pre-wrap">{order.notas}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Status Update */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-brand-brown-medium/10 dark:border-gray-700">
                        <h4 className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 mb-3 tracking-widest">Cambiar Estado Rápido</h4>
                        <div className="flex flex-wrap gap-2">
                            {['pendiente', 'produccion', 'listo', 'entregado'].map(s => (
                                <button
                                    key={s}
                                    onClick={(e) => { e.stopPropagation(); onUpdateStatus(order.id, s); }}
                                    className={`flex-1 min-w-[100px] px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors border ${order.estado === s
                                        ? getStatusStyle(s) + ' border-transparent shadow-sm ring-2 ring-brand-brown-medium/20 ring-offset-1 dark:ring-offset-gray-900'
                                        : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                                        }`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Financial Information & Actions */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-brand-brown-medium/10 dark:border-gray-700">
                        <h4 className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest mb-4">Finanzas y Cobro</h4>

                        <div className="flex justify-between items-center mb-6 border-b border-gray-100 dark:border-gray-800 pb-4">
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Costo Total</p>
                                <p className="text-lg font-bold text-gray-800 dark:text-gray-200">
                                    {precioNulo ? <span className="text-orange-500 italic text-sm">Sin Cotizar</span> : renderSecureAmount(order.precioTotal)}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Señado</p>
                                <p className="text-lg font-bold text-gray-800 dark:text-gray-200">
                                    {precioNulo ? '—' : renderSecureAmount(order.sena || 0)}
                                </p>
                            </div>
                        </div>

                        {precioNulo ? (
                            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4 border border-orange-200 dark:border-orange-800 text-center flex flex-col items-center gap-2">
                                <FaExclamationTriangle className="text-orange-600 dark:text-orange-400 text-2xl" />
                                <p className="font-bold text-orange-700 dark:text-orange-400 uppercase tracking-widest text-sm">Falta Cotizar</p>
                                <p className="text-xs text-orange-600/80 dark:text-orange-400/80">Edita el pedido para agregar un precio antes de cobrar.</p>
                            </div>
                        ) : saldo > 0 ? (
                            <div className="flex flex-col gap-4">
                                <div className="text-center bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-2">
                                    <p className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 mb-1">Saldo Pendiente</p>
                                    <p className="text-3xl font-bold text-red-600 dark:text-red-400">{renderSecureAmount(saldo)}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onMarkAsPaid(order, saldo, 'efectivo'); onClose(); }}
                                        className="flex flex-col justify-center items-center gap-2 p-3 bg-brand-brown-dark hover:bg-brand-brown-medium text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors w-full"
                                    >
                                        <FaMoneyBillWave className="text-xl" />
                                        <span>Cobrar Efectivo</span>
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onMarkAsPaid(order, saldo, 'billetera'); onClose(); }}
                                        className="flex flex-col justify-center items-center gap-2 p-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors w-full"
                                    >
                                        <FaMobileAlt className="text-xl" />
                                        <span>Cobrar Billetera</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800 text-center flex flex-col items-center gap-3">
                                <FaMoneyBillWave className="text-green-600 dark:text-green-400 text-3xl" />
                                <p className="font-bold text-green-700 dark:text-green-400 uppercase tracking-widest text-lg">Abonado en Total</p>
                                <p className="text-xs text-green-600/80 dark:text-green-400/80 font-bold tracking-widest uppercase px-3 py-1 bg-green-100 dark:bg-green-900/40 rounded-full">Liquidado</p>
                            </div>
                        )}
                    </div>

                    {/* WhatsApp Action */}
                    <div className="mt-2 mb-8">
                        <a
                            href={`https://wa.me/${String(order.telefono || '').replace(/\D/g, '')}?text=${encodeURIComponent(`¡Hola ${order.cliente}! Tu pedido de ${order.producto} ya está listo.` + (!precioNulo && saldo > 0 ? ` El saldo pendiente es de $${saldo}.` : ''))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex justify-center items-center gap-2 w-full p-4 bg-[#25D366] hover:bg-[#1DA851] text-white text-sm font-bold uppercase tracking-widest rounded-xl transition-colors shadow-lg shadow-green-500/20"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <FaWhatsapp className="text-2xl" /> Notificar por WhatsApp
                        </a>
                    </div>
                </div>
            </div>

            {/* Hidden PDF Receipt generator */}
            {isOpen && (
                <div style={{ position: 'fixed', top: '-20000px', left: '-20000px', zIndex: -1000, pointerEvents: 'none' }}>
                    <ReceiptPDF ref={receiptRef} order={order} saldo={saldo} precioNulo={precioNulo} />
                </div>
            )}
        </>
    );
};

export default OrderDrawer;
