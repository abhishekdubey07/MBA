import React, { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  AMBERNATH_WARDS,
  type AppPage,
  type CivicComplaint,
  type LanguageCode,
  type UserProfile,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { statusTextColor } from '../components/StatusPrimitives';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface VolunteerPageProps {
  language: LanguageCode;
  user: UserProfile | null;
  complaints: CivicComplaint[];
  onNavigate: (page: AppPage, ticket?: string) => void;
}

export const VolunteerPage: React.FC<VolunteerPageProps> = ({
  language,
  user,
  complaints,
  onNavigate,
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

  const fieldTasks = useMemo(
    () => complaints.filter((c) => c.status === 'admin_verified' || c.status === 'assigned' || c.status === 'in_progress'),
    [complaints]
  );

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) {
      onNavigate('auth');
      return;
    }
    if (motivation.trim().length < 10) {
      setErrorMsg('Please share a brief reason for volunteering (at least 10 characters).');
      return;
    }
    setSubmitting(true);
    try {
      const appRef = doc(collection(db, 'volunteerApplications'));
      await setDoc(appRef, {
        userId: user.uid,
        fullName: (fullName.trim() || user.displayName).slice(0, 120),
        ward,
        availability: availability.trim().slice(0, 100),
        skills: skills.trim().slice(0, 300),
        motivation: motivation.trim().slice(0, 800),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'volunteerApplications');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display text-3xl font-bold text-[#0F2C59] mb-2">
          {t.navVolunteer}
        </h1>
        <p className="text-sm text-slate-600">
          Join Ambernath&apos;s civic field verification network. Inspect nearby complaints, capture verification photos, and confirm municipal repairs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Nearby Field Tasks */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#0F2C59]">
              Active Field Verification Queue
            </h2>
            <span className="text-xs font-mono-tabular text-slate-500">{fieldTasks.length} tasks</span>
          </div>

          <div className="space-y-3">
            {fieldTasks.map((task) => (
              <div
                key={task.id}
                className="border border-slate-200 rounded-xl p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-mono-tabular font-semibold text-slate-800">{task.ticketNumber}</span>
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

            {submitted ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center">
                <CheckCircle2 className="w-8 h-8 text-[#047857] mx-auto mb-2" />
                <p className="font-semibold text-emerald-900 mb-1">Application Submitted</p>
                <p className="text-xs text-emerald-800">
                  Our municipal admin team will review your ward availability and approve volunteer access.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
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
