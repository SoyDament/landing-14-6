import React, { useState } from 'react';
import { FaTimes } from 'react-icons/fa';

const FinanceForm = ({ finance, onClose, onSubmit }) => {
    const today = new Date().toLocaleDateString('en-CA'); // format: YYYY-MM-DD
    const [formData, setFormData] = useState(finance || {
        tipo: 'ingreso', // ingreso, egreso
        metodoPago: 'efectivo', // efectivo, billetera
        descripcion: '',
        monto: '',
        fecha: today,
        categoria: 'Ventas'
    });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleCategoriaRapida = (cat) => setFormData({ ...formData, categoria: cat, tipo: 'egreso' });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col transition-colors">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700 bg-brand-beige dark:bg-gray-900 shrink-0 transition-colors">
                    <h2 className="text-xl font-serif text-brand-burgundy dark:text-brand-tan font-bold">
                        {finance ? 'Editar Movimiento' : 'Nuevo Movimiento'}
                    </h2>
                    <button type="button" onClick={onClose} className="text-gray-400 hover:text-red-500 dark:hover:text-red-400">
                        <FaTimes />
                    </button>
                </div>
                <div className="overflow-y-auto">
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="mb-4">
                            <label className="block text-xs uppercase font-bold text-gray-500 dark:text-gray-400 mb-2 text-center tracking-widest">Tipo de Movimiento</label>
                            <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg w-full">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, tipo: 'ingreso' })}
                                    className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest rounded-md transition-all ${formData.tipo === 'ingreso' ? 'bg-green-500 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}
                                >
                                    Ingreso (+)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, tipo: 'egreso' })}
                                    className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest rounded-md transition-all ${formData.tipo === 'egreso' ? 'bg-red-500 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}
                                >
                                    Egreso (-)
                                </button>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-xs uppercase font-bold text-gray-500 dark:text-gray-400 mb-2 text-center tracking-widest">Método de Pago</label>
                            <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg w-full">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, metodoPago: 'efectivo' })}
                                    className={`flex-1 py-2 text-sm font-bold uppercase tracking-widest rounded-md transition-all ${formData.metodoPago === 'efectivo' ? 'bg-brand-brown-dark text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}
                                >
                                    Efectivo
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, metodoPago: 'billetera' })}
                                    className={`flex-1 py-2 text-sm font-bold uppercase tracking-widest rounded-md transition-all ${formData.metodoPago === 'billetera' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'}`}
                                >
                                    Billetera (MP/Transf)
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs uppercase font-bold text-gray-500 dark:text-gray-400 mb-1">Categoría</label>
                            <input type="text" name="categoria" required value={formData.categoria} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 outline-none focus:border-brand-burgundy dark:focus:border-brand-tan bg-transparent dark:text-white transition-colors" placeholder="Ej: Insumos, Ventas..." />

                            {/* Accesos rápidos para Retiros Personales */}
                            <div className="flex gap-2 mt-2">
                                <button type="button" onClick={() => handleCategoriaRapida('Retiro Mariana')} className="text-[10px] bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-1 rounded border border-gray-200 dark:border-gray-600 transition-colors uppercase font-bold tracking-widest">
                                    Retirar Mariana
                                </button>
                                <button type="button" onClick={() => handleCategoriaRapida('Retiro Damián')} className="text-[10px] bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-1 rounded border border-gray-200 dark:border-gray-600 transition-colors uppercase font-bold tracking-widest">
                                    Retirar Damián
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs uppercase font-bold text-gray-500 dark:text-gray-400 mb-1">Descripción</label>
                            <input type="text" name="descripcion" required value={formData.descripcion} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 outline-none focus:border-brand-burgundy dark:focus:border-brand-tan bg-transparent dark:text-white transition-colors" placeholder="Ej: Resmas A4, Venta Agenda..." />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase font-bold text-gray-500 dark:text-gray-400 mb-1">Monto ($)</label>
                                <input type="number" name="monto" min="0" step="0.01" required value={formData.monto} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 outline-none focus:border-brand-burgundy dark:focus:border-brand-tan bg-transparent text-xl font-bold dark:text-white transition-colors" placeholder="0.00" />
                            </div>
                            <div>
                                <label className="block text-xs uppercase font-bold text-gray-500 dark:text-gray-400 mb-1">Fecha</label>
                                <input type="date" name="fecha" required value={formData.fecha} onChange={handleChange} className="w-full border-b border-gray-300 dark:border-gray-600 p-2 outline-none focus:border-brand-burgundy dark:focus:border-brand-tan bg-transparent dark:text-gray-200 transition-colors" />
                            </div>
                        </div>

                        <div className="pt-6 flex justify-end gap-3">
                            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-bold text-gray-500 dark:text-gray-400 uppercase hover:text-gray-800 dark:hover:text-white">Cancelar</button>
                            <button type="submit" className="px-6 py-2 bg-brand-burgundy dark:bg-brand-tan text-white dark:text-brand-brown-dark text-sm font-bold uppercase rounded shadow hover:bg-brand-brown-dark dark:hover:bg-white transition-colors">Guardar</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
export default FinanceForm;
