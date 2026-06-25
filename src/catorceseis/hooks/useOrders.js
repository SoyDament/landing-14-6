import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy, getDocs, limit, startAfter } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';

export const useOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const [stats, setStats] = useState({
        pending: 0,
        production: 0,
        ready: 0,
        delivered: 0,
        totalBilled: 0,
        totalCollected: 0,
        totalPending: 0
    });

    const PAGE_SIZE = 50;

    useEffect(() => {
        const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setOrders(data);
            
            if (snapshot.docs.length > 0) {
                setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
            }
            if (snapshot.docs.length < PAGE_SIZE) {
                setHasMore(false);
            }

            // Calculate stats based on ALL data visible so far (or we could fetch global stats if needed)
            const newStats = data.reduce((acc, order) => {
                if (order.estado === 'pendiente') acc.pending++;
                else if (order.estado === 'produccion') acc.production++;
                else if (order.estado === 'listo') acc.ready++;
                else if (order.estado === 'entregado') acc.delivered++;

                const price = parseFloat(order.precioTotal) || 0;
                const deposit = parseFloat(order.sena) || 0;
                const balance = price - deposit;

                acc.totalBilled += price;
                acc.totalCollected += deposit;
                if (order.estado !== 'entregado') {
                    acc.totalPending += balance;
                } else {
                    acc.totalCollected += balance;
                }
                return acc;
            }, {
                pending: 0, production: 0, ready: 0, delivered: 0,
                totalBilled: 0, totalCollected: 0, totalPending: 0
            });

            setStats(newStats);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const loadMore = async () => {
        if (!hasMore || loadingMore || !lastDoc) return;
        setLoadingMore(true);
        try {
            const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(PAGE_SIZE));
            const snap = await getDocs(q);
            if (snap.empty) {
                setHasMore(false);
            } else {
                const newData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                setOrders(prev => [...prev, ...newData]);
                setLastDoc(snap.docs[snap.docs.length - 1]);
                if (snap.docs.length < PAGE_SIZE) setHasMore(false);
            }
        } catch (error) {
            toast.error('Error al cargar históricos');
        } finally {
            setLoadingMore(false);
        }
    };

    const addOrder = async (orderData) => {
        try {
            let nextOrderNumber = 1000;
            const qHighest = query(collection(db, 'orders'), orderBy('orderNumber', 'desc'), limit(1));
            const highestSnap = await getDocs(qHighest);
            if (!highestSnap.empty && highestSnap.docs[0].data().orderNumber) {
                nextOrderNumber = highestSnap.docs[0].data().orderNumber + 1;
            }

            await addDoc(collection(db, 'orders'), {
                ...orderData,
                orderNumber: nextOrderNumber,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            toast.success('Pedido registrado con éxito');
            return true;
        } catch (error) {
            toast.error('Error al registrar pedido');
            return false;
        }
    };

    const updateOrder = async (id, data) => {
        try {
            await updateDoc(doc(db, 'orders', id), {
                ...data,
                updatedAt: serverTimestamp()
            });
            toast.success('Pedido actualizado');
            return true;
        } catch (error) {
            toast.error('Error al actualizar pedido');
            return false;
        }
    };

    const deleteOrder = async (id) => {
        if (window.confirm('¿Seguro quieres eliminar este pedido?')) {
            try {
                await deleteDoc(doc(db, 'orders', id));
                toast.success('Pedido eliminado');
                return true;
            } catch (error) {
                toast.error('Error al eliminar pedido');
                return false;
            }
        }
        return false;
    };

    const getCalendarLink = (order) => {
        const text = encodeURIComponent(`Entrega 14,6: ${order.cliente} - ${order.producto}`);
        const details = encodeURIComponent(`Cliente: ${order.cliente}\nTel: ${order.telefono}\nProducto: ${order.producto}\n${order.descripcion}`);
        const [year, month, day] = order.fechaEntrega.split('-');
        const dateStr = order.fechaEntrega.replace(/-/g, '');
        const nextDay = new Date(year, month - 1, day);
        nextDay.setDate(nextDay.getDate() + 1);
        const endDateStr = nextDay.toISOString().split('T')[0].replace(/-/g, '');
        return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&details=${details}&dates=${dateStr}/${endDateStr}`;
    };

    return {
        orders, loading, stats, hasMore, loadingMore, loadMore,
        addOrder, updateOrder, deleteOrder, getCalendarLink
    };
};
