import React, { useEffect, useMemo, useState } from 'react';
import { Search, MapPin, CheckCircle2, ShieldCheck, Loader2, X, ImageOff } from 'lucide-react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import type { CivicComplaint, LanguageCode, UserProfile } from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { WorkflowStepper, CategoryIcon, statusTextColor } from '../components/StatusPrimitives';
import { BeforeAfterCompare } from '../components/BeforeAfterCompare';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { isDisplayableImageUrl } from '../utils/imageUtils';

interface TrackComplaintPageProps {
  language: LanguageCode;
  complaints: CivicComplaint[];
  initialTicket?: string;
  user: UserProfile | null;
  onComplaintUpdated: (updated: CivicComplaint) => void;
}

export const TrackComplaintPage: React.FC<TrackComplaintPageProps> = ({
  language,
  complaints,
  initialTicket = '',
  user,
  onComplaintUpdated,
}) => {
  const t = TRANSLATIONS[language];
  const [queryText, setQueryText] = useState(initialTicket || complaints[0]?.ticketNumber || '');
  const [verifying, setVerifying] = useState(false);
  const [zoomPhoto, setZoomPhoto] = useState<{ url: string; label: string } | null>(null);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialTicket) {
      setQueryText(initialTicket);
    }
  }, [initialTicket]);

  const matched = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return complaints[0] || null;
    return (
      complaints.find(
        (c) => c.ticketNumber.toLowerCase() === q || c.id.toLowerCase() === q
      ) ||
      complaints.find((c) => c.title.toLowerCase().includes(q)) ||
      null
    );
  }, [complaints, queryText]);

  const handleCitizenVerify = async () => {
    if (!matched || !user) return;
    setVerifying(true);
    try {
      await updateDoc(doc(db, 'complaints', matched.id), {
        status: 'citizen_verified',
        workflowStep: 7,
        citizenVerified: true,
        updatedAt: serverTimestamp(),
      });
      onComplaintUpdated({
        ...matched,
        status: 'citizen_verified',
        workflowStep: 7,
        citizenVerified: true,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `complaints/${matched.id}`);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-3xl font-bold text-[#0F2C59] mb-2">{t.navTrack}</h1>
        <p className="text-sm text-slate-600 mb-5">
          Enter your ticket number to follow every stage from initial upload to verified reward credit.
        </p>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t.trackPlaceholder}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
          />
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {complaints.slice(0, 4).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setQueryText(c.ticketNumber)}
              className="font-mono-tabular text-xs px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:border-[#0F2C59] text-slate-700 cursor-pointer"
            >
              {c.ticketNumber}
            </button>
          ))}
        </div>
      </div>

      {!matched ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-12 text-center text-slate-600">
          No complaint found matching <span className="font-mono-tabular font-semibold">{queryText}</span>.
        </div>
      ) : (
        <div className="space-y-8">
          <div className="border border-slate-200 rounded-xl p-6 bg-white">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-slate-200 mb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-mono-tabular font-bold text-[#0F2C59]">{matched.ticketNumber}</span>
                  <span>·</span>
                  <span className={`font-semibold ${statusTextColor(matched.status)}`}>
                    {t.statuses[matched.status]}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <CategoryIcon category={matched.category} className="w-3.5 h-3.5" />
                    {t.categories[matched.category]}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mb-1.5">
                  {matched.title}
                </h2>
                <p className="text-sm text-slate-600 max-w-2xl">{matched.description}</p>
              </div>
              <div className="shrink-0 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-left md:text-right">
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Potential Reward</p>
                <p className="font-mono-tabular text-2xl font-bold text-[#0F2C59]">
                  ₹{matched.rewardAmount}
                </p>
                <p className="text-xs text-slate-500 capitalize">{matched.rewardStatus}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-8">
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Ward</p>
                <p className="font-medium text-slate-900">{matched.ward}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">GPS Coordinates</p>
                <p className="font-mono-tabular text-slate-900 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                  {matched.lat.toFixed(5)}, {matched.lng.toFixed(5)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Assigned Department</p>
                <p className="font-medium text-slate-900">{matched.assignedDepartment || 'Pending assignment'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Field Volunteer</p>
                <p className="font-medium text-slate-900">{matched.assignedVolunteerName || 'Not yet assigned'}</p>
              </div>
            </div>

            <WorkflowStepper
              currentStep={matched.workflowStep}
              language={language}
              rejected={matched.status === 'rejected'}
            />

            {matched.status === 'resolved' && user?.uid === matched.reporterUid && !matched.isDemo && (
              <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <ShieldCheck className="w-5 h-5 text-[#047857]" />
                  <span>Municipal team marked this resolved. Confirm the fix to unlock reward review.</span>
                </div>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={handleCitizenVerify}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  {t.verifyResolutionBtn}
                </button>
              </div>
            )}
          </div>

          {(isDisplayableImageUrl(matched.beforePhotoUrl) ||
            isDisplayableImageUrl(matched.inspectionPhotoUrl) ||
            isDisplayableImageUrl(matched.afterPhotoUrl) ||
            matched.resolutionNote) && (
            <div className="border border-slate-200 rounded-xl p-6 bg-white">
              <h3 className="font-display text-lg font-semibold text-[#0F2C59] mb-4">
                {t.beforeAfterTitle}
              </h3>
              {isDisplayableImageUrl(matched.beforePhotoUrl) &&
              isDisplayableImageUrl(matched.afterPhotoUrl) &&
              !brokenUrls[matched.beforePhotoUrl] &&
              !brokenUrls[matched.afterPhotoUrl] ? (
                <div className="max-w-2xl">
                  <BeforeAfterCompare
                    beforeUrl={matched.beforePhotoUrl}
                    afterUrl={matched.afterPhotoUrl}
                    beforeLabel={t.beforeLabel}
                    afterLabel={t.afterLabel}
                    altTitle={matched.title}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {isDisplayableImageUrl(matched.beforePhotoUrl) && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-2">{t.beforeLabel}</p>
                      {brokenUrls[matched.beforePhotoUrl] ? (
                        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 aspect-[4/3] flex flex-col items-center justify-center text-slate-400 text-xs gap-1.5">
                          <ImageOff className="w-6 h-6" />
                          <span>Photo could not be loaded</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setZoomPhoto({ url: matched.beforePhotoUrl!, label: `${matched.ticketNumber} · ${t.beforeLabel}` })}
                          className="block w-full rounded-lg border border-slate-200 bg-slate-50 overflow-hidden cursor-zoom-in"
                        >
                          <img
                            src={matched.beforePhotoUrl}
                            alt={`${matched.title} — ${t.beforeLabel}`}
                            onError={() => setBrokenUrls((p) => ({ ...p, [matched.beforePhotoUrl!]: true }))}
                            className="w-full max-h-96 object-contain mx-auto"
                          />
                        </button>
                      )}
                    </div>
                  )}
                  {isDisplayableImageUrl(matched.afterPhotoUrl) && (
                    <div>
                      <p className="text-xs font-semibold text-[#047857] mb-2">{t.afterLabel}</p>
                      {brokenUrls[matched.afterPhotoUrl] ? (
                        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 aspect-[4/3] flex flex-col items-center justify-center text-slate-400 text-xs gap-1.5">
                          <ImageOff className="w-6 h-6" />
                          <span>Photo could not be loaded</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setZoomPhoto({ url: matched.afterPhotoUrl!, label: `${matched.ticketNumber} · ${t.afterLabel}` })}
                          className="block w-full rounded-lg border border-slate-200 bg-slate-50 overflow-hidden cursor-zoom-in"
                        >
                          <img
                            src={matched.afterPhotoUrl}
                            alt={`${matched.title} — ${t.afterLabel}`}
                            onError={() => setBrokenUrls((p) => ({ ...p, [matched.afterPhotoUrl!]: true }))}
                            className="w-full max-h-96 object-contain mx-auto"
                          />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
              {isDisplayableImageUrl(matched.inspectionPhotoUrl) && (
                <div className="mt-5">
                  <p className="text-xs font-semibold text-slate-500 mb-2">
                    Volunteer Field Inspection Photo
                    {matched.assignedVolunteerName ? ` · ${matched.assignedVolunteerName}` : ''}
                  </p>
                  {brokenUrls[matched.inspectionPhotoUrl] ? (
                    <div className="h-48 rounded-lg border border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
                      <span>Inspection photo could not be loaded</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setZoomPhoto({
                          url: matched.inspectionPhotoUrl!,
                          label: `${matched.ticketNumber} · Field Inspection`,
                        })
                      }
                      className="block w-full max-w-md rounded-lg border border-slate-200 bg-slate-50 overflow-hidden cursor-zoom-in"
                    >
                      <img
                        src={matched.inspectionPhotoUrl}
                        alt={`${matched.title} — Field Inspection`}
                        onError={() =>
                          setBrokenUrls((p) => ({ ...p, [matched.inspectionPhotoUrl!]: true }))
                        }
                        className="w-full max-h-80 object-contain mx-auto"
                      />
                    </button>
                  )}
                </div>
              )}
              {matched.resolutionNote && (
                <p className="text-sm text-slate-700 mt-4 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                  <span className="font-semibold text-[#0F2C59]">Resolution note: </span>
                  {matched.resolutionNote}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomPhoto(null)}
        >
          <div className="relative max-w-4xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 p-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white px-2 pb-2">
              <span className="text-xs font-mono-tabular">{zoomPhoto.label}</span>
              <button
                type="button"
                onClick={() => setZoomPhoto(null)}
                aria-label="Close full photo"
                className="p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img src={zoomPhoto.url} alt={zoomPhoto.label} className="w-full max-h-[80vh] object-contain rounded-lg bg-black" />
          </div>
        </div>
      )}
    </div>
  );
};
