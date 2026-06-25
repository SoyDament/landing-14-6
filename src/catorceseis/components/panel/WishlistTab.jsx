import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy, limit, startAfter, getDocs } from 'firebase/firestore';
import { db } from '../../../firebase';
import { FaHeart, FaPlus, FaTrash, FaExternalLinkAlt, FaShoppingCart, FaPencilAlt, FaChevronDown } from 'react-icons/fa';
import { toast } from 'sonner';

const WishlistTab = () => {
    const [wishes, setWishes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    // Form states
    const [isCreating, setIsCreating] = useState(false);
    const [newItem, setNewItem] = useState({ title: '', url: '', imageUrl: '', price: '', notes: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const PAGE_SIZE = 20;

    useEffect(() => {
        const q = query(collection(db, 'wishlist'), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setWishes(data);
            if (snapshot.docs.length > 0) setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
            if (snapshot.docs.length < PAGE_SIZE) setHasMore(false);
            setLoading(false);
        }, (error) => {
            console.error('Error fetching wishlist:', error);
            setLoading(false);
            toast.error('Error al cargar la lista de deseos.');
        });
        return () => unsubscribe();
    }, []);

    const loadMore = async () => {
        if (!hasMore || loadingMore || !lastDoc) return;
        setLoadingMore(true);
        try {
            const q = query(collection(db, 'wishlist'), orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(PAGE_SIZE));
            const snap = await getDocs(q);
            if (snap.empty) {
                setHasMore(false);
            } else {
                const newData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                setWishes(prev => [...prev, ...newData]);
                setLastDoc(snap.docs[snap.docs.length - 1]);
                if (snap.docs.length < PAGE_SIZE) setHasMore(false);
            }
        } catch (error) {
            toast.error('Error al cargar más deseos.');
        } finally {
            setLoadingMore(false);
        }
    };

    const fetchMLThumbnail = async (url) => {
        if (!url.includes('mercadolibre.com.ar')) return null;
        const match = url.match(/MLA-?(\d+)/);
        if (!match) return null;
        const itemId = `MLA${match[1]}`;
        try {
            const res = await fetch(`https://api.mercadolibre.com/items/${itemId}`);
            if (!res.ok) throw new Error('API Error');
            const data = await res.json();
            return data.pictures?.[0]?.secure_url || data.thumbnail?.replace('http://', 'https://') || null;
        } catch (e) {
            console.warn("API de ML no disponible.");
            return null;
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!newItem.title.trim()) return;
        setIsSubmitting(true);
        try {
            if (editingId) {
                await updateDoc(doc(db, 'wishlist', editingId), { ...newItem, updatedAt: serverTimestamp() });
                toast.success('Ítem actualizado');
            } else {
                await addDoc(collection(db, 'wishlist'), { ...newItem, createdAt: serverTimestamp(), purchased: false });
                toast.success('Añadido a la lista');
            }
            handleCloseForm();
        } catch (error) {
            toast.error('Error al guardar');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (wish) => {
        setNewItem({ title: wish.title || '', url: wish.url || '', imageUrl: wish.imageUrl || '', price: wish.price || '', notes: wish.notes || '' });
        setEditingId(wish.id);
        setIsCreating(true);
    };

    const handleCloseForm = () => {
        setIsCreating(false);
        setEditingId(null);
        setNewItem({ title: '', url: '', imageUrl: '', price: '', notes: '' });
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Eliminar este ítem?')) {
            try {
                await deleteDoc(doc(db, 'wishlist', id));
                toast.success('Eliminado');
            } catch (error) {
                toast.error('Error al eliminar');
            }
        }
    };

    const togglePurchased = async (id, currentStatus) => {
        try {
            await updateDoc(doc(db, 'wishlist', id), { purchased: !currentStatus, purchasedAt: !currentStatus ? serverTimestamp() : null });
            toast.info(!currentStatus ? 'Registrado como comprado' : 'Movido a pendientes');
        } catch (error) {
            toast.error('Error al actualizar estado');
        }
    };

    if (loading) return <div className="text-center py-20 animate-pulse font-bold text-gray-400">Cargando lista de deseos...</div>;

    const pendingWishes = wishes.filter(w => !w.purchased);
    const purchasedWishes = wishes.filter(w => w.purchased);

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-32">
            <div className="flex justify-between items-end gap-4">
                <div>
                    <h2 className="text-2xl font-black text-brand-brown-dark dark:text-white uppercase tracking-tight flex items-center gap-2">
                        <FaShoppingCart className="text-brand-burgundy dark:text-brand-tan" />
                        Lista de Compras
                    </h2>
                </div>
                {!isCreating && (
                    <button onClick={() => setIsCreating(true)} className="bg-brand-burgundy text-white px-5 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] flex items-center gap-2 shadow-lg"><FaPlus /> Nuevo Ítem</button>
                )}
            </div>

            {isCreating && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-brand-tan/30 animate-in slide-in-from-top-4 duration-300">
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" required value={newItem.title} onChange={e => setNewItem({ ...newItem, title: e.target.value })} placeholder="Producto *" className="bg-gray-50 dark:bg-gray-900 border rounded-xl px-4 py-3 text-sm outline-none dark:text-white" />
                            <input type="number" value={newItem.price} onChange={e => setNewItem({ ...newItem, price: e.target.value })} placeholder="Precio Est." className="bg-gray-50 dark:bg-gray-900 border rounded-xl px-4 py-3 text-sm outline-none dark:text-white" />
                        </div>
                        <input type="url" value={newItem.url} onChange={e => setNewItem(prev => ({ ...prev, url: e.target.value }))} onBlur={async () => { if (newItem.url.includes('mercadolibre.com.ar')) { const thumb = await fetchMLThumbnail(newItem.url); if (thumb) setNewItem(prev => ({ ...prev, imageUrl: thumb })); } }} placeholder="Link a Mercado Libre..." className="w-full bg-gray-50 dark:bg-gray-900 border rounded-xl px-4 py-3 text-sm outline-none dark:text-white" />
                        <textarea rows="2" value={newItem.notes} onChange={e => setNewItem({ ...newItem, notes: e.target.value })} placeholder="Notas..." className="w-full bg-gray-50 dark:bg-gray-900 border rounded-xl px-4 py-3 text-sm outline-none dark:text-white resize-none" />
                        <div className="flex gap-3">
                            <button type="submit" disabled={isSubmitting} className="flex-1 bg-brand-brown-dark dark:bg-brand-tan text-white dark:text-brand-brown-dark rounded-xl py-3 font-bold uppercase text-[10px] tracking-widest">{isSubmitting ? 'Guardando...' : 'Guardar'}</button>
                            <button type="button" onClick={handleCloseForm} className="px-6 bg-gray-100 dark:bg-gray-700 text-gray-500 rounded-xl py-3 text-[10px] font-bold uppercase">Cancelar</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                <h3 className="text-[10px] uppercase font-black text-gray-400 border-b border-gray-100 pb-2">Pendientes ({pendingWishes.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingWishes.map(wish => (
                        <div key={wish.id} className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-brand-tan/10 flex flex-col justify-between">
                            <div className="flex justify-between items-start gap-2">
                                <h4 className="font-bold text-gray-800 dark:text-white leading-tight">{wish.title}</h4>
                                <div className="flex gap-1">
                                    <button onClick={() => handleEdit(wish)} className="p-1.5 text-gray-400 hover:text-brand-burgundy"><FaPencilAlt size={12} /></button>
                                    <button onClick={() => handleDelete(wish.id)} className="p-1.5 text-gray-300 hover:text-red-500"><FaTrash size={12} /></button>
                                </div>
                            </div>
                            <div className="flex gap-4 mt-4">
                                {wish.imageUrl && <img src={wish.imageUrl} alt="img" className="size-16 rounded-xl object-contain bg-gray-50" />}
                                <div className="flex flex-col justify-center">
                                    <span className="font-black text-lg text-brand-brown-dark dark:text-brand-tan">{wish.price ? `$${parseFloat(wish.price).toLocaleString()}` : '$ ---'}</span>
                                    {wish.url && <a href={wish.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-400 font-bold uppercase flex items-center gap-1 mt-1">Ver Link <FaExternalLinkAlt size={8}/></a>}
                                </div>
                            </div>
                            <button onClick={() => togglePurchased(wish.id, wish.purchased)} className="mt-4 pt-4 border-t border-gray-50 dark:border-gray-700 text-[9px] font-black uppercase text-brand-burgundy dark:text-brand-tan flex items-center justify-end gap-2">Registrar Compra <FaHeart /></button>
                        </div>
                    ))}
                </div>
            </div>

            {hasMore && (
                <div className="text-center py-4">
                    <button onClick={loadMore} disabled={loadingMore} className="text-[10px] font-black uppercase tracking-widest text-brand-tan hover:text-brand-brown-dark transition-colors inline-flex items-center gap-2">
                        {loadingMore ? 'Cargando...' : <><FaChevronDown /> Cargar más deseos antiguos</>}
                    </button>
                </div>
            )}

            {purchasedWishes.length > 0 && (
                <div className="space-y-4 pt-8 opacity-50">
                    <h3 className="text-[10px] uppercase font-black text-gray-400 border-b border-gray-100 pb-2">Ya Comprados</h3>
                    <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl divide-y divide-gray-50">
                        {purchasedWishes.map(wish => (
                            <div key={wish.id} className="p-3 flex justify-between items-center px-4">
                                <span className="text-xs font-medium text-gray-500 line-through">{wish.title}</span>
                                <button onClick={() => togglePurchased(wish.id, true)} className="text-[8px] font-bold text-gray-300 hover:text-brand-burgundy uppercase">Restaurar</button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default WishlistTab;
