import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  MapPin,
  CheckCircle2,
  ClipboardCheck,
  Award,
  ArrowRight,
  LogOut,
  Loader2,
  ShieldCheck,
  Camera,
  Play,
  UserCheck,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import {
  AMBERNATH_WARDS,
  type AppPage,
  type CivicComplaint,
  type ComplaintStatus,
  type LanguageCode,
  type UserProfile,
  type VolunteerApplication,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { statusTextColor } from '../components/StatusPrimitives';
import { db, handleFirestoreError, OperationType, uploadCivicPhoto } from '../firebase';
import { statusToWorkflowStep } from '../utils/civicLogic';
import { compressImageToJpeg, isDisplayableImageUrl } from '../utils/imageUtils';

interface VolunteerPageProps {
  language: LanguageCode;
  user: UserProfile | null;
  complaints: CivicComplaint[];
  onNavigate: (page: AppPage, ticket?: string) => void;
  onComplaintUpdated?: (updated: CivicComplaint) => void;
}

export const VolunteerPage: React.FC<VolunteerPageProps> = ({
  language,
  user,
  complaints,
  onNavigate,
  onComplaintUpdated,
}) => {
  const t = TRANSLATIONS[language];
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [ward, setWard] = useState(user?.ward || AMBERNATH_WARDS[0]);
  const [availability, setAvailability] = useState('Weekends · Morning');
  const [skills, setSkills] = useState('');
  const [motivation, setMotivation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [myApplication, setMyApplication] = useState<VolunteerApplication | null>(null);
  const [loadingApp, setLoadingApp] = useState(false);

  // Field update state for assigned tasks
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [photoDraftUrl, setPhotoDraftUrl] = useState('');
  const [photoDraftFile, setPhotoDraftFile] = useState<File | null>(null);
  const [photoDraftSizeKb, setPhotoDraftSizeKb] = useState<number | null>(null);
  const [taskBusyId, setTaskBusyId] = useState<string | null>(null);
  const [taskNotice, setTaskNotice] = useState('');
  const [taskError, setTaskError] = useState('');

  const isRegisteredVolunteer =
    user?.role === 'volunteer' && user?.volunteerStatus === 'approved';

  useEffect(() => {
    if (user?.displayName) setFullName((prev) => prev || user.displayName);
    if (user?.ward) setWard(user.ward);
  }, [user?.uid, user?.displayName, user?.ward]);

  useEffect(() => {
    let active = true;
    const uid = user?.uid;
    const loadMyApplication = async () => {
      if (!uid) {
        setMyApplication(null);
        return;
      }
      setLoadingApp(true);
      try {
        const q = query(
          collection(db, 'volunteerApplications'),
          where('userId', '==', uid),
          limit(5)
        );
        const snap = await getDocs(q);
        if (!active) return;
        if (!snap.empty) {
          const apps = snap.docs.map((d) => ({
            ...(d.data() as Omit<VolunteerApplication, 'id'>),
            id: d.id,
          }));
          const preferred =
            apps.find((a) => a.status === 'approved') ||
            apps.find((a) => a.status === 'pending') ||
            apps[0];
          setMyApplication(preferred);
        } else {
          setMyApplication(null);
        }
      } catch {
        // Keep form accessible if query fails transiently
      } finally {
        if (active) setLoadingApp(false);
      }
    };
    loadMyApplication();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const myAssignedTasks = useMemo(
    () =>
      user
        ? complaints.filter((c) => c.assignedVolunteerUid === user.uid)
        : [],
    [complaints, user]
  );

  const fieldTasks = useMemo(
    () =>
      complaints.filter(
        (c) =>
          c.status === 'admin_verified' ||
          c.status === 'assigned' ||
          c.status === 'in_progress' ||
          c.status === 'resolved'
      ),
    [complaints]
  );

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) {
      onNavigate('auth');
      return;
    }
    const resolvedName = (fullName.trim() || user.displayName || '').slice(0, 120);
    if (resolvedName.length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (motivation.trim().length < 5) {
      setErrorMsg('Please share a brief reason for volunteering (at least 5 characters).');
      return;
    }
    setSubmitting(true);
    try {
      const appRef = doc(collection(db, 'volunteerApplications'));
      const payload = {
        userId: user.uid,
        fullName: resolvedName,
        ward,
        availability: availability.trim().slice(0, 100),
        skills: skills.trim().slice(0, 300),
        motivation: motivation.trim().slice(0, 800),
        status: 'pending' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(appRef, payload);
      setMyApplication({
        id: appRef.id,
        ...payload,
      });
      setSubmitted(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit application right now.';
      setErrorMsg(`Could not submit application: ${msg}`);
      console.error('Volunteer application submit failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInspectionPhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTaskError('');
    try {
      const compressed = await compressImageToJpeg(file);
      setPhotoDraftFile(compressed.file);
      setPhotoDraftUrl(compressed.dataUrl);
      setPhotoDraftSizeKb(compressed.sizeKb);
    } catch {
      setTaskError('Could not process that photo. Please select a valid JPG, PNG, or WebP image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleTaskStatusUpdate = async (
    task: CivicComplaint,
    nextStatus: ComplaintStatus,
    options?: { includeNoteAndPhoto?: boolean }
  ) => {
    if (!user || !isRegisteredVolunteer) {
      setTaskError('Only registered and approved volunteers can update assigned work.');
      return;
    }
    setTaskBusyId(task.id);
    setTaskNotice('');
    setTaskError('');
    try {
      let finalInspectionPhotoUrl = task.inspectionPhotoUrl || '';
      const trimmedNote = options?.includeNoteAndPhoto
        ? noteDraft.trim().slice(0, 1000)
        : (task.resolutionNote || '');

      if (options?.includeNoteAndPhoto && photoDraftUrl) {
        finalInspectionPhotoUrl = photoDraftUrl;
        if (photoDraftFile) {
          try {
            const uploaded = await uploadCivicPhoto(photoDraftFile, 'inspections');
            if (uploaded) finalInspectionPhotoUrl = uploaded;
          } catch {
            // Fall back to compressed JPEG data URL so inspection photo is never lost
            finalInspectionPhotoUrl = photoDraftUrl;
          }
        }
      }

      const nextStep = statusToWorkflowStep(nextStatus);
      const patchPayload: Record<string, unknown> = {
        status: nextStatus,
        workflowStep: nextStep,
        updatedAt: serverTimestamp(),
      };
      if (trimmedNote) patchPayload.resolutionNote = trimmedNote;
      if (finalInspectionPhotoUrl) patchPayload.inspectionPhotoUrl = finalInspectionPhotoUrl;

      await updateDoc(doc(db, 'complaints', task.id), patchPayload);

      if (options?.includeNoteAndPhoto && trimmedNote.length >= 3) {
        try {
          const verRef = doc(collection(db, 'verifications'));
          await setDoc(verRef, {
            complaintId: task.id,
            volunteerUid: user.uid,
            volunteerName: user.displayName,
            type: nextStatus === 'resolved' ? 'completion' : 'inspection',
            notes: trimmedNote,
            ...(finalInspectionPhotoUrl ? { photoUrl: finalInspectionPhotoUrl } : {}),
            verified: true,
            createdAt: serverTimestamp(),
          });
        } catch {
          // Complaint update already succeeded
        }
      }

      onComplaintUpdated?.({
        ...task,
        status: nextStatus,
        workflowStep: nextStep,
        resolutionNote: trimmedNote || task.resolutionNote,
        inspectionPhotoUrl: finalInspectionPhotoUrl || task.inspectionPhotoUrl,
      });

      setTaskNotice(`Updated ${task.ticketNumber} to ${t.statuses[nextStatus]}.`);
      if (options?.includeNoteAndPhoto) {
        setActiveTaskId(null);
        setNoteDraft('');
        setPhotoDraftUrl('');
        setPhotoDraftFile(null);
        setPhotoDraftSizeKb(null);
      }
    } catch (err) {
      setTaskError(`Could not update ${task.ticketNumber}. Make sure this task is assigned to you.`);
      handleFirestoreError(err, OperationType.UPDATE, `complaints/${task.id}`);
    } finally {
      setTaskBusyId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-3xl font-bold text-[#0F2C59] mb-2">
          {t.navVolunteer}
        </h1>
        <p className="text-sm text-slate-600">
          Work is assigned exclusively to registered &amp; approved Ambernath volunteers. Check your assigned tasks, inspect ward issues, upload proof photos, and update repair progress.
        </p>
      </div>

      {/* Current Volunteer Registration Status Banner */}
      {user && (
        <div
          className={`mb-8 rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isRegisteredVolunteer
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : myApplication?.status === 'pending'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <div className="flex items-start gap-3">
            {isRegisteredVolunteer ? (
              <UserCheck className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
            ) : myApplication?.status === 'pending' ? (
              <Clock className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
            ) : (
              <Users className="w-5 h-5 text-[#0F2C59] shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold text-sm">
                {isRegisteredVolunteer
                  ? 'Registered Volunteer · Approved for Field Work'
                  : myApplication?.status === 'pending'
                    ? 'Volunteer Application Pending Approval'
                    : 'Not Registered as a Volunteer Yet'}
              </p>
              <p className="text-xs opacity-85 mt-0.5">
                {isRegisteredVolunteer
                  ? `You can view and update complaints assigned to you (${myAssignedTasks.length} assigned).`
                  : myApplication?.status === 'pending'
                    ? 'Once the municipal admin approves your application, complaints can be assigned to you.'
                    : 'Register using the form on the right. Only approved registered volunteers can receive assigned tasks.'}
              </p>
            </div>
          </div>
          {isRegisteredVolunteer && (
            <span className="font-mono-tabular text-xs font-bold text-[#047857] whitespace-nowrap">
              {myAssignedTasks.length} assigned task{myAssignedTasks.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
      )}

      {taskNotice && (
        <div className="mb-6 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
          <span>{taskNotice}</span>
        </div>
      )}
      {taskError && (
        <div className="mb-6 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{taskError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Assigned Tasks & Field Queue */}
        <div className="lg:col-span-7 space-y-8">
          {/* My Assigned Work */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0F2C59]">
                My Assigned Work
              </h2>
              <span className="text-xs font-mono-tabular text-slate-500">
                {myAssignedTasks.length} task{myAssignedTasks.length === 1 ? '' : 's'}
              </span>
            </div>

            {myAssignedTasks.length === 0 ? (
              <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50/50">
                <p className="text-sm font-semibold text-slate-800 mb-1">
                  {isRegisteredVolunteer
                    ? 'No work assigned to you yet.'
                    : 'Only registered & approved volunteers receive assigned work.'}
                </p>
                <p className="text-xs text-slate-500">
                  {isRegisteredVolunteer
                    ? 'When the admin assigns a complaint to you, it will appear right here with inspection controls.'
                    : 'Submit your volunteer application to get approved and start receiving ward assignments.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myAssignedTasks.map((task) => {
                  const isEditing = activeTaskId === task.id;
                  const canEdit =
                    isRegisteredVolunteer &&
                    (task.status === 'assigned' ||
                      task.status === 'in_progress' ||
                      task.status === 'resolved');
                  return (
                    <div
                      key={task.id}
                      className="border-2 border-[#0F2C59]/15 rounded-xl p-5 bg-white space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono-tabular font-bold text-[#0F2C59]">
                              {task.ticketNumber}
                            </span>
                            <span>·</span>
                            <span className={`font-semibold ${statusTextColor(task.status)}`}>
                              {t.statuses[task.status]}
                            </span>
                            <span>·</span>
                            <span>{t.categories[task.category]}</span>
                          </div>
                          <h3 className="font-semibold text-slate-900">{task.title}</h3>
                          <p className="text-xs text-slate-600">{task.landmark}</p>
                          <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                            {task.ward}
                          </p>
                          {task.resolutionNote && (
                            <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 mt-1">
                              Note: {task.resolutionNote}
                            </p>
                          )}
                        </div>
                        {isDisplayableImageUrl(task.beforePhotoUrl) && (
                          <img
                            src={task.beforePhotoUrl}
                            alt={task.title}
                            className="w-24 h-20 object-cover rounded-lg border border-slate-200 shrink-0"
                          />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        {canEdit && task.status === 'assigned' && (
                          <button
                            type="button"
                            disabled={taskBusyId === task.id}
                            onClick={() => handleTaskStatusUpdate(task, 'in_progress')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {taskBusyId === task.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Play className="w-3.5 h-3.5" />
                            )}
                            Start Work
                          </button>
                        )}
                        {canEdit && task.status === 'in_progress' && (
                          <button
                            type="button"
                            disabled={taskBusyId === task.id}
                            onClick={() => handleTaskStatusUpdate(task, 'resolved')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {taskBusyId === task.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            Mark Resolved
                          </button>
                        )}
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setActiveTaskId(null);
                              } else {
                                setActiveTaskId(task.id);
                                setNoteDraft(task.resolutionNote || '');
                                setPhotoDraftUrl('');
                                setPhotoDraftFile(null);
                                setPhotoDraftSizeKb(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            {isEditing ? 'Cancel Update' : 'Add Photo / Note'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onNavigate('track', task.ticketNumber)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0F2C59] text-[#0F2C59] hover:bg-blue-50 text-xs font-semibold cursor-pointer"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          View Ticket
                        </button>
                      </div>

                      {isEditing && (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Field Inspection / Completion Note
                            </label>
                            <textarea
                              rows={2}
                              maxLength={1000}
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Describe inspection findings or repair status..."
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                              <Camera className="w-3.5 h-3.5 text-[#0F2C59]" />
                              {photoDraftUrl ? 'Change Photo' : 'Attach Field Photo'}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleInspectionPhotoPick}
                                className="hidden"
                              />
                            </label>
                            {photoDraftSizeKb !== null && (
                              <span className="text-[11px] font-medium text-emerald-700">
                                Photo ready · {photoDraftSizeKb} KB JPEG
                              </span>
                            )}
                          </div>
                          {photoDraftUrl && (
                            <img
                              src={photoDraftUrl}
                              alt="Inspection preview"
                              className="max-h-40 rounded-lg border border-slate-200 bg-white object-contain"
                            />
                          )}
                          <button
                            type="button"
                            disabled={taskBusyId === task.id}
                            onClick={() =>
                              handleTaskStatusUpdate(task, task.status, {
                                includeNoteAndPhoto: true,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2C59] hover:bg-[#173D7A] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {taskBusyId === task.id && (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            )}
                            Save Field Update
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* All Assigned Field Work Overview */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0F2C59]">
                All Active Field Work
              </h2>
              <span className="text-xs font-mono-tabular text-slate-500">
                {fieldTasks.length} tasks
              </span>
            </div>

            <div className="space-y-3">
              {fieldTasks.map((task) => (
                <div
                  key={task.id}
                  className="border border-slate-200 rounded-xl p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-mono-tabular font-semibold text-slate-800">
                        {task.ticketNumber}
                      </span>
                      <span>·</span>
                      <span className={`font-semibold ${statusTextColor(task.status)}`}>
                        {t.statuses[task.status]}
                      </span>
                      <span>·</span>
                      <span>{t.categories[task.category]}</span>
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">{task.title}</h3>
                    <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                      {task.ward}
                    </p>
                    <p className="text-xs mt-1.5 font-medium">
                      {task.assignedVolunteerName ? (
                        <span className="inline-flex items-center gap-1 text-[#047857]">
                          <UserCheck className="w-3.5 h-3.5" />
                          Assigned to: {task.assignedVolunteerName}
                        </span>
                      ) : (
                        <span className="text-slate-500">
                          Awaiting registered volunteer assignment
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('track', task.ticketNumber)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#0F2C59] text-[#0F2C59] hover:bg-blue-50 text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Volunteer Registration Form */}
        <div className="lg:col-span-5">
          <div className="border border-slate-200 rounded-xl p-6 bg-slate-50 sticky top-24">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-[#0F2C59] text-white flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F2C59]">{t.joinVolunteer}</h2>
                <p className="text-xs text-slate-500">Ward-level field verification registration</p>
              </div>
            </div>

            {loadingApp ? (
              <div className="py-6 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Checking registration status...
              </div>
            ) : isRegisteredVolunteer ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center space-y-1.5">
                <UserCheck className="w-8 h-8 text-[#047857] mx-auto mb-1" />
                <p className="font-semibold text-emerald-900">You are a Registered Volunteer</p>
                <p className="text-xs text-emerald-800">
                  Approved for {user.ward}. Any work assigned to you by the municipal admin will appear under &quot;My Assigned Work&quot;.
                </p>
              </div>
            ) : submitted || myApplication?.status === 'pending' ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center space-y-1.5">
                <CheckCircle2 className="w-8 h-8 text-[#047857] mx-auto mb-1" />
                <p className="font-semibold text-emerald-900">Application Pending Review</p>
                <p className="text-xs text-emerald-800">
                  Our municipal admin team will review your application for{' '}
                  {myApplication?.ward || ward} and approve your registered volunteer access.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                {myApplication?.status === 'rejected' && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    Your previous application was not approved. You may submit an updated application below.
                  </p>
                )}
                {!user && (
                  <p className="text-xs text-[#0F2C59] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    Sign in first so your volunteer application links securely to your civic profile.
                  </p>
                )}
                {errorMsg && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Ward</label>
                  <select
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {AMBERNATH_WARDS.map((w) => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Availability</label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option>Weekends · Morning</option>
                    <option>Weekdays · Evening</option>
                    <option>Flexible · Any Day</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Skills (Optional)</label>
                  <input
                    type="text"
                    maxLength={300}
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Civil engineering, community outreach, photography..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Why join?</label>
                  <textarea
                    required
                    rows={3}
                    maxLength={800}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="Share how you'd like to help improve your Ambernath ward..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {user ? 'Submit Application' : 'Sign In & Apply'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface CitizenDashboardPageProps {
  language: LanguageCode;
  user: UserProfile | null;
  complaints: CivicComplaint[];
  onNavigate: (page: AppPage, ticket?: string) => void;
  onSignOut: () => void;
}

export const CitizenDashboardPage: React.FC<CitizenDashboardPageProps> = ({
  language,
  user,
  complaints,
  onNavigate,
  onSignOut,
}) => {
  const t = TRANSLATIONS[language];

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-full bg-blue-50 text-[#0F2C59] flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#0F2C59] mb-2">{t.authRequiredTitle}</h1>
        <p className="text-sm text-slate-600 mb-6">{t.authRequiredDesc}</p>
        <button
          type="button"
          onClick={() => onNavigate('auth')}
          className="px-6 py-2.5 rounded-lg bg-[#0F2C59] text-white text-sm font-semibold cursor-pointer"
        >
          {t.navLogin}
        </button>
      </div>
    );
  }

  const myComplaints = complaints.filter((c) => c.reporterUid === user.uid);
  const myResolved = myComplaints.filter(
    (c) => c.status === 'resolved' || c.status === 'citizen_verified' || c.status === 'rewarded'
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] mb-1">
            {user.role.toUpperCase()} · {user.ward}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0F2C59]">
            Welcome, {user.displayName}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="px-4 py-2 rounded-lg bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
          >
            {t.ctaReport}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {t.navLogout}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <div className="border border-slate-200 rounded-xl p-5 bg-white">
          <p className="text-xs text-slate-500 mb-1">My Submitted Reports</p>
          <p className="font-mono-tabular text-3xl font-bold text-[#0F2C59]">{myComplaints.length}</p>
        </div>
        <div className="border border-slate-200 rounded-xl p-5 bg-white">
          <p className="text-xs text-slate-500 mb-1">Resolved Reports</p>
          <p className="font-mono-tabular text-3xl font-bold text-[#047857]">{myResolved}</p>
        </div>
        <div className="border border-slate-200 rounded-xl p-5 bg-white flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 mb-1">Reward Wallet Balance</p>
            <p className="font-mono-tabular text-3xl font-bold text-[#C2410C]">
              ₹{user.walletBalance.toLocaleString('en-IN')}
            </p>
          </div>
          <Award className="w-8 h-8 text-[#EA580C]" />
        </div>
      </div>

      <h2 className="font-display text-xl font-bold text-[#0F2C59] mb-4">My Complaints</h2>
      {myComplaints.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-10 text-center">
          <p className="text-slate-700 font-medium mb-1">You haven&apos;t submitted a complaint yet.</p>
          <p className="text-xs text-slate-500 mb-4">
            Report a pothole, broken streetlight, or garbage spot in Ambernath to start tracking progress.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0F2C59] text-white text-sm font-semibold cursor-pointer"
          >
            {t.ctaReport}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white divide-y divide-slate-200">
          {myComplaints.map((c) => (
            <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 mb-0.5">
                  <span className="font-mono-tabular font-semibold text-slate-800">{c.ticketNumber}</span>
                  {' · '}
                  <span className={`font-semibold ${statusTextColor(c.status)}`}>{t.statuses[c.status]}</span>
                  {' · '}
                  Step {c.workflowStep}/8
                </p>
                <p className="font-medium text-slate-900">{c.title}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('track', c.ticketNumber)}
                className="text-sm font-semibold text-[#0F2C59] hover:text-[#EA580C] whitespace-nowrap cursor-pointer"
              >
                {t.trackBtn} →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
