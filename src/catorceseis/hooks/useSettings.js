import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

const DEFAULT_PRICING = {
    costPapel: 150,
    costTinta: 25,
    costMaquina: 40,
    
    // Tarifas de impresión preestablecidas por hoja (Papel + Tinta + Servicio)
    rateComunBNSimple: 250,
    rateComunBNDoble: 350,
    rateComunColorSimple: 350,
    rateComunColorDoble: 450,
    rateMatelina: 350,
    rateFotografico: 500,
    rateKraft: 200,
    defaultPaperType: 'comun_bn_simple',

    costTapas: 800,
    bindTier1: 1500,
    bindTier2: 2200,
    bindTier3: 2800,
    costHoraMano: 8000,
    desperdicioPercent: 10,
    globalMargin: 1.6,
    stickerMult: 3
};

export const useSettings = () => {
    const [settings, setSettings] = useState(DEFAULT_PRICING);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const settingsRef = doc(db, 'settings', 'pricing');
        
        // Listen for real-time changes
        const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
            if (docSnap.exists()) {
                setSettings({ ...DEFAULT_PRICING, ...docSnap.data() });
            } else {
                // Initialize if doesn't exist
                setDoc(settingsRef, DEFAULT_PRICING);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const updateSettings = async (newSettings) => {
        try {
            const settingsRef = doc(db, 'settings', 'pricing');
            await setDoc(settingsRef, newSettings, { merge: true });
            return true;
        } catch (error) {
            console.error("Error updating settings:", error);
            return false;
        }
    };

    return { settings, updateSettings, loading };
};
