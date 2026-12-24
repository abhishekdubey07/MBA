import React, { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { doc, setDoc, updateDoc, serverTimestamp, collection } from 'firebase/firestore';
import {
  MUNICIPAL_DEPARTMENTS,
  type AppPage,
  type CivicComplaint,
  type ComplaintStatus,
  type ImpactLevel,
  type LanguageCode,
  type UserProfile,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { aggregateByCategory, aggregateByWard, statusToWorkflowStep } from '../utils/civicLogic';
import { INITIAL_PUBLIC_META, SAMPLE_COMPLAINTS } from '../data/seedData';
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
  onSeedComplete: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  language,
  user,
  isAdmin,
  complaints,
  onNavigate,
  onComplaintUpdated,
  onSeedComplete,
}) => {
  const t = TRANSLATIONS[language];
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState('');

  const wardStats = useMemo(() => aggregateByWard(complaints), [complaints]);
  const categoryStats = useMemo(
    () =>
      aggregateByCategory(complaints).map((row) => ({
        name: t.categories[row.category as keyof typeof t.categories] || row.category,
        count: row.count,
      })),
    [complaints, t.categories]
  );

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

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setNotice('');
    try {
      for (const sample of SAMPLE_COMPLAINTS) {
        const ref = doc(db, 'complaints', sample.id);
        await setDoc(ref, {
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
      await setDoc(doc(db, 'appMeta', 'publicStats'), {
        ...INITIAL_PUBLIC_META,
        seeded: true,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'appMeta', 'seedStatus'), {
        seeded: true,
        updatedAt: serverTimestamp(),
      });
      setNotice('Seeded 8 Ambernath sample complaints into Firestore.');
      onSeedComplete();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'complaints/seed');
    } finally {
      setSeeding(false);
    }
  };

  const handleUpdateComplaint = async (
    item: CivicComplaint,
    patch: { status?: ComplaintStatus; assignedDepartment?: string; impactLevel?: ImpactLevel; rewardApprove?: boolean }
  ) => {
    setBusyId(item.id);
    setNotice('');
    try {
      const nextStatus = patch.status ?? item.status;
      const nextStep = statusToWorkflowStep(nextStatus);
      const nextImpact = patch.impactLevel ?? item.impactLevel;
      const nextRewardAmount = nextImpact === 'high' ? 100 : 0;
      const nextRewardStatus = patch.rewardApprove ? 'approved' : item.rewardStatus;
      const finalStatus = patch.rewardApprove ? 'rewarded' : nextStatus;

      await updateDoc(doc(db, 'complaints', item.id), {
        status: finalStatus,
        workflowStep: patch.rewardApprove ? 8 : nextStep,
        assignedDepartment: patch.assignedDepartment ?? item.assignedDepartment ?? '',
        impactLevel: nextImpact,
        rewardAmount: nextRewardAmount,
        rewardStatus: nextRewardStatus,
        updatedAt: serverTimestamp(),
      });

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
        status: finalStatus,
        workflowStep: patch.rewardApprove ? 8 : nextStep,
        assignedDepartment: patch.assignedDepartment ?? item.assignedDepartment,
        impactLevel: nextImpact,
        rewardAmount: nextRewardAmount,
        rewardStatus: nextRewardStatus,
      });
      setNotice(`Updated ${item.ticketNumber} successfully.`);
    } catch (err) {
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
          <CheckCircle2 className="w-4 h-4 text-[#047857]" />
          {notice}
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

      {/* Complaint Management Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0F2C59]">
            Manage Citizen Complaints
          </h2>
          <span className="font-mono-tabular text-xs text-slate-500">{complaints.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Ticket & Issue</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Impact / Reward</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {complaints.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3.5 max-w-[260px]">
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
                      className="px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs max-w-[180px]"
                    >
                      <option value="">Unassigned</option>
                      {MUNICIPAL_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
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
                    {item.rewardStatus !== 'approved' && !item.duplicateFlag ? (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleUpdateComplaint(item, { rewardApprove: true })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5" />
                        Approve ₹{item.impactLevel === 'high' ? 100 : 0}
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500">
                        {item.duplicateFlag ? 'Duplicate' : 'Paid'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
