import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  RefreshCw,
  Check,
  X,
  RotateCcw,
  MapPin,
  AlertTriangle,
  Upload,
} from 'lucide-react';

interface CameraCaptureModalProps {
  open: boolean;
  coords?: { lat: number; lng: number } | null;
  onClose: () => void;
  onCapture: (file: File, previewUrl: string) => void;
  onPermissionChange?: (state: 'granted' | 'denied' | 'unavailable') => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  open,
  coords,
  onClose,
  onCapture,
  onPermissionChange,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileFallbackRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [capturedUrl, setCapturedUrl] = useState('');
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      stopStream();
      setErrorMsg('');
      setStarting(true);

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setStarting(false);
        onPermissionChange?.('unavailable');
        setErrorMsg('Live camera preview is not supported in this browser. Use the button below to pick or snap a photo.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        streamRef.current = stream;
        onPermissionChange?.('granted');
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          onPermissionChange?.('denied');
          setErrorMsg('Camera permission was denied. Enable camera access in browser site settings, or choose a photo below.');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          onPermissionChange?.('unavailable');
          setErrorMsg('No camera detected on this device. You can upload a photo directly below.');
        } else {
          setErrorMsg('Could not start the camera stream. Try again or upload a photo below.');
        }
      } finally {
        setStarting(false);
      }
    },
    [onPermissionChange, stopStream]
  );

  useEffect(() => {
    if (open && !capturedUrl) {
      startCamera(facingMode);
    }
    if (!open) {
      stopStream();
      setCapturedUrl('');
      setCapturedBlob(null);
      setErrorMsg('');
    }
    return () => {
      stopStream();
    };
  }, [open, facingMode, capturedUrl, startCamera, stopStream]);

  if (!open) return null;

  const handleShutter = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) return;

    const width = video.videoWidth;
    const height = video.videoHeight;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);

    // Subtle civic evidence timestamp & GPS stamp at bottom edge
    const stampHeight = Math.max(36, Math.round(height * 0.065));
    ctx.fillStyle = 'rgba(15, 44, 89, 0.78)';
    ctx.fillRect(0, height - stampHeight, width, stampHeight);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${Math.max(12, Math.round(stampHeight * 0.36))}px sans-serif`;
    const ts = new Date().toLocaleString('en-IN');
    const locText = coords ? `GPS ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : 'Ambernath Civic Report';
    ctx.fillText(`MISSION BADLEGA · ${locText} · ${ts}`, 14, height - Math.round(stampHeight * 0.34));

    // Draw scaled upright JPEG under 960px wide so it saves reliably across devices
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setCapturedBlob(blob);
        setCapturedUrl(dataUrl);
        stopStream();
      },
      'image/jpeg',
      0.8
    );
  };

  const handleConfirmPhoto = () => {
    if (!capturedBlob || !capturedUrl) return;
    const file = new File([capturedBlob], `civic_evidence_${Date.now()}.jpg`, {
      type: 'image/jpeg',
    });
    onCapture(file, capturedUrl);
    setCapturedBlob(null);
    setCapturedUrl('');
    onClose();
  };

  const handleRetake = () => {
    setCapturedUrl('');
    setCapturedBlob(null);
  };

  const handleFallbackInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onCapture(file, String(reader.result || ''));
      onClose();
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 text-white">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#EA580C]" />
            <span className="font-display font-semibold text-sm">Live Evidence Camera</span>
          </div>
          <div className="flex items-center gap-2">
            {!capturedUrl && !errorMsg && (
              <button
                type="button"
                onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                title="Switch camera"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Flip
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close camera"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Viewfinder / Preview */}
        <div className="relative bg-black flex-1 min-h-[280px] flex items-center justify-center overflow-hidden">
          {capturedUrl ? (
            <img src={capturedUrl} alt="Captured civic evidence" className="w-full h-full max-h-[60vh] object-contain" />
          ) : errorMsg ? (
            <div className="p-6 text-center max-w-md space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{errorMsg}</p>
              <button
                type="button"
                onClick={() => fileFallbackRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Open Device Camera / Gallery
              </button>
              <input
                ref={fileFallbackRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFallbackInput}
                className="hidden"
              />
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full max-h-[60vh] object-cover"
              />
              {starting && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 text-white gap-2">
                  <div className="w-7 h-7 border-2 border-white/30 border-t-[#EA580C] rounded-full animate-spin" />
                  <p className="text-xs text-slate-300">Requesting camera permission...</p>
                </div>
              )}
              {coords && !starting && (
                <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0F2C59]/85 text-white px-2.5 py-1 text-[11px] font-mono-tabular">
                  <MapPin className="w-3 h-3 text-[#EA580C]" />
                  {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </div>
              )}
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Bottom Controls */}
        <div className="px-4 py-4 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-4">
          {capturedUrl ? (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-600 text-slate-200 hover:bg-slate-800 text-sm font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retake
              </button>
              <button
                type="button"
                onClick={handleConfirmPhoto}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#047857] hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Use Evidence Photo
              </button>
            </>
          ) : !errorMsg ? (
            <button
              type="button"
              disabled={starting}
              onClick={handleShutter}
              aria-label="Capture photo"
              className="w-16 h-16 rounded-full border-4 border-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <Camera className="w-6 h-6 text-white" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
