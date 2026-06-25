import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, limit, startAfter, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';

export const useInventory = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const PAGE_SIZE = 50;

    useEffect(() => {
        const q = query(collection(db, 'inventory'), orderBy('categoria', 'asc'), limit(PAGE_SIZE));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const inventoryData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setItems(inventoryData);
            if (snapshot.docs.length > 0) setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
            if (snapshot.docs.length < PAGE_SIZE) setHasMore(false);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching inventory:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const loadMore = async () => {
        if (!hasMore || loadingMore || !lastDoc) return;
        setLoadingMore(true);
        try {
            const q = query(collection(db, 'inventory'), orderBy('categoria', 'asc'), startAfter(lastDoc), limit(PAGE_SIZE));
            const snap = await getDocs(q);
            if (snap.empty) {
                setHasMore(false);
            } else {
                const newData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                setItems(prev => [...prev, ...newData]);
                setLastDoc(snap.docs[snap.docs.length - 1]);
                if (snap.docs.length < PAGE_SIZE) setHasMore(false);
            }
        } catch (error) {
            toast.error('Error al cargar más precios.');
        } finally {
            setLoadingMore(false);
        }
    };

    const addItem = async (itemData) => {
        try {
            await addDoc(collection(db, 'inventory'), {
                ...itemData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            toast.success('Producto añadido al inventario');
            return { success: true };
        } catch (error) {
            toast.error('Error al añadir producto');
            return { success: false, error };
        }
    };

    const updateItem = async (id, itemData) => {
        try {
            const itemRef = doc(db, 'inventory', id);
            await updateDoc(itemRef, {
                ...itemData,
                updatedAt: serverTimestamp()
            });
            toast.success('Precio actualizado correctamente');
            return { success: true };
        } catch (error) {
            toast.error('Error al actualizar precio');
            return { success: false, error };
        }
    };

    const deleteItem = async (id) => {
        try {
            await deleteDoc(doc(db, 'inventory', id));
            toast.success('Producto eliminado del inventario');
            return { success: true };
        } catch (error) {
            toast.error('Error al eliminar');
            return { success: false, error };
        }
    };

    return {
        items,
        loading,
        addItem,
        updateItem,
        deleteItem,
        hasMore,
        loadingMore,
        loadMore
    };
};
