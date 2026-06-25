import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy, limit, getDocs, startAfter } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';

export const useGuests = () => {
    const [guests, setGuests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const [stats, setStats] = useState({
        total: 0, confirmed: 0, declined: 0, pending: 0
    });

    const PAGE_SIZE = 1000; // Load all guests to calculate accurate stats

    useEffect(() => {
        const q = query(collection(db, 'guests_whitelist'), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setGuests(data);
            if (snapshot.docs.length > 0) setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
            if (snapshot.docs.length < PAGE_SIZE) setHasMore(false);

            // Calculate basic stats (Note: For massive lists, stats should probably be pre-calculated/saved in a doc)
            const newStats = data.reduce((acc, guest) => {
                acc.total++;
                if (guest.status === 'confirmed') {
                    acc.confirmed++;
                } else if (guest.status === 'declined') {
                    acc.declined++;
                } else {
                    acc.pending++;
                }
                return acc;
            }, { total: 0, confirmed: 0, declined: 0, pending: 0 });

            setStats(newStats);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const loadMore = async () => {
        if (!hasMore || loadingMore || !lastDoc) return;
        setLoadingMore(true);
        try {
            const q = query(collection(db, 'guests_whitelist'), orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(PAGE_SIZE));
            const snap = await getDocs(q);
            if (snap.empty) {
                setHasMore(false);
            } else {
                const newData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                setGuests(prev => [...prev, ...newData]);
                setLastDoc(snap.docs[snap.docs.length - 1]);
                if (snap.docs.length < PAGE_SIZE) setHasMore(false);
            }
        } catch (error) {
            toast.error('Error al cargar más invitados.');
        } finally {
            setLoadingMore(false);
        }
    };

    const addGuest = async (fullName, allowedGuests = 1, family = '') => {
        try {
            await addDoc(collection(db, 'guests_whitelist'), {
                fullName, familyName: family, allowedGuests: parseInt(allowedGuests) || 1,
                priority: 0, status: 'pending', createdAt: serverTimestamp()
            });
            toast.success('Invitado añadido');
            return true;
        } catch (error) {
            toast.error('Error al añadir');
            return false;
        }
    };

    const updateGuest = async (id, data) => {
        try {
            await updateDoc(doc(db, 'guests_whitelist', id), { ...data, updatedAt: serverTimestamp() });
            toast.success('Invitado actualizado');
            return true;
        } catch (error) {
            toast.error('Error al actualizar');
            return false;
        }
    };

    const deleteGuest = async (id) => {
        if (window.confirm('¿Eliminar invitado definitivamente?')) {
            try {
                await deleteDoc(doc(db, 'guests_whitelist', id));
                toast.success('Invitado eliminado');
                return true;
            } catch (error) {
                toast.error('Error al eliminar');
                return false;
            }
        }
        return false;
    };

    return {
        guests, loading, stats, addGuest, updateGuest, deleteGuest,
        hasMore, loadingMore, loadMore
    };
};
