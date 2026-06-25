import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy, limit, getDocs, startAfter } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';

export const useFinances = () => {
    const [finances, setFinances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const currentMonthStr = new Date().toISOString().substring(0, 7);
    const [selectedMonth, setSelectedMonth] = useState(currentMonthStr); // 'all' or 'YYYY-MM'

    const PAGE_SIZE = 50;

    // Distribution Settings
    const [distribution, setDistribution] = useState(() => {
        const saved = localStorage.getItem('financeDist146');
        return saved ? JSON.parse(saved) : { caja: 50, mariana: 35, damian: 15, boda: 0, servicios: 10 };
    });

    useEffect(() => {
        localStorage.setItem('financeDist146', JSON.stringify(distribution));
    }, [distribution]);

    useEffect(() => {
        const q = query(collection(db, 'finances'), orderBy('fecha', 'desc'), limit(PAGE_SIZE));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setFinances(data);
            if (snapshot.docs.length > 0) setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
            if (snapshot.docs.length < PAGE_SIZE) setHasMore(false);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const loadMore = async () => {
        if (!hasMore || loadingMore || !lastDoc) return;
        setLoadingMore(true);
        try {
            const q = query(collection(db, 'finances'), orderBy('fecha', 'desc'), startAfter(lastDoc), limit(PAGE_SIZE));
            const snap = await getDocs(q);
            if (snap.empty) {
                setHasMore(false);
            } else {
                const newData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                setFinances(prev => [...prev, ...newData]);
                setLastDoc(snap.docs[snap.docs.length - 1]);
                if (snap.docs.length < PAGE_SIZE) setHasMore(false);
            }
        } catch (error) {
            toast.error('Error al cargar históricos');
        } finally {
            setLoadingMore(false);
        }
    };

    const { stats, chartData, filteredFinances } = useMemo(() => {
        const filtered = selectedMonth === 'all'
            ? finances
            : finances.filter(f => f.fecha.startsWith(selectedMonth));

        const getEmptyStats = () => ({
            totalIngresos: 0, totalEgresos: 0, gananciaNeta: 0, caja146: 0, servicios146: 0,
            mariana: 0, damian: 0, boda: 0, marianaGanado: 0, damianGanado: 0, bodaGanado: 0,
            efectivo: 0, billetera: 0
        });

        const newStats = filtered.reduce((acc, mov) => {
            const monto = parseFloat(mov.monto) || 0;
            const esEfectivo = mov.metodoPago === 'efectivo';
            const esBilletera = mov.metodoPago === 'billetera';

            if (mov.tipo === 'ingreso') {
                acc.totalIngresos += monto;
                if (esEfectivo) acc.efectivo += monto;
                if (esBilletera) acc.billetera += monto;

                if (mov.categoria === 'Ajuste Manual') {
                    acc.caja146 += monto;
                } else {
                    const caja = monto * (distribution.caja / 100);
                    acc.caja146 += caja;
                    acc.servicios146 += caja * (distribution.servicios / 100);
                    acc.mariana += monto * (distribution.mariana / 100);
                    acc.marianaGanado += monto * (distribution.mariana / 100);
                    acc.damian += monto * (distribution.damian / 100);
                    acc.damianGanado += monto * (distribution.damian / 100);
                    acc.boda += monto * (distribution.boda / 100);
                    acc.bodaGanado += monto * (distribution.boda / 100);
                }
            } else if (mov.tipo === 'egreso') {
                acc.totalEgresos += monto;
                if (esEfectivo) acc.efectivo -= monto;
                if (esBilletera) acc.billetera -= monto;
                if (mov.categoria === 'Retiro Mariana') acc.mariana -= monto;
                else if (mov.categoria === 'Retiro Damián') acc.damian -= monto;
                else if (mov.categoria === 'Fondo Boda') acc.boda -= monto;
                else acc.caja146 -= monto;
            }
            return acc;
        }, getEmptyStats());

        newStats.gananciaNeta = newStats.totalIngresos - newStats.totalEgresos;

        const monthGroups = {};
        finances.forEach(mov => {
            const monthStr = mov.fecha.substring(0, 7);
            if (!monthGroups[monthStr]) monthGroups[monthStr] = { Ingresos: 0, Egresos: 0, rawName: monthStr };
            if (mov.tipo === 'ingreso') monthGroups[monthStr].Ingresos += parseFloat(mov.monto) || 0;
            else monthGroups[monthStr].Egresos += parseFloat(mov.monto) || 0;
        });

        const formattedChartData = Object.values(monthGroups)
            .sort((a, b) => a.rawName.localeCompare(b.rawName))
            .slice(-6)
            .map(item => ({
                name: item.rawName.split('-').reverse().join('/'),
                Ingresos: item.Ingresos,
                Egresos: item.Egresos
            }));

        return { stats: newStats, chartData: formattedChartData, filteredFinances: filtered };
    }, [finances, selectedMonth, distribution]);

    const addFinance = async (data) => {
        try {
            await addDoc(collection(db, 'finances'), { ...data, createdAt: serverTimestamp() });
            toast.success('Movimiento registrado');
            return true;
        } catch (error) {
            toast.error('Error al registrar');
            return false;
        }
    };

    const deleteFinance = async (id) => {
        if (window.confirm('¿Eliminar este movimiento?')) {
            try {
                await deleteDoc(doc(db, 'finances', id));
                toast.success('Movimiento eliminado');
                return true;
            } catch (error) {
                toast.error('Error al eliminar');
                return false;
            }
        }
        return false;
    };

    const updateFinance = async (id, data) => {
        try {
            await updateDoc(doc(db, 'finances', id), data);
            toast.success('Registro actualizado');
            return true;
        } catch (error) {
            toast.error('Error al actualizar');
            return false;
        }
    };

    return {
        finances, filteredFinances, loading, stats, chartData,
        selectedMonth, setSelectedMonth, distribution, setDistribution,
        addFinance, updateFinance, deleteFinance,
        hasMore, loadingMore, loadMore
    };
};
