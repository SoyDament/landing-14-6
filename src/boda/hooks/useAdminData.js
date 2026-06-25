import { useState, useEffect } from 'react';
import { collection, onSnapshot, deleteDoc, doc, query, limit, getCountFromServer, orderBy, getDocs, startAfter, updateDoc, addDoc, setDoc, serverTimestamp, where, increment } from 'firebase/firestore';
import { ref as storageRef, deleteObject } from 'firebase/storage';
import { db, storage, auth } from '../../firebase';
import { toast } from 'sonner';

export const useAdminData = () => {
    const [stats, setStats] = useState({ confirmados: 0, canciones: 0, fotos: 0, mensajes: 0 });
    
    // Lists and Pagination State
    const [rsvps, setRsvps] = useState([]);
    const [music, setMusic] = useState([]);
    const [photos, setPhotos] = useState([]);
    const [messages, setMessages] = useState([]);
    const [playlist, setPlaylist] = useState([]);

    const [lastDocs, setLastDocs] = useState({}); // Stores the last visible doc for each collection
    const [hasMore, setHasMore] = useState({ rsvps: true, music: true, photos: true, messages: true, playlist: true });
    const [loadingMore, setLoadingMore] = useState({});

    const PAGE_SIZE = 50;

    useEffect(() => {
        // Core real-time listeners for the FIRST page (50 items)
        const collections = [
            { name: 'rsvps', path: 'rsvps', setState: setRsvps },
            { name: 'music', path: 'music_requests', setState: setMusic },
            { name: 'photos', path: 'partyPhotos', setState: setPhotos },
            { name: 'messages', path: 'live_messages', setState: setMessages },
            { name: 'playlist', path: 'playlist_fiesta', setState: setPlaylist }
        ];

        const unsubs = collections.map(col => {
            const orderField = col.path === 'live_messages' ? 'timestamp' : 'createdAt';
            const q = query(collection(db, col.path), orderBy(orderField, 'desc'), limit(PAGE_SIZE));
            return onSnapshot(q, (snap) => {
                col.setState(snap.docs.map(d => ({ id: d.id, ...d.data() })));
                if (snap.docs.length > 0) {
                    setLastDocs(prev => ({ ...prev, [col.name]: snap.docs[snap.docs.length - 1] }));
                }
                if (snap.docs.length < PAGE_SIZE) {
                    setHasMore(prev => ({ ...prev, [col.name]: false }));
                }
            });
        });

        fetchCounts();

        return () => unsubs.forEach(unsub => unsub());
    }, []);

    const fetchCounts = async () => {
        try {
            const [rsvpCount, musicCount, photosCount, messagesCount, playlistCount] = await Promise.all([
                getCountFromServer(collection(db, 'rsvps')),
                getCountFromServer(collection(db, 'music_requests')),
                getCountFromServer(collection(db, 'partyPhotos')),
                getCountFromServer(collection(db, 'live_messages')),
                getCountFromServer(collection(db, 'playlist_fiesta'))
            ]);

            setStats({
                confirmados: rsvpCount.data().count,
                canciones: musicCount.data().count,
                fotos: photosCount.data().count,
                mensajes: messagesCount.data().count,
                playlist: playlistCount.data().count
            });
        } catch (error) {
            console.error("Error stats:", error);
        }
    };

    const loadMore = async (colKey) => {
        if (!hasMore[colKey] || loadingMore[colKey]) return;
        
        setLoadingMore(prev => ({ ...prev, [colKey]: true }));
        const paths = { rsvps: 'rsvps', music: 'music_requests', photos: 'partyPhotos', messages: 'live_messages', playlist: 'playlist_fiesta' };
        const setStates = { rsvps: setRsvps, music: setMusic, photos: setPhotos, messages: setMessages, playlist: setPlaylist };
        
        try {
            const lastDoc = lastDocs[colKey];
            const q = query(
                collection(db, paths[colKey]), 
                orderBy('createdAt', 'desc'), 
                startAfter(lastDoc), 
                limit(PAGE_SIZE)
            );
            
            const snap = await getDocs(q);
            if (snap.empty) {
                setHasMore(prev => ({ ...prev, [colKey]: false }));
            } else {
                const newData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                setStates[colKey](prev => [...prev, ...newData]);
                setLastDocs(prev => ({ ...prev, [colKey]: snap.docs[snap.docs.length - 1] }));
                if (snap.docs.length < PAGE_SIZE) {
                    setHasMore(prev => ({ ...prev, [colKey]: false }));
                }
            }
        } catch (error) {
            toast.error('Error al cargar más datos.');
            console.error(error);
        } finally {
            setLoadingMore(prev => ({ ...prev, [colKey]: false }));
        }
    };

    const ADMIN_EMAILS = [
        'damiangcarballo@gmail.com',
        'somoscatorceseis@gmail.com',
        'dobalmarian@gmail.com',
        'marianadobal@gmail.com'
    ];

    const deleteItem = async (collectionName, id, itemData = null) => {
        const user = auth.currentUser;
        if (!user) {
            alert(`Iniciá sesión para realizar esta acción.`);
            return false;
        }

        // OPTIMISTIC UI: Remove from local state immediately
        const setStates = { 
            rsvps: setRsvps, 
            music_requests: setMusic, 
            partyPhotos: setPhotos, 
            live_messages: setMessages, 
            playlist_fiesta: setPlaylist 
        };
        
        if (setStates[collectionName]) {
            setStates[collectionName](prev => prev.filter(item => item.id !== id));
        }
        
        try {
            // 1. Borrado de Storage (si es una foto)
            if (collectionName === 'partyPhotos' && itemData) {
                let fullPath = itemData.storagePath;
                if (fullPath) {
                    try {
                        await deleteObject(storageRef(storage, fullPath));
                    } catch (e) { console.warn("Storage delete failed", e); }
                }
            }

            // 2. Borrar de Firestore
            await deleteDoc(doc(db, collectionName, id));
            fetchCounts();
            return true;
        } catch (error) {
            console.error("Error al eliminar:", error);
            toast.error('Error al eliminar definitivamente');
            return false;
        }
    };

    const updateItem = async (collectionName, id, newData) => {
        try {
            await updateDoc(doc(db, collectionName, id), {
                ...newData,
                updatedAt: serverTimestamp()
            });
            return true;
        } catch (error) {
            console.error("Error updating:", error);
            toast.error('Error al actualizar');
            return false;
        }
    };

    const addItem = async (collectionName, data) => {
        try {
            const docRef = await addDoc(collection(db, collectionName), {
                ...data,
                createdAt: serverTimestamp()
            });
            fetchCounts();
            return docRef.id;
        } catch (error) {
            console.error("Error adding:", error);
            toast.error('Error al agregar');
            return null;
        }
    };

    const migrateToPlaylist = async (musicRequestId, songData) => {
        try {
            // 1. Agregar a la playlist oficial
            await addDoc(collection(db, 'playlist_fiesta'), {
                title: songData.title,
                artist: songData.artist || '',
                videoId: songData.videoId || '',
                thumbnail: songData.thumbnail || '',
                requestedBy: songData.requestedBy || 'Invitado',
                createdAt: serverTimestamp()
            });

            // 2. Borrar de sugerencias
            await deleteDoc(doc(db, 'music_requests', musicRequestId));
            
            toast.success('Migrada a la playlist oficial');
            fetchCounts();
            return true;
        } catch (error) {
            console.error("Error migrating:", error);
            toast.error('Error al migrar');
            return false;
        }
    };

    const migrateAll = async () => {
        if (!window.confirm('¿Seguro querés migrar TODAS las sugerencias a la playlist oficial?')) return;
        const toastId = toast.loading('Migrando todas...');
        try {
            for (const song of music) {
                await migrateToPlaylist(song.id, song);
            }
            toast.success('¡Todas las canciones migradas!', { id: toastId });
        } catch (error) {
            toast.error('Error en migración masiva', { id: toastId });
        }
    };

    const clearDuplicates = async () => {
        const toastId = toast.loading('Buscando duplicados...');
        try {
            const seen = new Set();
            const toDelete = [];
            
            playlist.forEach(song => {
                // IGNORAR canciones manuales para no borrarlas por accidente
                if (song.videoId === 'manual') return; 

                if (seen.has(song.videoId)) {
                    toDelete.push(song.id);
                } else {
                    seen.add(song.videoId);
                }
            });

            for (const id of toDelete) {
                await deleteDoc(doc(db, 'playlist_fiesta', id));
            }
            
            toast.success(`Se eliminaron ${toDelete.length} duplicados exactos de YouTube`, { id: toastId });
            fetchCounts();
        } catch (error) {
            toast.error('Error al limpiar duplicados', { id: toastId });
        }
    };

    const updateConfig = async (newData) => {
        try {
            await setDoc(doc(db, 'settings', 'wedding_config'), newData);
            toast.success('Configuración global actualizada');
            return true;
        } catch (error) {
            console.error("Error updating config:", error);
            toast.error('Error de permisos al actualizar configuración');
            return false;
        }
    };

    return {
        stats, rsvps, music, photos, messages, playlist,
        hasMore, loadingMore, loadMore,
        deleteItem, updateItem, addItem, migrateToPlaylist,
        migrateAll, clearDuplicates, updateConfig
    };
};
