import React, { useState, useEffect, useRef, memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import imageCompression from 'browser-image-compression';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, getDoc, updateDoc, limit, startAfter, getDocs, increment, where, getCountFromServer } from 'firebase/firestore';
import { storage, db, auth } from '../../../firebase';


const ADMIN_EMAILS = [
    'damiangcarballo@gmail.com',
    'somoscatorceseis@gmail.com',
    'dobalmarian@gmail.com',
    'marianadobal@gmail.com'
];

// Componente Skeleton para carga perezosa visual
const PhotoSkeleton = () => (
    <div className="relative overflow-hidden rounded-xl w-full aspect-[3/4] bg-white/5 animate-pulse">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
    </div>
);

// Componente Memoizado para máximo rendimiento en scroll
const PhotoCard = memo(({ photo, isLiked, onLikeToggle, onClick }) => {
    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "100px" }}
            onClick={() => onClick(photo)}
            className="relative group overflow-hidden rounded-xl inline-block w-full break-inside-avoid shadow-lg bg-white/5 min-h-[150px] cursor-pointer"
        >
            {photo.type === 'video' ? (
                <video 
                    src={photo.url} 
                    className="w-full h-auto object-cover" 
                    muted 
                    loop 
                    playsInline
                    onMouseEnter={(e) => e.target.play()} 
                    onMouseLeave={(e) => e.target.pause()}
                />
            ) : (
                <img 
                    src={photo.url} 
                    alt="Party moment" 
                    className="w-full h-auto object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                    loading="lazy"
                    decoding="async"
                />
            )}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                <div className="flex justify-between items-end gap-2">
                    <div className="min-w-0 flex-1">
                        <span className="font-sans text-[9px] font-bold tracking-widest text-white/70 uppercase">
                            {photo.type === 'video' ? 'VIDEO POR' : 'FOTO POR'}
                        </span>
                        <p className="font-sans text-xs text-white font-medium truncate">{photo.author}</p>
                    </div>
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            onLikeToggle(photo.id);
                        }}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all duration-300 pointer-events-auto active:scale-75 select-none shrink-0 ${
                            isLiked 
                                ? 'bg-red-500/20 border-red-500/40 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.3)]' 
                                : 'bg-black/40 backdrop-blur-sm border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <motion.span 
                            animate={{ scale: isLiked ? [1, 1.4, 1.1, 1] : 1 }}
                            transition={{ duration: 0.3 }}
                            className="material-symbols-outlined text-xs flex items-center justify-center"
                            style={{ fontVariationSettings: isLiked ? "'FILL' 1" : "'FILL' 0" }}
                        >
                            favorite
                        </motion.span>
                        <span className="font-sans text-[10px] font-bold leading-none">{photo.likes || 0}</span>
                    </button>
                </div>
            </div>
        </motion.div>
    );
});

const PartyPhotos = ({ guestName, onLightboxStateChange }) => {
    const [activeCategory, setActiveCategory] = useState('fiesta');
    const [photos, setPhotos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [backupUrl, setBackupUrl] = useState('');
    const [totalCount, setTotalCount] = useState(0);

    // Notify parent of lightbox state changes and lock body scroll
    useEffect(() => {
        if (onLightboxStateChange) {
            onLightboxStateChange(!!selectedPhoto);
        }
        if (selectedPhoto) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            if (onLightboxStateChange) {
                onLightboxStateChange(false);
            }
            document.body.style.overflow = '';
        };
    }, [selectedPhoto, onLightboxStateChange]);

    const fetchTotalCount = async () => {
        try {
            const q = query(
                collection(db, 'partyPhotos'),
                where('category', '==', activeCategory)
            );
            const snapshot = await getCountFromServer(q);
            setTotalCount(snapshot.data().count);
        } catch (error) {
            console.error("Error fetching total count:", error);
        }
    };

    useEffect(() => {
        fetchTotalCount();
    }, [activeCategory]);
    
    // Estado local para recordar las fotos que el usuario marcó con Like
    const [likedPhotoIds, setLikedPhotoIds] = useState([]);

    // Cargar likes iniciales desde localStorage
    useEffect(() => {
        try {
            const saved = localStorage.getItem('party_liked_photos');
            if (saved) {
                setLikedPhotoIds(JSON.parse(saved));
            }
        } catch (error) {
            console.error("Error loading liked photos from localStorage:", error);
        }
    }, []);

    // Función para manejar el like/unlike
    const handleLikeToggle = async (photoId) => {
        if (!photoId) return;

        const wasLiked = likedPhotoIds.includes(photoId);
        let updatedLikes;

        if (wasLiked) {
            updatedLikes = likedPhotoIds.filter(id => id !== photoId);
        } else {
            updatedLikes = [...likedPhotoIds, photoId];
        }

        // 1. Actualización optimista del estado local de likes de usuario y contador en fotos
        setLikedPhotoIds(updatedLikes);
        setPhotos(prevPhotos => prevPhotos.map(p => {
            if (p.id === photoId) {
                return {
                    ...p,
                    likes: Math.max(0, (p.likes || 0) + (wasLiked ? -1 : 1))
                };
            }
            return p;
        }));

        try {
            localStorage.setItem('party_liked_photos', JSON.stringify(updatedLikes));
        } catch (err) {
            console.error("Error saving liked photos to localStorage:", err);
        }

        // 2. Actualización en Firestore con increment
        try {
            const photoRef = doc(db, 'partyPhotos', photoId);
            await updateDoc(photoRef, {
                likes: increment(wasLiked ? -1 : 1)
            });
        } catch (error) {
            console.error("Error updating photo likes in Firestore:", error);
            // Revertir estado local en caso de error
            setLikedPhotoIds(likedPhotoIds);
            setPhotos(prevPhotos => prevPhotos.map(p => {
                if (p.id === photoId) {
                    return {
                        ...p,
                        likes: Math.max(0, (p.likes || 0) + (wasLiked ? 1 : -1))
                    };
                }
                return p;
            }));
            try {
                localStorage.setItem('party_liked_photos', JSON.stringify(likedPhotoIds));
            } catch (err) {}
            toast.error("No se pudo registrar tu reacción.");
        }
    };
    
    const photoInputRef = useRef(null);
    const videoInputRef = useRef(null);
    const galleryInputRef = useRef(null);
    const sentinelRef = useRef(null);

    const [isFetchingMore, setIsFetchingMore] = useState(false);

    // Carga inicial de fotos (Paginada por Categoría)
    useEffect(() => {
        setIsLoading(true);
        setPhotos([]);
        setLastDoc(null);
        setHasMore(true);

        const firstBatch = query(
            collection(db, 'partyPhotos'), 
            where('category', '==', activeCategory),
            orderBy('createdAt', 'desc'), 
            limit(12)
        );

        const unsubscribe = onSnapshot(firstBatch, (snapshot) => {
            const fetchedPhotos = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            setPhotos(fetchedPhotos);
            setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
            setHasMore(snapshot.docs.length === 12);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching photos:", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [activeCategory]);

    // Función para cargar más (Infinite Scroll Automático)
    const loadMorePhotos = async () => {
        if (!lastDoc || !hasMore || isFetchingMore) return;

        setIsFetchingMore(true);
        try {
            const nextBatch = query(
                collection(db, 'partyPhotos'),
                where('category', '==', activeCategory),
                orderBy('createdAt', 'desc'),
                startAfter(lastDoc),
                limit(12)
            );

            const snapshot = await getDocs(nextBatch);
            if (snapshot.empty) {
                setHasMore(false);
                setIsFetchingMore(false);
                return;
            }

            const nextPhotos = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            setPhotos(prev => [...prev, ...nextPhotos]);
            setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
            setHasMore(snapshot.docs.length === 12);
        } catch (err) {
            console.error("Error loading more photos:", err);
        } finally {
            setIsFetchingMore(false);
        }
    };

    // Infinite Scroll automático usando IntersectionObserver
    useEffect(() => {
        if (!hasMore || isLoading || isFetchingMore) return;

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                loadMorePhotos();
            }
        }, {
            rootMargin: '300px', // Empezar a cargar 300px antes de llegar al final para una transición fluida
        });

        const currentSentinel = sentinelRef.current;
        if (currentSentinel) {
            observer.observe(currentSentinel);
        }

        return () => {
            if (currentSentinel) {
                observer.unobserve(currentSentinel);
            }
        };
    }, [lastDoc, hasMore, isLoading, isFetchingMore]);

    // Cargar config global (Plan B)
    useEffect(() => {
        const fetchConfig = async () => {
            const docSnap = await getDoc(doc(db, 'settings', 'wedding_config'));
            if (docSnap.exists() && docSnap.data().backupAlbumUrl) {
                setBackupUrl(docSnap.data().backupAlbumUrl);
            }
        };
        fetchConfig();
    }, []);

    const triggerPhotoInput = () => {
        if (isUploading) return;
        photoInputRef.current?.click();
    };

    const triggerVideoInput = () => {
        if (isUploading) return;
        videoInputRef.current?.click();
    };

    const triggerGalleryInput = () => {
        if (isUploading) return;
        galleryInputRef.current?.click();
    };

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const user = auth.currentUser;
        const isAdmin = user && ADMIN_EMAILS.includes(user.email);

        setIsUploading(true);
        setUploadProgress(0);
        const toastId = toast.loading(`Iniciando subida de ${files.length} archivo${files.length > 1 ? 's' : ''}...`);

        try {
            const progresses = new Array(files.length).fill(0);
            
            for (let index = 0; index < files.length; index++) {
                const file = files[index];
                let fileToUpload = file;
                let isOriginal = false;
                let type = file.type.startsWith('video/') ? 'video' : 'image';

                // Update loader toast message dynamically
                toast.loading(`Subiendo archivo ${index + 1} de ${files.length}...`, { id: toastId });

                if (type === 'image') {
                    if (isAdmin) {
                        isOriginal = true;
                    } else {
                        const options = {
                            maxSizeMB: 0.8,
                            maxWidthOrHeight: 1280,
                            useWebWorker: true,
                            initialQuality: 0.8,
                            fileType: 'image/jpeg'
                        };
                        try {
                            fileToUpload = await imageCompression(file, options);
                        } catch (compErr) {
                            console.error("Compression failed, uploading original:", compErr);
                            fileToUpload = file;
                            isOriginal = true;
                        }
                    }
                } else if (type === 'video') {
                    isOriginal = true;
                }

                const extension = type === 'video' ? (file.name.split('.').pop() || 'mp4') : 'jpg';
                const fileName = `partyPhotos/${Date.now()}_${index}_${file.name.replace(/[^a-zA-Z0-9]/g, '')}.${extension}`;
                const storageRef = ref(storage, fileName);
                
                const uploadTask = uploadBytesResumable(storageRef, fileToUpload);

                await new Promise((resolve, reject) => {
                    uploadTask.on('state_changed', 
                        (snapshot) => {
                            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                            progresses[index] = progress;
                            const totalProgress = progresses.reduce((a, b) => a + b, 0) / files.length;
                            setUploadProgress(Math.round(totalProgress));
                        }, 
                        (error) => {
                            console.error("Task error during upload:", error);
                            // Log and skip this file instead of aborting the whole queue
                            progresses[index] = 100; // Count as done so general progress continues
                            resolve(); 
                        }, 
                        async () => {
                            try {
                                const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                                
                                // Guardar en Firestore
                                await addDoc(collection(db, 'partyPhotos'), {
                                    url: downloadUrl,
                                    storagePath: uploadTask.snapshot.ref.fullPath, // Guardamos la ruta real para el borrado
                                    author: guestName || 'Anónimo',
                                    type: type,
                                    isOriginal: isOriginal,
                                    missionId: null,
                                    category: activeCategory,
                                    createdAt: serverTimestamp()
                                });

                                resolve();
                            } catch (err) {
                                console.error("Error saving document to database:", err);
                                resolve();
                            }
                        }
                    );
                });
            }
            toast.success(`¡Subida completada con éxito!`, { id: toastId });
            
            // Recargar la cantidad total de fotos después de la subida exitosa
            fetchTotalCount();
            
        } catch (error) {
            console.error("Upload error:", error);
            if (error.message !== 'Video demasiado largo') {
                toast.error("Ocurrió un error al subir los archivos.", { id: toastId });
            } else {
                toast.dismiss(toastId);
            }
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    // --- Carousel / Lightbox Logic ---
    const currentIndex = selectedPhoto ? photos.findIndex(p => p.id === selectedPhoto.id) : -1;

    // Prefetch automático de fotos mientras navegamos en el lightbox cerca del final de la lista cargada
    useEffect(() => {
        if (selectedPhoto && currentIndex >= photos.length - 3 && hasMore && !isFetchingMore) {
            loadMorePhotos();
        }
    }, [currentIndex, photos.length, hasMore, isFetchingMore, selectedPhoto]);
    
    const handleNext = (e) => {
        e?.stopPropagation();
        if (currentIndex >= 0 && currentIndex < photos.length - 1) {
            setSelectedPhoto(photos[currentIndex + 1]);
        } else if (currentIndex === photos.length - 1 && hasMore) {
            loadMorePhotos();
        }
    };

    const handlePrev = (e) => {
        e?.stopPropagation();
        if (currentIndex > 0) {
            setSelectedPhoto(photos[currentIndex - 1]);
        }
    };

    const handleDragEnd = (e, { offset }) => {
        if (offset.x < -50) {
            handleNext();
        } else if (offset.x > 50) {
            handlePrev();
        }
    };

    const activePhoto = selectedPhoto ? (photos.find(p => p.id === selectedPhoto.id) || selectedPhoto) : null;
    const isActiveLiked = activePhoto ? likedPhotoIds.includes(activePhoto.id) : false;
    const activeLikesCount = activePhoto ? (activePhoto.likes || 0) : 0;

    return (
        <div className="px-6 space-y-12">
            
            {/* Category Selector (Fiesta / Civil) */}
            <div className="flex justify-center p-1 bg-white/5 rounded-full border border-white/10 max-w-sm mx-auto shadow-inner relative z-10">
                <button 
                    onClick={() => setActiveCategory('fiesta')}
                    className={`flex-1 py-2.5 px-4 rounded-full font-sans text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 ${
                        activeCategory === 'fiesta'
                            ? 'bg-brand-burgundy text-white shadow-lg shadow-brand-burgundy/30'
                            : 'text-white/55 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <span className="material-symbols-outlined text-[15px] flex items-center justify-center">celebration</span>
                    <span>La Fiesta</span>
                </button>
                <button 
                    onClick={() => setActiveCategory('civil')}
                    className={`flex-1 py-2.5 px-4 rounded-full font-sans text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 ${
                        activeCategory === 'civil'
                            ? 'bg-brand-burgundy text-white shadow-lg shadow-brand-burgundy/30'
                            : 'text-white/55 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <span className="material-symbols-outlined text-[15px] flex items-center justify-center">favorite</span>
                    <span>El Civil</span>
                </button>
            </div>

            {/* Camera Action Banner */}
            <section className="pt-4">
                <div className="relative overflow-hidden rounded-xl glass-card p-6 flex flex-col items-center text-center gap-4 shadow-[0_0_15px_rgba(128,0,32,0.3)] bg-black/20">

                    
                    <div className="bg-brand-burgundy p-4 rounded-full shadow-[0_0_20px_rgba(128,0,32,0.5)]">
                        <span className="material-symbols-outlined text-3xl text-white" style={{ fontVariationSettings: "'FILL' 1" }}>
                            {isUploading ? 'cloud_upload' : 'add_photo_alternate'}
                        </span>
                    </div>
                    
                    <div>
                        <h2 className="font-serif text-2xl text-white mb-1 font-bold">Subir Recuerdos</h2>
                        <p className="font-sans text-sm text-white/60">
                            {activeCategory === 'civil' ? 'Compartí las fotos y videos del Civil' : 'Compartí las fotos y videos de la fiesta'}
                        </p>
                    </div>

                    <input type="file" accept="image/*,video/*" multiple ref={galleryInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
                    
                    <div className="w-full flex flex-col gap-3">
                        <button onClick={triggerGalleryInput} disabled={isUploading} className="w-full py-4 bg-brand-burgundy text-white font-sans text-xs font-bold rounded-lg uppercase tracking-widest active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2">
                            <span className="material-symbols-outlined text-sm">grid_view</span>
                            <span>Elegir de Galería</span>
                        </button>
                    </div>

                    {isUploading && (
                        <div className="w-full space-y-2 mt-4 animate-pulse">
                            <div className="flex justify-between text-[10px] font-bold text-white/40 uppercase tracking-widest">
                                <span>Procesando archivo...</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-burgundy transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Gallery Section */}
            <section>
                <div className="flex justify-between items-end mb-4 px-1">
                    <h3 className="font-serif text-2xl text-white font-bold">Galería</h3>
                    <span className="font-sans text-[10px] uppercase font-bold tracking-widest text-white/40">
                        {totalCount} FOTO{totalCount !== 1 && 'S'}
                    </span>
                </div>
                
                {isLoading ? (
                    <div className="columns-2 gap-4 space-y-4">
                        {[1, 2, 3, 4, 5, 6].map(n => <PhotoSkeleton key={n} />)}
                    </div>
                ) : photos.length > 0 ? (
                    <>
                        <div className="columns-2 gap-4 space-y-4">
                            {photos.map((photo) => (
                                <PhotoCard 
                                    key={photo.id} 
                                    photo={photo} 
                                    isLiked={likedPhotoIds.includes(photo.id)}
                                    onLikeToggle={handleLikeToggle}
                                    onClick={setSelectedPhoto} 
                                />
                            ))}
                        </div>
                        <div ref={sentinelRef} className="h-10 w-full flex justify-center items-center pb-12 mt-8">
                            {hasMore && (
                                <div className="flex items-center gap-2 text-white/40 font-sans text-[10px] uppercase font-bold tracking-[0.2em] animate-pulse">
                                    <span className="w-2 h-2 bg-brand-burgundy rounded-full animate-ping"></span>
                                    <span>Cargando momentos mágicos...</span>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-12 px-4 glass-card rounded-2xl border-dashed">
                        <span className="material-symbols-outlined text-4xl text-white/20 mb-2">image_not_supported</span>
                        <p className="font-sans text-white/50 text-sm">La galería está vacía. ¡Sé el primero en subir una foto!</p>
                    </div>
                )}
            </section>

            {/* Lightbox Modal */}
            <AnimatePresence>
                {selectedPhoto && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-12 cursor-pointer"
                        onClick={() => setSelectedPhoto(null)}
                    >
                        {/* Botón Cerrar Flotante */}
                        <button 
                            className="absolute top-4 right-4 md:top-6 md:right-6 text-white/70 hover:text-white transition-all z-50 flex items-center justify-center w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-full backdrop-blur-md active:scale-90"
                            onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPhoto(null);
                            }}
                        >
                            <span className="material-symbols-outlined text-2xl md:text-3xl">close</span>
                        </button>

                        {/* Navigation Arrows (Desktop mostly) */}
                        {currentIndex > 0 && (
                            <button 
                                className="absolute left-4 md:left-12 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-all z-50 flex items-center justify-center w-12 h-12 bg-white/5 hover:bg-white/10 rounded-full backdrop-blur-md active:scale-90"
                                onClick={handlePrev}
                            >
                                <span className="material-symbols-outlined text-3xl">chevron_left</span>
                            </button>
                        )}
                        {(currentIndex < photos.length - 1 || hasMore) && currentIndex !== -1 && (
                            <button 
                                className="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-all z-50 flex items-center justify-center w-12 h-12 bg-white/5 hover:bg-white/10 rounded-full backdrop-blur-md active:scale-90 disabled:opacity-50"
                                onClick={handleNext}
                                disabled={currentIndex === photos.length - 1 && isFetchingMore}
                            >
                                {currentIndex === photos.length - 1 && isFetchingMore ? (
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <span className="material-symbols-outlined text-3xl">chevron_right</span>
                                )}
                            </button>
                        )}

                        <motion.div 
                            key={selectedPhoto.id}
                            initial={{ opacity: 0, scale: 0.95, x: 20 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95, x: -20 }}
                            transition={{ duration: 0.2 }}
                            drag="x"
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={0.2}
                            onDragEnd={handleDragEnd}
                            className="relative max-w-full max-h-full flex flex-col items-center gap-4 md:gap-6 cursor-pointer touch-none"
                            onClick={(e) => {
                                // Prevent click events inside the card from bubbling to the backdrop (avoiding accidental close)
                                e.stopPropagation();
                            }}
                        >
                            {selectedPhoto.type === 'video' ? (
                                <video 
                                    src={selectedPhoto.url} 
                                    controls 
                                    autoPlay 
                                    className="max-w-full max-h-[60vh] md:max-h-[75vh] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 pointer-events-auto" 
                                    onClick={(e) => e.stopPropagation()} 
                                />
                            ) : (
                                <img 
                                    src={selectedPhoto.url} 
                                    className="max-w-full max-h-[60vh] md:max-h-[75vh] object-contain rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 pointer-events-auto select-none" 
                                    alt="Enlarged" 
                                    draggable={false}
                                />
                            )}
                            
                            <div className="flex flex-col items-center gap-3 md:gap-4 text-center pointer-events-auto">
                                <div className="space-y-0.5 select-none pointer-events-none">
                                    <p className="text-white/40 text-[9px] md:text-[10px] uppercase tracking-[0.3em] font-black">Capturado por</p>
                                    <p className="text-white text-xl md:text-2xl font-serif italic font-bold">{activePhoto.author}</p>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleLikeToggle(activePhoto.id);
                                    }}
                                    className={`flex items-center gap-2.5 px-6 py-2.5 rounded-full border transition-all duration-300 active:scale-95 select-none pointer-events-auto ${
                                        isActiveLiked 
                                            ? 'bg-red-500/20 border-red-500/40 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.35)]' 
                                            : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <motion.span 
                                        animate={{ scale: isActiveLiked ? [1, 1.4, 1.1, 1] : 1 }}
                                        transition={{ duration: 0.3 }}
                                        className="material-symbols-outlined text-lg flex items-center justify-center"
                                        style={{ fontVariationSettings: isActiveLiked ? "'FILL' 1" : "'FILL' 0" }}
                                    >
                                        favorite
                                    </motion.span>
                                    <span className="font-sans text-xs font-bold uppercase tracking-wider leading-none">
                                        {isActiveLiked ? 'Te gusta' : 'Me gusta'} • {activeLikesCount}
                                    </span>
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>


            
        </div>
    );
};

export default PartyPhotos;
