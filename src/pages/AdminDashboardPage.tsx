import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  ShieldCheck,
  Download,
  Database,
  Loader2,
  Award,
  CheckCircle2,
  Users,
  UserCheck,
  XCircle,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import {
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  serverTimestamp,
  collection,
} from 'firebase/firestore';
import {
  MUNICIPAL_DEPARTMENTS,
  type AppPage,
  type CivicComplaint,
  type ComplaintStatus,
  type ImpactLevel,
  type LanguageCode,
  type UserProfile,
  type VolunteerApplication,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { aggregateByCategory, aggregateByWard, statusToWorkflowStep } from '../utils/civicLogic';
import { INITIAL_PUBLIC_META, REGISTERED_VOLUNTEER_DIRECTORY, SAMPLE_COMPLAINTS } from '../data/seedData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { statusTextColor } from '../components/StatusPrimitives';

const PIE_COLORS = ['#0F2C59', '#EA580C', '#047857', '#1D4ED8', '#CA8A04', '#64748B', '#B91C1C', '#0284C7'];

interface AdminDashboardPageProps {
  language: LanguageCode;
  user: UserProfile | null;
  isAdmin: boolean;
  complaints: CivicComplaint[];
  onNavigate: (page: AppPage) => void;
  onComplaintUpdated: (updated: CivicComplaint) => void;
  onComplaintDeleted?: (id: string) => void;
  onSeedComplete: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  language,
  user,
  isAdmin,
  complaints,
  onNavigate,
  onComplaintUpdated,
  onComplaintDeleted,
  onSeedComplete,
}) => {
  const t = TRANSLATIONS[language];
  const [busyId, setBusyId] = useState<string | null>(null);
  const [volBusyId, setVolBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<CivicComplaint | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [registeredVolunteers, setRegisteredVolunteers] = useState<UserProfile[]>([]);
  const [volunteerApps, setVolunteerApps] = useState<VolunteerApplication[]>([]);
  const [loadingVolunteers, setLoadingVolunteers] = useState(false);
  const autoSeededVolunteersRef = useRef(false);

  const seedDefaultVolunteers = useCallback(async (knownUids: Set<string>) => {
    const missing = REGISTERED_VOLUNTEER_DIRECTORY.filter((vol) => !knownUids.has(vol.uid));
    if (missing.length === 0) return 0;

    // Single parallel check for which default volunteer docs actually do not exist yet
    const checks = await Promise.all(
      missing.map(async (vol) => {
        const snap = await getDoc(doc(db, 'users', vol.uid));
        return snap.exists() ? null : vol;
      })
    );
    const toCreate = checks.filter((v): v is (typeof missing)[number] => v !== null);
    if (toCreate.length === 0) return 0;

    const batch = writeBatch(db);
    for (const vol of toCreate) {
      batch.set(doc(db, 'users', vol.uid), {
        uid: vol.uid,
        displayName: vol.displayName,
        role: 'volunteer',
        ward: vol.ward,
        language: 'en',
        walletBalance: 0,
        totalPoints: 0,
        volunteerStatus: 'approved',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return toCreate.length;
  }, []);

  const loadVolunteerDirectory = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingVolunteers(true);
    try {
      const volQuery = query(
        collection(db, 'users'),
        where('volunteerStatus', '==', 'approved'),
        limit(100)
      );
      const appQuery = query(collection(db, 'volunteerApplications'), limit(100));

      const [volSnap, appSnap] = await Promise.all([getDocs(volQuery), getDocs(appQuery)]);

      let vols: UserProfile[] = volSnap.docs
        .map((d) => ({ ...(d.data() as UserProfile), uid: d.id }))
        .filter((u) => u.role === 'volunteer' && u.volunteerStatus === 'approved')
        .sort((a, b) => a.displayName.localeCompare(b.displayName));

      // Auto-register the 10 named Ambernath volunteers once if none exist yet
      if (vols.length === 0 && !autoSeededVolunteersRef.current) {
        autoSeededVolunteersRef.current = true;
        const added = await seedDefaultVolunteers(new Set());
        if (added > 0) {
          vols = REGISTERED_VOLUNTEER_DIRECTORY.map((vol) => ({
            uid: vol.uid,
            displayName: vol.displayName,
            role: 'volunteer' as const,
            ward: vol.ward,
            language: 'en' as const,
            walletBalance: 0,
            totalPoints: 0,
            volunteerStatus: 'approved' as const,
          })).sort((a, b) => a.displayName.localeCompare(b.displayName));
        }
      }

      const apps: VolunteerApplication[] = appSnap.docs
        .map((d) => ({ ...(d.data() as Omit<VolunteerApplication, 'id'>), id: d.id }))
        .sort((a, b) => {
          if (a.status === 'pending' && b.status !== 'pending') return -1;
          if (a.status !== 'pending' && b.status === 'pending') return 1;
          return a.fullName.localeCompare(b.fullName);
        });

      setRegisteredVolunteers(vols);
      setVolunteerApps(apps);
    } catch (err) {
      setErrorMsg('Unable to load volunteer directory. Please refresh and try again.');
      console.error('loadVolunteerDirectory failed:', err);
    } finally {
      setLoadingVolunteers(false);
    }
  }, [isAdmin, seedDefaultVolunteers]);

  useEffect(() => {
    loadVolunteerDirectory();
  }, [loadVolunteerDirectory]);

  const wardStats = useMemo(() => aggregateByWard(complaints), [complaints]);
  const categoryStats = useMemo(
    () =>
      aggregateByCategory(complaints).map((row) => ({
        name: t.categories[row.category as keyof typeof t.categories] || row.category,
        count: row.count,
      })),
    [complaints, t.categories]
  );

  const pendingApps = useMemo(
    () => volunteerApps.filter((a) => a.status === 'pending'),
    [volunteerApps]
  );

  const volunteerWorkload = useMemo(() => {
    const map: Record<string, { active: number; resolved: number }> = {};
    for (const c of complaints) {
      if (!c.assignedVolunteerUid) continue;
      if (!map[c.assignedVolunteerUid]) {
        map[c.assignedVolunteerUid] = { active: 0, resolved: 0 };
      }
      if (c.status === 'resolved' || c.status === 'citizen_verified' || c.status === 'rewarded') {
        map[c.assignedVolunteerUid].resolved += 1;
      } else if (c.status !== 'rejected') {
        map[c.assignedVolunteerUid].active += 1;
      }
    }
    return map;
  }, [complaints]);

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 rounded-full bg-amber-50 text-[#C2410C] flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#0F2C59] mb-2">{t.adminOnlyTitle}</h1>
        <p className="text-sm text-slate-600 mb-6">{t.adminOnlyDesc}</p>
        {!user && (
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="px-6 py-2.5 rounded-lg bg-[#0F2C59] text-white text-sm font-semibold cursor-pointer"
          >
            {t.navLogin}
          </button>
        )}
      </div>
    );
  }

  const handleReviewApplication = async (
    app: VolunteerApplication,
    decision: 'approved' | 'rejected'
  ) => {
    setVolBusyId(app.id);
    setNotice('');
    setErrorMsg('');
    try {
      await updateDoc(doc(db, 'volunteerApplications', app.id), {
        status: decision,
        updatedAt: serverTimestamp(),
      });

      if (decision === 'approved') {
        const targetUserRef = doc(db, 'users', app.userId);
        const targetSnap = await getDoc(targetUserRef);
        let updatedProfile: UserProfile | null = null;
        if (targetSnap.exists()) {
          const targetData = targetSnap.data() as UserProfile;
          const nextRole = targetData.role === 'admin' ? 'admin' : 'volunteer';
          await updateDoc(targetUserRef, {
            role: nextRole,
            volunteerStatus: 'approved',
            ward: app.ward || targetData.ward,
            updatedAt: serverTimestamp(),
          });
          if (nextRole === 'volunteer') {
            updatedProfile = {
              ...targetData,
              uid: app.userId,
              role: 'volunteer',
              volunteerStatus: 'approved',
              ward: app.ward || targetData.ward,
            };
          }
        }
        setVolunteerApps((prev) =>
          prev.map((a) => (a.id === app.id ? { ...a, status: 'approved' } : a))
        );
        if (updatedProfile) {
          setRegisteredVolunteers((prev) => {
            const exists = prev.some((v) => v.uid === updatedProfile!.uid);
            const next = exists
              ? prev.map((v) => (v.uid === updatedProfile!.uid ? updatedProfile! : v))
              : [...prev, updatedProfile!];
            return next.sort((a, b) => a.displayName.localeCompare(b.displayName));
          });
        }
        setNotice(`Approved ${app.fullName} as a registered volunteer for ${app.ward}.`);
      } else {
        setVolunteerApps((prev) =>
          prev.map((a) => (a.id === app.id ? { ...a, status: 'rejected' } : a))
        );
        setNotice(`Marked ${app.fullName}'s volunteer application as rejected.`);
      }
    } catch (err) {
      setErrorMsg(`Could not update application for ${app.fullName}.`);
      console.error('handleReviewApplication failed:', err);
    } finally {
      setVolBusyId(null);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setNotice('');
    setErrorMsg('');
    try {
      const checks = await Promise.all(
        SAMPLE_COMPLAINTS.map(async (sample) => {
          const snap = await getDoc(doc(db, 'complaints', sample.id));
          return { sample, exists: snap.exists() };
        })
      );
      const missing = checks.filter((c) => !c.exists).map((c) => c.sample);
      const existingCount = checks.length - missing.length;

      const batch = writeBatch(db);
      for (const sample of missing) {
        batch.set(doc(db, 'complaints', sample.id), {
          ticketNumber: sample.ticketNumber,
          title: sample.title,
          description: sample.description,
          category: sample.category,
          ward: sample.ward,
          landmark: sample.landmark,
          lat: sample.lat,
          lng: sample.lng,
          status: sample.status,
          workflowStep: sample.workflowStep,
          impactLevel: sample.impactLevel,
          rewardAmount: sample.rewardAmount,
          rewardStatus: sample.rewardStatus,
          ...(sample.beforePhotoUrl ? { beforePhotoUrl: sample.beforePhotoUrl } : {}),
          ...(sample.afterPhotoUrl ? { afterPhotoUrl: sample.afterPhotoUrl } : {}),
          reporterUid: sample.reporterUid,
          reporterName: sample.reporterName,
          ...(sample.assignedDepartment ? { assignedDepartment: sample.assignedDepartment } : {}),
          ...(sample.assignedVolunteerUid ? { assignedVolunteerUid: sample.assignedVolunteerUid } : {}),
          ...(sample.assignedVolunteerName ? { assignedVolunteerName: sample.assignedVolunteerName } : {}),
          ...(sample.resolutionNote ? { resolutionNote: sample.resolutionNote } : {}),
          citizenVerified: sample.citizenVerified,
          duplicateFlag: sample.duplicateFlag,
          isPublic: true,
          isDemo: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'appMeta', 'publicStats'), {
        ...INITIAL_PUBLIC_META,
        seeded: true,
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'appMeta', 'seedStatus'), {
        seeded: true,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      const addedVolunteers = await seedDefaultVolunteers(new Set(registeredVolunteers.map((v) => v.uid)));
      const volSummary =
        addedVolunteers > 0
          ? ` and added ${addedVolunteers} registered volunteer${addedVolunteers === 1 ? '' : 's'}`
          : '';
      setNotice(
        missing.length > 0
          ? `Seeded ${missing.length} new sample complaint${missing.length === 1 ? '' : 's'}${existingCount > 0 ? ` (${existingCount} already existed)` : ''}${volSummary}.`
          : `All ${existingCount} sample complaints are already in Firestore${volSummary}.`
      );
      if (addedVolunteers > 0) {
        await loadVolunteerDirectory();
      }
      onSeedComplete();
    } catch (err) {
      setErrorMsg('Failed to seed sample complaints. Please verify you are signed in with the admin account.');
      handleFirestoreError(err, OperationType.WRITE, 'complaints/seed');
    } finally {
      setSeeding(false);
    }
  };

  const handleUpdateComplaint = async (
    item: CivicComplaint,
    patch: {
      status?: ComplaintStatus;
      assignedDepartment?: string;
      assignedVolunteerUid?: string;
      impactLevel?: ImpactLevel;
      rewardApprove?: boolean;
    }
  ) => {
    setBusyId(item.id);
    setNotice('');
    setErrorMsg('');
    try {
      let nextVolunteerUid = item.assignedVolunteerUid ?? '';
      let nextVolunteerName = item.assignedVolunteerName ?? '';
      let autoAssignStatus = false;

      if (patch.assignedVolunteerUid !== undefined) {
        if (!patch.assignedVolunteerUid) {
          nextVolunteerUid = '';
          nextVolunteerName = '';
        } else {
          const matchedVolunteer = registeredVolunteers.find(
            (v) => v.uid === patch.assignedVolunteerUid
          );
          if (!matchedVolunteer) {
            setErrorMsg('Only registered and approved volunteers can be assigned work.');
            setBusyId(null);
            return;
          }
          nextVolunteerUid = matchedVolunteer.uid;
          nextVolunteerName = matchedVolunteer.displayName;
          if (item.status === 'reported' || item.status === 'admin_verified') {
            autoAssignStatus = true;
          }
        }
      }

      const nextStatus: ComplaintStatus = patch.rewardApprove
        ? 'rewarded'
        : patch.status ?? (autoAssignStatus ? 'assigned' : item.status);
      const nextStep = patch.rewardApprove ? 8 : statusToWorkflowStep(nextStatus);
      const nextImpact = patch.impactLevel ?? item.impactLevel;
      const nextRewardAmount = nextImpact === 'high' ? 100 : 0;
      const nextRewardStatus = patch.rewardApprove ? 'approved' : item.rewardStatus;

      const updatePayload: Record<string, unknown> = {
        status: nextStatus,
        workflowStep: nextStep,
        assignedDepartment: patch.assignedDepartment ?? item.assignedDepartment ?? '',
        impactLevel: nextImpact,
        rewardAmount: nextRewardAmount,
        rewardStatus: nextRewardStatus,
        updatedAt: serverTimestamp(),
      };

      if (patch.assignedVolunteerUid !== undefined) {
        updatePayload.assignedVolunteerUid = nextVolunteerUid;
        updatePayload.assignedVolunteerName = nextVolunteerName;
      }

      await updateDoc(doc(db, 'complaints', item.id), updatePayload);

      if (patch.rewardApprove && user) {
        const txRef = doc(collection(db, 'rewardTransactions'));
        await setDoc(txRef, {
          userId: item.reporterUid,
          userName: item.reporterName,
          complaintId: item.id,
          ticketNumber: item.ticketNumber,
          amount: nextRewardAmount,
          type: nextImpact === 'high' ? 'high_impact' : 'basic_complaint',
          status: 'approved',
          reason:
            nextImpact === 'high'
              ? 'High-impact verified civic contribution'
              : 'Verified basic civic complaint',
          approvedBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      onComplaintUpdated({
        ...item,
        status: nextStatus,
        workflowStep: nextStep,
        assignedDepartment: patch.assignedDepartment ?? item.assignedDepartment,
        assignedVolunteerUid: nextVolunteerUid || undefined,
        assignedVolunteerName: nextVolunteerName || undefined,
        impactLevel: nextImpact,
        rewardAmount: nextRewardAmount,
        rewardStatus: nextRewardStatus,
      });

      if (patch.assignedVolunteerUid !== undefined) {
        setNotice(
          nextVolunteerName
            ? `Assigned ${item.ticketNumber} to registered volunteer ${nextVolunteerName}.`
            : `Removed volunteer assignment from ${item.ticketNumber}.`
        );
      } else {
        setNotice(`Updated ${item.ticketNumber} successfully.`);
      }
    } catch (err) {
      setErrorMsg(`Could not update ${item.ticketNumber}.`);
      handleFirestoreError(err, OperationType.UPDATE, `complaints/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/reports/monthly-csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ complaints }),
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ambernath-civic-report-${new Date().toISOString().slice(0, 7)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C] mb-1">
            Municipal Command Center · RBAC Verified
          </p>
          <h1 className="font-display text-3xl font-bold text-[#0F2C59]">
            {t.navAdmin} Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedDatabase}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 cursor-pointer"
          >
            {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4 text-[#0F2C59]" />}
            {t.seedDemoBtn}
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2C59] hover:bg-[#173D7A] text-white text-sm font-semibold cursor-pointer"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {t.exportCsv}
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-slate-200 rounded-xl p-6 bg-white">
          <h2 className="font-display text-lg font-bold text-[#0F2C59] mb-1">
            Ward-wise Resolution Performance
          </h2>
          <p className="text-xs text-slate-500 mb-5">Resolved vs. pending civic complaints by Ambernath ward</p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="shortWard" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="resolved" name="Resolved" fill="#047857" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#EA580C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 border border-slate-200 rounded-xl p-6 bg-white">
          <h2 className="font-display text-lg font-bold text-[#0F2C59] mb-1">
            Issues by Category
          </h2>
          <p className="text-xs text-slate-500 mb-5">Distribution across municipal departments</p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryStats}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={92}
                  label
                >
                  {categoryStats.map((_entry, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Registered Volunteers & Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 border border-slate-200 rounded-xl bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#EA580C]" />
              <h2 className="font-display text-lg font-bold text-[#0F2C59]">
                Pending Volunteer Applications
              </h2>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#C2410C]">
              {pendingApps.length} pending
            </span>
          </div>

          <div className="p-5 space-y-3 max-h-[340px] overflow-y-auto">
            {loadingVolunteers ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading applications...
              </div>
            ) : pendingApps.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No pending volunteer applications right now.
              </p>
            ) : (
              pendingApps.map((app) => (
                <div
                  key={app.id}
                  className="border border-slate-200 rounded-lg p-4 space-y-2.5 bg-slate-50/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{app.fullName}</p>
                      <p className="text-xs text-slate-600">{app.ward}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {app.availability}
                        {app.skills ? ` · ${app.skills}` : ''}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600">{app.motivation}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={volBusyId === app.id}
                      onClick={() => handleReviewApplication(app, 'approved')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {volBusyId === app.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <UserCheck className="w-3.5 h-3.5" />
                      )}
                      Approve Volunteer
                    </button>
                    <button
                      type="button"
                      disabled={volBusyId === app.id}
                      onClick={() => handleReviewApplication(app, 'rejected')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-6 border border-slate-200 rounded-xl bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#047857]" />
              <h2 className="font-display text-lg font-bold text-[#0F2C59]">
                Registered Volunteers
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              {registeredVolunteers.length < 10 && (
                <button
                  type="button"
                  disabled={loadingVolunteers || volBusyId === 'seed-10'}
                  onClick={async () => {
                    setVolBusyId('seed-10');
                    setErrorMsg('');
                    setNotice('');
                    try {
                      const existing = new Set(registeredVolunteers.map((v) => v.uid));
                      const added = await seedDefaultVolunteers(existing);
                      await loadVolunteerDirectory();
                      setNotice(
                        added > 0
                          ? `Added ${added} registered volunteer${added === 1 ? '' : 's'} to the assignment list.`
                          : 'All 10 default registered volunteers are already added.'
                      );
                    } catch (err) {
                      setErrorMsg('Could not add default registered volunteers.');
                      handleFirestoreError(err, OperationType.WRITE, 'users/seed-volunteers');
                    } finally {
                      setVolBusyId(null);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#0F2C59] text-[#0F2C59] hover:bg-blue-50 text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                >
                  {volBusyId === 'seed-10' && <Loader2 className="w-3 h-3 animate-spin" />}
                  Add 10 Volunteers
                </button>
              )}
              <span className="font-mono-tabular text-xs font-semibold text-[#047857]">
                {registeredVolunteers.length} approved
              </span>
            </div>
          </div>

          <div className="p-5 space-y-2.5 max-h-[340px] overflow-y-auto">
            {loadingVolunteers ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading volunteers...
              </div>
            ) : registeredVolunteers.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No registered volunteers approved yet. Approve an application to enable work assignment.
              </p>
            ) : (
              registeredVolunteers.map((vol) => {
                const load = volunteerWorkload[vol.uid] || { active: 0, resolved: 0 };
                return (
                  <div
                    key={vol.uid}
                    className="border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">
                        {vol.displayName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{vol.ward}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs font-mono-tabular">
                      <span className="text-[#C2410C] font-semibold">{load.active} active</span>
                      <span className="text-[#047857] font-semibold">{load.resolved} done</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Complaint Management Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F2C59]">
              Manage Citizen Complaints & Assign Volunteers
            </h2>
            <p className="text-xs text-slate-500">
              Only registered & approved volunteers appear in the assignment dropdown.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-slate-500">{complaints.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Ticket & Issue</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Assigned Volunteer</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Impact / Reward</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {complaints.map((item) => {
                const sortedVols = [...registeredVolunteers].sort((a, b) => {
                  const aSame = a.ward === item.ward ? 0 : 1;
                  const bSame = b.ward === item.ward ? 0 : 1;
                  if (aSame !== bSame) return aSame - bSame;
                  return a.displayName.localeCompare(b.displayName);
                });
                const currentIsRegistered = registeredVolunteers.some(
                  (v) => v.uid === item.assignedVolunteerUid
                );
                return (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5 max-w-[240px]">
                      <p className="font-mono-tabular text-xs font-bold text-[#0F2C59]">
                        {item.ticketNumber}
                        {item.duplicateFlag && <span className="text-amber-700 ml-1.5">· DUP</span>}
                      </p>
                      <p className="font-medium text-slate-900 truncate">{item.title}</p>
                      <p className="text-xs text-slate-500 truncate">{item.ward}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={item.assignedDepartment || ''}
                        disabled={busyId === item.id}
                        onChange={(e) =>
                          handleUpdateComplaint(item, { assignedDepartment: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs max-w-[170px]"
                      >
                        <option value="">Unassigned</option>
                        {MUNICIPAL_DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>{dept}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={currentIsRegistered ? item.assignedVolunteerUid || '' : ''}
                        disabled={busyId === item.id || registeredVolunteers.length === 0}
                        onChange={(e) =>
                          handleUpdateComplaint(item, { assignedVolunteerUid: e.target.value })
                        }
                        aria-label={`Assign registered volunteer for ${item.ticketNumber}`}
                        className="px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs max-w-[190px] disabled:bg-slate-100 disabled:text-slate-400"
                      >
                        <option value="">
                          {registeredVolunteers.length === 0 ? 'No approved volunteers' : 'Unassigned'}
                        </option>
                        {sortedVols.map((vol) => {
                          const shortWard = vol.ward.split(' - ')[0] || vol.ward;
                          const isSameWard = vol.ward === item.ward;
                          return (
                            <option key={vol.uid} value={vol.uid}>
                              {vol.displayName} ({shortWard}){isSameWard ? ' ★' : ''}
                            </option>
                          );
                        })}
                      </select>
                      {item.assignedVolunteerName && (
                        <p className="text-[11px] text-emerald-700 font-medium mt-1 truncate max-w-[190px]">
                          Assigned: {item.assignedVolunteerName}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={item.status}
                        disabled={busyId === item.id}
                        onChange={(e) =>
                          handleUpdateComplaint(item, { status: e.target.value as ComplaintStatus })
                        }
                        className={`px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold ${statusTextColor(item.status)}`}
                      >
                        <option value="reported">Reported</option>
                        <option value="admin_verified">Admin Verified</option>
                        <option value="assigned">Assigned</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="citizen_verified">Citizen Verified</option>
                        <option value="rewarded">Rewarded</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={item.impactLevel}
                        disabled={busyId === item.id}
                        onChange={(e) =>
                          handleUpdateComplaint(item, { impactLevel: e.target.value as ImpactLevel })
                        }
                        className="px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-mono-tabular"
                      >
                        <option value="basic">Basic · ₹0</option>
                        <option value="high">High · ₹100</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {item.rewardStatus !== 'approved' && !item.duplicateFlag ? (
                          <button
                            type="button"
                            disabled={busyId === item.id || deletingId === item.id}
                            onClick={() => handleUpdateComplaint(item, { rewardApprove: true })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            <Award className="w-3.5 h-3.5" />
                            Approve ₹{item.impactLevel === 'high' ? 100 : 0}
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-slate-500">
                            {item.duplicateFlag ? 'Duplicate' : 'Paid'}
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={busyId === item.id || deletingId === item.id}
                          onClick={() => setConfirmDelete(item)}
                          title={`Delete ${item.ticketNumber}`}
                          aria-label={`Delete complaint ${item.ticketNumber}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold cursor-pointer disabled:opacity-60"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !deletingId && setConfirmDelete(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Delete Complaint?
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  This will permanently remove{' '}
                  <span className="font-mono-tabular font-bold text-[#0F2C59]">
                    {confirmDelete.ticketNumber}
                  </span>{' '}
                  from Firestore and the public board. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-0.5">
              <p className="font-semibold text-slate-900 truncate">{confirmDelete.title}</p>
              <p className="text-slate-500 truncate">{confirmDelete.ward}</p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={async () => {
                  const target = confirmDelete;
                  setDeletingId(target.id);
                  setNotice('');
                  setErrorMsg('');
                  try {
                    await deleteDoc(doc(db, 'complaints', target.id));
                    onComplaintDeleted?.(target.id);
                    setNotice(`Deleted complaint ${target.ticketNumber}.`);
                    setConfirmDelete(null);
                  } catch (err) {
                    setErrorMsg(`Could not delete ${target.ticketNumber}. Please make sure you are signed in as admin.`);
                    handleFirestoreError(err, OperationType.DELETE, `complaints/${target.id}`);
                  } finally {
                    setDeletingId(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {deletingId && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete Complaint
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
