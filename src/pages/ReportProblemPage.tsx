import React, { useMemo, useState } from 'react';
import {
  MapPin,
  UploadCloud,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Crosshair,
  ShieldCheck,
  Camera,
  LocateFixed,
  X,
} from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  AMBERNATH_CENTER,
  AMBERNATH_WARDS,
  PROBLEM_CATEGORIES,
  type AppPage,
  type CivicComplaint,
  type LanguageCode,
  type ProblemCategory,
  type UserProfile,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { detectDuplicateComplaint, generateTicketNumber } from '../utils/civicLogic';
import { db, handleFirestoreError, OperationType, uploadCivicPhoto } from '../firebase';
import { CivicMap } from '../components/CivicMap';
import { CameraCaptureModal } from '../components/CameraCaptureModal';
import { useDevicePermissions } from '../hooks/useDevicePermissions';
import { compressImageToJpeg, isDisplayableImageUrl } from '../utils/imageUtils';

interface ReportProblemPageProps {
  language: LanguageCode;
  user: UserProfile | null;
  complaints: CivicComplaint[];
  onNavigate: (page: AppPage, ticket?: string) => void;
  onComplaintCreated: (complaint: CivicComplaint) => void;
}

export const ReportProblemPage: React.FC<ReportProblemPageProps> = ({
  language,
  user,
  complaints,
  onNavigate,
  onComplaintCreated,
}) => {
  const t = TRANSLATIONS[language];

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProblemCategory>('roads');
  const [ward, setWard] = useState(AMBERNATH_WARDS[0]);
  const [landmark, setLandmark] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>(AMBERNATH_CENTER);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'locked' | 'error'>('idle');
  const [hasLiveGps, setHasLiveGps] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [resolvedAddress, setResolvedAddress] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [photoSizeKb, setPhotoSizeKb] = useState<number>(0);
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successTicket, setSuccessTicket] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [localCamPerm, setLocalCamPerm] = useState<'granted' | 'denied' | 'unavailable' | null>(null);

  const {
    cameraPermission,
    gpsPermission,
    cameraError,
    gpsError,
    isTracking,
    liveLocation,
    requestCameraPermission,
    requestGpsOnce,
    startTracking,
    stopTracking,
  } = useDevicePermissions();

  const effectiveCamPerm = localCamPerm || cameraPermission;
  const hasPhoto = Boolean(photoFile && photoPreview && isDisplayableImageUrl(photoPreview));
  const canSubmit = hasPhoto && hasLiveGps && !submitting && !photoProcessing;

  const duplicateCheck = useMemo(
    () => detectDuplicateComplaint({ lat: coords.lat, lng: coords.lng, category, title }, complaints),
    [coords.lat, coords.lng, category, title, complaints]
  );

  const reverseLookup = async (lat: number, lng: number) => {
    try {
      const res = await fetch('/api/geocode/reverse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng }),
      });
      if (res.status === 429) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      if (data?.formattedAddress) {
        setResolvedAddress(String(data.formattedAddress));
        if (!landmark) setLandmark(String(data.formattedAddress).slice(0, 180));
      }
      if (data?.wardHint && AMBERNATH_WARDS.includes(data.wardHint)) {
        setWard(data.wardHint);
      }
    } catch {
      // Fallback cleanly to raw coords
    }
  };

  const handleCaptureGps = async () => {
    setGpsStatus('loading');
    setErrorMsg('');
    const pos = await requestGpsOnce();
    if (pos) {
      setCoords({ lat: pos.lat, lng: pos.lng });
      setGpsAccuracy(pos.accuracy ?? null);
      setHasLiveGps(true);
      setGpsStatus('locked');
      reverseLookup(pos.lat, pos.lng);
    } else {
      setGpsStatus('error');
    }
  };

  const handleToggleLiveTracking = () => {
    if (isTracking) {
      stopTracking();
      return;
    }
    setErrorMsg('');
    setGpsStatus('loading');
    startTracking((pos) => {
      setCoords({ lat: pos.lat, lng: pos.lng });
      setGpsAccuracy(pos.accuracy ?? null);
      setHasLiveGps(true);
      setGpsStatus('locked');
      reverseLookup(pos.lat, pos.lng);
    });
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Please select an image smaller than 15 MB.');
      return;
    }
    setErrorMsg('');
    setPhotoProcessing(true);
    try {
      const compressed = await compressImageToJpeg(file, { fileName: file.name });
      setPhotoFile(compressed.file);
      setPhotoPreview(compressed.dataUrl);
      setPhotoSizeKb(compressed.sizeKb);
    } catch (err) {
      setPhotoFile(null);
      setPhotoPreview('');
      setPhotoSizeKb(0);
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process this image file.');
    } finally {
      setPhotoProcessing(false);
    }
  };

  const handleClearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview('');
    setPhotoSizeKb(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) {
      onNavigate('auth');
      return;
    }
    if (title.trim().length < 5) {
      setErrorMsg('Please enter a clear issue title (at least 5 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Please describe the civic issue in at least 10 characters.');
      return;
    }

    if (!hasPhoto) {
      setErrorMsg('Complaint rejected: Photo evidence is required. Please capture a live camera photo or upload an image before submitting.');
      return;
    }
    if (!hasLiveGps) {
      setErrorMsg('Complaint rejected: Live GPS tracking is required. Please enable location access and tap "Lock GPS" or "Live" before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      let uploadedUrl = '';
      if (photoFile) {
        try {
          uploadedUrl = await uploadCivicPhoto(photoFile, 'reports');
        } catch {
          // Reliable fallback: store compressed JPEG data URL (<= 240 KB) in Firestore so the photo is NEVER lost
          if (photoPreview && photoPreview.startsWith('data:image/') && photoPreview.length <= 320000) {
            uploadedUrl = photoPreview;
          } else {
            const recompressed = await compressImageToJpeg(photoFile, {
              fileName: photoFile.name,
              maxDimension: 720,
              maxDataUrlChars: 240_000,
            });
            uploadedUrl = recompressed.dataUrl;
          }
        }
      }
      if (!uploadedUrl || !isDisplayableImageUrl(uploadedUrl)) {
        setErrorMsg('Complaint rejected: Could not verify your photo attachment. Please re-upload the photo and try again.');
        setSubmitting(false);
        return;
      }

      const newRef = doc(collection(db, 'complaints'));
      const ticketNumber = generateTicketNumber(1000 + Math.floor(Math.random() * 8999));

      const payload: Record<string, unknown> = {
        ticketNumber,
        title: title.trim().slice(0, 140),
        description: description.trim().slice(0, 2000),
        category,
        ward,
        landmark: (landmark.trim() || resolvedAddress || `Ambernath (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`).slice(0, 200),
        lat: coords.lat,
        lng: coords.lng,
        status: 'reported',
        workflowStep: 1,
        impactLevel: 'basic',
        rewardAmount: 0,
        rewardStatus: 'pending',
        reporterUid: user.uid,
        reporterName: user.displayName.slice(0, 120),
        citizenVerified: false,
        duplicateFlag: duplicateCheck.isDuplicate,
        isPublic: true,
        isDemo: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (uploadedUrl) {
        payload.beforePhotoUrl = uploadedUrl;
      }
      if (duplicateCheck.isDuplicate && duplicateCheck.matchedComplaintId) {
        payload.duplicateOfId = duplicateCheck.matchedComplaintId;
      }

      await setDoc(newRef, payload);

      const created: CivicComplaint = {
        id: newRef.id,
        ticketNumber,
        title: String(payload.title),
        description: String(payload.description),
        category,
        ward,
        landmark: String(payload.landmark),
        lat: coords.lat,
        lng: coords.lng,
        status: 'reported',
        workflowStep: 1,
        impactLevel: 'basic',
        rewardAmount: 0,
        rewardStatus: 'pending',
        beforePhotoUrl: uploadedUrl || undefined,
        reporterUid: user.uid,
        reporterName: user.displayName,
        citizenVerified: false,
        duplicateFlag: duplicateCheck.isDuplicate,
        duplicateOfId: duplicateCheck.matchedComplaintId,
        isPublic: true,
        isDemo: false,
        createdAtIso: new Date().toISOString(),
        updatedAtIso: new Date().toISOString(),
      };
      onComplaintCreated(created);
      setSuccessTicket(ticketNumber);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'complaints');
    } finally {
      setSubmitting(false);
    }
  };

  if (successTicket) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#047857] flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[#0F2C59] mb-2">Complaint Submitted</h1>
        <p className="text-slate-600 mb-6">
          Your report has been recorded transparently and queued for municipal admin verification (Step 3).
        </p>
        <div className="inline-block bg-slate-50 border border-slate-200 rounded-xl px-6 py-4 mb-8">
          <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">Ticket Reference</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#0F2C59]">{successTicket}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('track', successTicket)}
            className="px-6 py-2.5 rounded-lg bg-[#0F2C59] text-white text-sm font-semibold cursor-pointer"
          >
            {t.trackBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              setSuccessTicket('');
              setTitle('');
              setDescription('');
              setLandmark('');
              setPhotoFile(null);
              setPhotoPreview('');
              setPhotoSizeKb(0);
              setHasLiveGps(false);
              setGpsAccuracy(null);
              setGpsStatus('idle');
              stopTracking();
            }}
            className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            Report Another Issue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-3xl font-bold text-[#0F2C59] mb-2">{t.ctaReport}</h1>
        <p className="text-sm text-slate-600">
          Pin the exact problem location in Ambernath, attach photo evidence, and help trigger transparent municipal resolution.
        </p>
      </div>

      {!user && (
        <div className="mb-8 p-5 rounded-xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0F2C59] mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#0F2C59]">{t.authRequiredTitle}</p>
              <p className="text-xs text-slate-600 mt-0.5">{t.authRequiredDesc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="px-5 py-2.5 rounded-lg bg-[#0F2C59] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            {t.navLogin}
          </button>
        </div>
      )}

      {/* Device Permissions Readiness Bar (Camera & GPS) */}
      <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                effectiveCamPerm === 'granted'
                  ? 'bg-emerald-100 text-[#047857]'
                  : effectiveCamPerm === 'denied'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-blue-100 text-[#0F2C59]'
              }`}
            >
              <Camera className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900">Camera Permission</p>
              <p className="text-[11px] text-slate-500 truncate">
                {effectiveCamPerm === 'granted'
                  ? 'Allowed — Live capture ready'
                  : effectiveCamPerm === 'denied'
                    ? 'Blocked — Enable in browser settings'
                    : effectiveCamPerm === 'unavailable'
                      ? 'No camera detected — Upload supported'
                      : 'Required for live photo evidence'}
              </p>
            </div>
          </div>
          {effectiveCamPerm !== 'granted' ? (
            <button
              type="button"
              onClick={() => requestCameraPermission()}
              className="px-3 py-1.5 rounded-lg bg-[#0F2C59] hover:bg-[#173D7A] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Allow
            </button>
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
          )}
        </div>

        <div className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                gpsPermission === 'granted'
                  ? 'bg-emerald-100 text-[#047857]'
                  : gpsPermission === 'denied'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-blue-100 text-[#0F2C59]'
              }`}
            >
              <LocateFixed className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900">GPS Location Permission</p>
              <p className="text-[11px] text-slate-500 truncate">
                {isTracking && liveLocation
                  ? `Tracking live (±${liveLocation.accuracy}m)`
                  : gpsPermission === 'granted'
                    ? 'Allowed — Live GPS map ready'
                    : gpsPermission === 'denied'
                      ? 'Blocked — Enable in browser settings'
                      : 'Required for live GPS tracking maps'}
              </p>
            </div>
          </div>
          {gpsPermission !== 'granted' ? (
            <button
              type="button"
              onClick={handleCaptureGps}
              className="px-3 py-1.5 rounded-lg bg-[#0F2C59] hover:bg-[#173D7A] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Allow
            </button>
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
          )}
        </div>
      </div>

      {(cameraError || gpsError) && (
        <div className="mb-6 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
          {cameraError && <p>{cameraError}</p>}
          {gpsError && <p>{gpsError}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          {duplicateCheck.isDuplicate && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-amber-900">{t.duplicateWarningTitle}</p>
                <p className="text-amber-800 text-xs mt-0.5">
                  {t.duplicateWarningDesc} Matched{' '}
                  <span className="font-mono-tabular font-semibold">{duplicateCheck.matchedTicket}</span> (
                  {duplicateCheck.distanceMeters}m away).
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">Issue Title</label>
            <input
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Large pothole near station west bus stop"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProblemCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
              >
                {PROBLEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{t.categories[cat]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">Ward</label>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
              >
                {AMBERNATH_WARDS.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">Landmark / Street Address</label>
            <input
              type="text"
              maxLength={200}
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Nearby building, school, signal, or road name"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
            />
            {resolvedAddress && (
              <p className="text-xs text-slate-500 mt-1">Detected: {resolvedAddress}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">Detailed Description</label>
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the civic hazard, duration, and impact on commuters or residents..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
            />
          </div>

          {/* Photo upload & live camera capture */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-sm font-semibold text-slate-800">
                Before Photo Evidence <span className="text-red-600 text-xs font-bold">* Required</span>
              </label>
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F2C59] hover:bg-[#173D7A] text-white text-xs font-semibold cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                Open Live Camera
              </button>
            </div>
            {photoPreview ? (
              <div className="relative rounded-xl border border-slate-200 bg-slate-50 overflow-hidden p-3 space-y-2.5">
                <div className="relative rounded-lg overflow-hidden bg-slate-200/70">
                  <img
                    src={photoPreview}
                    alt="Uploaded complaint evidence preview"
                    className="w-full max-h-64 object-contain mx-auto"
                  />
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    aria-label="Remove photo"
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#047857] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Photo ready · {photoSizeKb || Math.max(1, Math.round((photoFile?.size || 0) / 1024))} KB JPEG
                  </span>
                  <label className="text-[#0F2C59] hover:text-[#EA580C] font-semibold cursor-pointer">
                    Replace photo
                    <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                  </label>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-[#0F2C59] rounded-xl p-6 bg-slate-50 cursor-pointer transition-colors">
                {photoProcessing ? (
                  <Loader2 className="w-7 h-7 text-[#0F2C59] animate-spin mb-2" />
                ) : (
                  <UploadCloud className="w-7 h-7 text-slate-400 mb-2" />
                )}
                <span className="text-sm font-medium text-[#0F2C59]">
                  {photoProcessing ? 'Optimizing photo...' : 'Click to upload from gallery (JPG, PNG, WebP)'}
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Auto-compressed for fast, reliable display on all devices
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Mandatory Evidence Checklist */}
          <div
            className={`rounded-xl border p-4 space-y-2 text-xs ${
              hasPhoto && hasLiveGps
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <p className="font-semibold">
              Required Before Submitting (complaints without photo or live GPS are blocked):
            </p>
            <div className="flex items-center gap-2">
              {hasPhoto ? (
                <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span>
                {hasPhoto
                  ? `Photo attached (${photoSizeKb || Math.max(1, Math.round((photoFile?.size || 0) / 1024))} KB JPEG)`
                  : 'Photo required — open Live Camera or upload an image'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {hasLiveGps ? (
                <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span>
                {hasLiveGps
                  ? `Live GPS captured (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}${gpsAccuracy ? ` · ±${gpsAccuracy}m` : ''})`
                  : 'Live GPS required — tap "Lock GPS" or "Live" on the map panel'}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {!hasPhoto || !hasLiveGps ? 'Attach Photo & Live GPS to Submit' : t.submitComplaint}
          </button>
        </form>

        {/* GPS & Interactive Map Picker */}
        <div className="lg:col-span-5 space-y-4">
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#0F2C59]">
                  Live GPS Coordinates <span className="text-red-600 text-xs font-bold">* Required</span>
                </h2>
                <p className="text-xs text-slate-500">Tap Lock GPS or Live to capture real device location</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCaptureGps}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F2C59] text-white text-xs font-semibold hover:bg-[#163D78] cursor-pointer"
                >
                  {gpsStatus === 'loading' && !isTracking ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Crosshair className="w-3.5 h-3.5" />
                  )}
                  {hasLiveGps ? t.gpsCaptured : 'Lock GPS'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleLiveTracking}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    isTracking
                      ? 'bg-[#2563EB] border-blue-700 text-white'
                      : 'bg-white border-slate-300 text-[#0F2C59] hover:bg-slate-100'
                  }`}
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  {isTracking ? 'Stop' : 'Live'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2 mb-3">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
              </span>
              {liveLocation && (
                <span className="text-[11px] text-[#047857] font-semibold">
                  ±{liveLocation.accuracy}m
                </span>
              )}
            </div>

            {gpsStatus === 'error' && (
              <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">
                Live GPS permission denied or unavailable. Complaints cannot be submitted without live GPS tracking — please enable location permission and try again.
              </p>
            )}

            {!hasLiveGps && gpsStatus !== 'error' && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
                Manual map pin clicks do not replace live GPS. Tap <strong>Lock GPS</strong> or <strong>Live</strong> above to verify your location.
              </p>
            )}

            <CivicMap
              complaints={[]}
              language={language}
              heightClass="h-[340px]"
              pickerMode
              selectedPin={coords}
              liveLocation={liveLocation}
              trackingActive={isTracking}
              followLiveUser={isTracking}
              onToggleLiveTracking={handleToggleLiveTracking}
              onPickLocation={(picked) => {
                if (hasLiveGps) {
                  stopTracking();
                  setCoords(picked);
                  reverseLookup(picked.lat, picked.lng);
                } else {
                  setCoords(picked);
                  setErrorMsg('Complaint requires live GPS tracking. Tap "Lock GPS" or "Live" to verify your location before submitting.');
                }
              }}
            />
          </div>
        </div>
      </div>

      <CameraCaptureModal
        open={cameraOpen}
        coords={liveLocation || coords}
        onClose={() => setCameraOpen(false)}
        onPermissionChange={(st) => setLocalCamPerm(st)}
        onCapture={async (file, previewUrl) => {
          try {
            const compressed = await compressImageToJpeg(file, { fileName: file.name });
            setPhotoFile(compressed.file);
            setPhotoPreview(compressed.dataUrl);
            setPhotoSizeKb(compressed.sizeKb);
          } catch {
            setPhotoFile(file);
            setPhotoPreview(previewUrl);
            setPhotoSizeKb(Math.max(1, Math.round(file.size / 1024)));
          }
          setErrorMsg('');
        }}
      />
    </div>
  );
};
