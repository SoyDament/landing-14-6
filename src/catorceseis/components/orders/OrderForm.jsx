import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

const OrderForm = ({ order, onSubmit, onClose }) => {
    const today = new Date().toLocaleDateString('en-CA'); // format: YYYY-MM-DD

    // default state
    const [formData, setFormData] = useState({
        cliente: '',
        telefono: '',
        email: '',
        producto: 'Agenda',
        descripcion: '',
        cantidad: 1,
        precioTotal: '',
        sena: '',
        fechaPedido: today,
        fechaEntrega: '',
        estado: 'pendiente', // pendiente, produccion, listo, entregado
        notas: ''
    });

    useEffect(() => {
        if (order) {
            setFormData(order);
        }
    }, [order]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    // Calculate pending balance
    const precio = parseFloat(formData.precioTotal) || 0;
    const sena = parseFloat(formData.sena) || 0;
    const saldo = Math.max(0, precio - sena);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden transition-colors">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700 bg-brand-beige dark:bg-gray-900 shrink-0 transition-colors">
                    <h2 className="text-2xl font-serif text-brand-burgundy dark:text-brand-tan font-bold">
                        {order ? 'Editar Pedido' : 'Nuevo Pedido'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors">
                        <FaTimes className="text-xl" />
                    </button>
                </div>

                <div className="overflow-y-auto w-full">
                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Cliente Info */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Cliente *</label>
                                <input type="text" name="cliente" required value={formData.cliente} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 focus:border-brand-burgundy dark:focus:border-brand-tan outline-none bg-transparent dark:text-white transition-colors" placeholder="Nombre completo" />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Teléfono (Opcional)</label>
                                <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 focus:border-brand-burgundy dark:focus:border-brand-tan outline-none bg-transparent dark:text-white transition-colors" placeholder="Ej: 1123456789" />
                            </div>
                        </div>

                        {/* Pedido Info */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Tipo de Producto *</label>
                                <input type="text" name="producto" required value={formData.producto} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 py-3 focus:border-brand-burgundy dark:focus:border-brand-tan outline-none bg-transparent dark:text-white transition-colors" placeholder="Ej: Agenda, Álbum..." />
                            </div>
                            <div className="flex gap-4">
                                <div className="w-1/3">
                                    <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Cant. *</label>
                                    <input type="number" name="cantidad" min="1" required value={formData.cantidad} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 focus:border-brand-burgundy dark:focus:border-brand-tan outline-none text-center bg-transparent dark:text-white transition-colors" />
                                </div>
                                <div className="w-2/3">
                                    <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Estado *</label>
                                    <select name="estado" value={formData.estado} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 py-3 focus:border-brand-burgundy dark:focus:border-brand-tan outline-none bg-white dark:bg-gray-800 dark:text-white transition-colors">
                                        <option value="pendiente">Pendiente</option>
                                        <option value="produccion">En Producción</option>
                                        <option value="listo">Listo p/ Entregar</option>
                                        <option value="entregado">Entregado</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Descripción detallada *</label>
                            <textarea name="descripcion" required rows="2" value={formData.descripcion} onChange={handleChange} className="w-full border border-gray-300 dark:border-gray-600 p-3 rounded focus:border-brand-burgundy dark:focus:border-brand-tan outline-none resize-none bg-transparent dark:text-white transition-colors" placeholder="Diseño, tapas, colores, frases..."></textarea>
                        </div>

                        {/* Finanzas */}
                        <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700 grid md:grid-cols-3 gap-4 transition-colors">
                            <div>
                                <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Precio Total ($)</label>
                                <input type="number" name="precioTotal" step="0.01" required value={formData.precioTotal} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 bg-transparent focus:border-brand-burgundy dark:focus:border-brand-tan outline-none dark:text-white transition-colors" placeholder="0.00" />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Seña Abonada ($)</label>
                                <input type="number" name="sena" step="0.01" value={formData.sena} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 bg-transparent focus:border-brand-burgundy dark:focus:border-brand-tan outline-none dark:text-white transition-colors" placeholder="0.00" />
                            </div>
                            <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-600 text-center transition-colors">
                                <label className="block text-[10px] uppercase tracking-widest font-bold text-red-500 dark:text-red-400 mb-1">Saldo x Cobrar</label>
                                <p className="text-xl font-bold text-brand-brown-dark dark:text-white">${saldo.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                            </div>
                        </div>

                        {/* Fechas */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase tracking-widest font-bold text-gray-500 dark:text-gray-400 mb-1">Fecha Pedido</label>
                                <input type="date" name="fechaPedido" required value={formData.fechaPedido} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 focus:border-brand-burgundy dark:focus:border-brand-tan outline-none bg-transparent dark:text-white transition-colors" />
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-widest font-bold text-brand-burgundy dark:text-brand-tan mb-1">Fecha Entrega *</label>
                                <input type="date" name="fechaEntrega" required value={formData.fechaEntrega} onChange={handleChange} className="w-full border-b-2 border-brand-burgundy dark:border-brand-tan p-2 focus:border-brand-brown-dark dark:focus:border-white outline-none bg-brand-burgundy/5 dark:bg-brand-tan/10 dark:text-white transition-colors" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 dark:text-gray-500 mb-1">Notas Internas (Opcional)</label>
                            <input type="text" name="notas" value={formData.notas} onChange={handleChange} className="w-full border-b border-gray-200 dark:border-gray-700 p-2 text-gray-600 dark:text-gray-400 focus:border-gray-400 dark:focus:border-gray-500 outline-none bg-transparent transition-colors" placeholder="Solo ustedes verán esto..." />
                        </div>

                        <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-700">
                            <button type="button" onClick={onClose} className="px-6 py-3 text-sm font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 hover:text-brand-brown-dark dark:hover:text-white transition-colors">
                                Cancelar
                            </button>
                            <button type="submit" className="px-8 py-3 bg-brand-burgundy dark:bg-brand-tan text-white dark:text-brand-brown-dark text-sm font-bold uppercase tracking-widest rounded shadow-lg hover:bg-brand-brown-dark dark:hover:bg-white transition-colors">
                                Guardar Pedido
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default OrderForm;
