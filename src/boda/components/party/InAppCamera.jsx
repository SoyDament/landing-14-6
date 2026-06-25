import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

const InAppCamera = ({ onCapture, onClose }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [facingMode, setFacingMode] = useState('environment'); // Default to rear camera
    const [error, setError] = useState(null);
    const [previewBlob, setPreviewBlob] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    // We need to store the stream in a ref so we can surely stop it on unmount
    const streamRef = useRef(null);

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    };

    const startCamera = async () => {
        stopCamera();
        try {
            const newStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: facingMode }
            });
            streamRef.current = newStream;
            setStream(newStream);
            if (videoRef.current) {
                videoRef.current.srcObject = newStream;
            }
            setError(null);
        } catch (err) {
            console.error("Camera access error:", err);
            setError("Habilita los permisos de la cámara en el navegador para usarla.");
        }
    };

    useEffect(() => {
        if (!previewBlob) {
            startCamera();
        } else {
            stopCamera();
        }
        return () => {
            stopCamera();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [facingMode, previewBlob]);

    useEffect(() => {
        if (previewBlob) {
            const url = URL.createObjectURL(previewBlob);
            setPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        }
        setPreviewUrl(null);
    }, [previewBlob]);

    const handleCapture = () => {
        if (!videoRef.current || !canvasRef.current || error) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Ensure valid dimensions
        if (video.videoWidth === 0 || video.videoHeight === 0) return;

        // Set canvas to exactly the video dimension
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');

        // Correct mirror effect before taking photo if front camera is used
        if (facingMode === 'user') {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
            if (blob) {
                setPreviewBlob(blob);
            } else {
                setError("Error al procesar la imagen");
            }
        }, 'image/jpeg', 0.9);
    };

    const toggleCamera = () => {
        setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
    };

    const handleRetake = () => {
        setPreviewBlob(null);
        setError(null);
    };

    const handleConfirm = () => {
        if (previewBlob) {
            onCapture(previewBlob);
        }
    };

    return createPortal(
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed inset-0 z-[99999] bg-black flex flex-col items-center justify-between pointer-events-auto"
        >
            {/* Header / Controls */}
            <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/80 to-transparent">
                <button onClick={onClose} className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white/80 hover:text-white rounded-full bg-black/40 backdrop-blur-md transition-all active:scale-90">
                    <span className="material-symbols-outlined text-xl">close</span>
                </button>
                {!previewBlob && (
                    <button onClick={toggleCamera} className="min-w-[44px] min-h-[44px] flex items-center justify-center text-white bg-black/40 backdrop-blur-md rounded-full shadow-lg transition-all active:scale-90">
                        <span className="material-symbols-outlined text-2xl">flip_camera_ios</span>
                    </button>
                )}
            </div>

            {/* Viewfinder / Preview */}
            <div className="flex-1 w-full bg-black flex items-center justify-center relative overflow-hidden">
                {error && !previewBlob ? (
                    <div className="text-center text-white px-6 z-20">
                        <span className="material-symbols-outlined text-red-500 text-5xl mb-4">no_photography</span>
                        <p>{error}</p>
                        <button onClick={startCamera} className="mt-4 px-4 py-2 border border-white/30 rounded-full text-sm">
                            Reintentar
                        </button>
                    </div>
                ) : previewBlob ? (
                    <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`} 
                    />
                ) : (
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                    />
                )}
            </div>

            {/* Hidden canvas for taking the photo */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Bottom Controls */}
            <div className={`absolute bottom-0 left-0 right-0 p-8 flex ${previewBlob ? 'justify-between' : 'justify-center'} items-center bg-gradient-to-t from-black/80 via-black/40 to-transparent`}>
                {previewBlob ? (
                    <>
                        <button 
                            onClick={handleRetake}
                            className="bg-gray-800 text-white min-h-[44px] px-6 py-3 rounded-xl font-bold active:scale-95 transition-all text-sm shadow-xl"
                        >
                            Reintentar
                        </button>
                        <button 
                            onClick={handleConfirm}
                            className="bg-primary text-white min-h-[44px] px-6 py-3 rounded-xl font-bold active:scale-95 transition-all flex items-center gap-2 text-sm shadow-xl shadow-primary/30"
                        >
                            <span className="material-symbols-outlined text-xl">upload</span>
                            Subir Foto
                        </button>
                    </>
                ) : (
                    <button
                        onClick={handleCapture}
                        disabled={!!error}
                        className="size-20 rounded-full border-[6px] border-white/80 bg-white/20 hover:bg-white/40 active:scale-95 transition-all outline-none shadow-xl"
                        aria-label="Tomar foto"
                    />
                )}
            </div>
        </motion.div>,
        document.body
    );
};

export default InAppCamera;
