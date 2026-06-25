import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';

export const useWeddingConfig = () => {
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsub = onSnapshot(doc(db, 'settings', 'wedding_config'), (snap) => {
            if (snap.exists()) {
                setConfig(snap.data());
            }
            setLoading(false);
        });
        return () => unsub();
    }, []);

    return { config, loading };
};
