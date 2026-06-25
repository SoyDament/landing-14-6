import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, query, orderBy } from 'firebase/firestore';

export const useBijouterie = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, 'bijouterie_items'), orderBy('nombre', 'asc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setItems(data);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const addItem = async (item) => {
        try {
            await addDoc(collection(db, 'bijouterie_items'), {
                ...item,
                createdAt: new Date()
            });
            return true;
        } catch (error) {
            console.error("Error adding bijouterie item:", error);
            return false;
        }
    };

    const deleteItem = async (id) => {
        try {
            await deleteDoc(doc(db, 'bijouterie_items', id));
            return true;
        } catch (error) {
            console.error("Error deleting bijouterie item:", error);
            return false;
        }
    };

    const updateItem = async (id, data) => {
        try {
            await updateDoc(doc(db, 'bijouterie_items', id), data);
            return true;
        } catch (error) {
            console.error("Error updating bijouterie item:", error);
            return false;
        }
    };

    return { items, loading, addItem, deleteItem, updateItem };
};
