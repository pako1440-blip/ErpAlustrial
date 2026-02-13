import { useRef, useState, useCallback, useEffect } from 'react';
import './CameraCapture.css';

export default function CameraCapture({ onCapture, onClose }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [error, setError] = useState(null);
    const [facingMode, setFacingMode] = useState('environment');
    const [isReady, setIsReady] = useState(false);

    const startCamera = useCallback(async () => {
        try {
            setError(null);
            setIsReady(false);

            // Cerrar stream anterior si existe
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }

            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: facingMode,
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            });

            setStream(mediaStream);

            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play();
                    setIsReady(true);
                };
            }
        } catch (err) {
            console.error('Error al acceder a la cámara:', err);
            setError('No se pudo acceder a la cámara. Por favor, permite el acceso a la cámara.');
        }
    }, [facingMode, stream]);

    useEffect(() => {
        startCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    useEffect(() => {
        if (stream) {
            startCamera();
        }
    }, [facingMode]);

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current || !isReady) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);

        onCapture({
            image_url: imageDataUrl,
            captured_at: new Date().toISOString()
        });
    };

    const switchCamera = () => {
        setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    };

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            onCapture({
                image_url: event.target.result,
                captured_at: new Date().toISOString()
            });
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const openFileSelector = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="camera-capture">
            <div className="camera-header">
                <h3>Capturar Foto</h3>
                <button className="btn btn-ghost btn-icon" onClick={onClose}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
            </div>

            <div className="camera-preview">
                {error ? (
                    <div className="camera-error">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                        <p>{error}</p>
                        <button className="btn btn-secondary" onClick={startCamera}>
                            Reintentar
                        </button>
                    </div>
                ) : (
                    <>
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className={isReady ? 'ready' : ''}
                        />
                        {!isReady && (
                            <div className="camera-loading">
                                <div className="loader"></div>
                                <p>Iniciando cámara...</p>
                            </div>
                        )}
                    </>
                )}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>

            <div className="camera-controls">
                <button
                    className="btn btn-secondary btn-icon"
                    onClick={openFileSelector}
                    title="Seleccionar de galería"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                    </svg>
                </button>

                <button
                    className="capture-button"
                    onClick={capturePhoto}
                    disabled={!isReady || !!error}
                    title="Capturar foto"
                >
                    <div className="capture-button-inner" />
                </button>

                <button
                    className="btn btn-secondary btn-icon"
                    onClick={switchCamera}
                    title="Cambiar cámara"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
                        <path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5" />
                        <polyline points="16 2 19 5 16 8" />
                        <polyline points="8 22 5 19 8 16" />
                    </svg>
                </button>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
            />
        </div>
    );
}
