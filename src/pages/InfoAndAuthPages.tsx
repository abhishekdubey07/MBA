import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  Eye,
  EyeOff,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Loader2,
  User,
  Lock,
} from 'lucide-react';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import type { AppPage, LanguageCode } from '../types/civic';
import { AMBERNATH_WARDS } from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { CIVIC_IMAGES } from '../data/seedData';
import {
  db,
  handleFirestoreError,
  OperationType,
  loginWithGoogle,
  signInWithNamePassword,
  signUpWithNamePassword,
} from '../firebase';
import { PWAInstallButton } from '../components/PWAControls';

export const AboutMissionPage: React.FC<{
  language: LanguageCode;
  onNavigate: (page: AppPage) => void;
}> = ({ language, onNavigate }) => {
  const t = TRANSLATIONS[language];
  return (
    <div className="bg-white">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C2410C] mb-2">
            {t.heroEyebrow}
          </p>
          <h1 className="font-display text-4xl font-bold text-[#0F2C59] leading-tight mb-4">
            Building a cleaner, safer, accountable Ambernath together.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed mb-6">
            MISSION BADLEGA Ambernath unites residents, trained field volunteers, and municipal departments on a single transparent ledger. Every civic issue carries GPS proof, open status tracking, and photographic verification before closure.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="px-5 py-2.5 rounded-lg bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
            >
              {t.ctaReport}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('volunteer')}
              className="px-5 py-2.5 rounded-lg border border-[#0F2C59] text-[#0F2C59] text-sm font-semibold cursor-pointer"
            >
              {t.joinVolunteer}
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <img
            src={CIVIC_IMAGES.heroBanner}
            alt="Ambernath civic infrastructure vision"
            className="rounded-xl border border-slate-200 w-full aspect-video object-cover shadow-sm"
          />
        </div>
      </section>

      <section className="bg-slate-50 border-t border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Eye className="w-6 h-6 text-[#0F2C59] mb-3" />
            <h2 className="font-display text-lg font-bold text-[#0F2C59] mb-1.5">Public Transparency</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every ward complaint is mapped openly with timestamped status updates and photographic resolution proof.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Users className="w-6 h-6 text-[#EA580C] mb-3" />
            <h2 className="font-display text-lg font-bold text-[#0F2C59] mb-1.5">Community Verification</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Local volunteers inspect field hazards on the ground, while citizens sign off on completed work before closure.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ShieldCheck className="w-6 h-6 text-[#047857] mb-3" />
            <h2 className="font-display text-lg font-bold text-[#0F2C59] mb-1.5">Zero-Fraud Incentives</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Duplicate GPS detection and municipal admin approvals keep civic rewards fair, accountable, and funded.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export const ContactUsPage: React.FC<{ language: LanguageCode }> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [ward, setWard] = useState(AMBERNATH_WARDS[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const msgRef = doc(collection(db, 'contactMessages'));
      await setDoc(msgRef, {
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 200),
        ward,
        subject: subject.trim().slice(0, 160),
        message: message.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      setSent(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'contactMessages');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0F2C59] mb-2">{t.navContact}</h1>
          <p className="text-sm text-slate-600">
            Reach the Ambernath civic coordination desk for ward partnerships, volunteer drives, or platform support.
          </p>
        </div>

        <div className="space-y-4 text-sm text-slate-700">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
            <span>Civic Facilitation Desk, Ambernath, Thane District, Maharashtra 421501</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-[#0F2C59] shrink-0" />
            <span>civicdesk@missionbadlega.in</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-[#0F2C59] shrink-0" />
            <span className="font-mono-tabular">0251-260-XXXX</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        {sent ? (
          <div className="border border-emerald-200 bg-emerald-50 rounded-xl p-10 text-center">
            <CheckCircle2 className="w-8 h-8 text-[#047857] mx-auto mb-3" />
            <h2 className="font-display text-xl font-bold text-emerald-900 mb-1">Message Received</h2>
            <p className="text-sm text-emerald-800">
              Our civic coordination team will respond via email within 2 working days.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="border border-slate-200 rounded-xl p-6 bg-white space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  maxLength={200}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ward</label>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
              <textarea
                required
                rows={4}
                minLength={5}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F2C59] hover:bg-[#173D7A] text-white text-sm font-semibold cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const AuthPage: React.FC<{
  language: LanguageCode;
  onChangeLanguage?: (lang: LanguageCode) => void;
  onSuccess: (displayName?: string) => void;
}> = ({ language, onChangeLanguage, onSuccess }) => {
  const t = TRANSLATIONS[language];
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showConsoleLink, setShowConsoleLink] = useState(false);

  const switchMode = (next: 'signin' | 'signup') => {
    setMode(next);
    setErrorMsg('');
    setShowConsoleLink(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setShowConsoleLink(false);

    const trimmedName = fullName.trim();
    if (trimmedName.length < 3) {
      setErrorMsg('Please enter your name (at least 3 characters).');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        await signUpWithNamePassword(trimmedName, password);
        onSuccess(trimmedName);
      } else {
        await signInWithNamePassword(trimmedName, password);
        onSuccess(trimmedName.includes('@') ? undefined : trimmedName);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setErrorMsg(
          'Email/Password sign-in must be enabled once in Firebase Console → Authentication → Sign-in method → Email/Password.'
        );
        setShowConsoleLink(true);
      } else if (
        msg.includes('invalid-credential') ||
        msg.includes('wrong-password') ||
        msg.includes('user-not-found')
      ) {
        setErrorMsg(
          'Incorrect name or password. If you are a new citizen, switch to Create Account above.'
        );
      } else if (msg.includes('email-already-in-use')) {
        setErrorMsg(
          'An account with this name already exists. Please switch to Sign In or add a surname/number.'
        );
      } else if (msg.includes('weak-password')) {
        setErrorMsg('Please choose a stronger password (at least 6 characters).');
      } else if (msg.includes('too-many-requests')) {
        setErrorMsg('Too many login attempts right now. Please wait a minute and try again.');
      } else if (msg.includes('invalid-email')) {
        setErrorMsg('Please enter a valid name using English letters/numbers (or a valid email).');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setShowConsoleLink(false);
    setLoading(true);
    try {
      await loginWithGoogle();
      onSuccess();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    } finally {
      setLoading(false);
    }
  };

  const langOptions: { code: LanguageCode; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'हिं' },
    { code: 'mr', label: 'मर' },
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Branded Civic Visual */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#0F2C59] text-white flex-col justify-between p-12 overflow-hidden">
        <img
          src={CIVIC_IMAGES.heroBanner}
          alt="Ambernath civic boulevard"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-[#0A1F40]/70" />

        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/10 text-white flex items-center justify-center relative border border-white/20">
            <ShieldCheck className="w-5 h-5" />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#EA580C] border-2 border-[#0F2C59]" />
          </div>
          <div className="leading-tight">
            <div className="font-display font-bold text-lg tracking-tight">{t.brandName}</div>
            <div className="text-xs font-semibold tracking-wider text-orange-300 uppercase">
              {t.brandSub}
            </div>
          </div>
        </div>

        <div className="relative max-w-md space-y-4">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-orange-300">
            <span className="w-6 h-0.5 bg-[#EA580C]" />
            {t.heroEyebrow}
          </p>
          <h2 className="font-display text-4xl font-bold leading-tight">{t.heroTitle}</h2>
          <p className="text-sm text-slate-200 leading-relaxed">{t.tagline}</p>
        </div>

        <p className="relative text-xs text-slate-300">
          © {new Date().getFullYear()} {t.brandName} {t.brandSub} · English · हिन्दी · मराठी
        </p>
      </div>

      {/* Right Name & Password Sign-In Panel */}
      <div className="lg:col-span-6 flex flex-col justify-center items-center px-6 py-12 bg-slate-50">
        <div className="w-full max-w-md flex items-center justify-between gap-3 mb-6">
          <PWAInstallButton compact label="Install App" />
          {onChangeLanguage && (
            <div className="inline-flex items-center border border-slate-200 rounded-lg p-0.5 bg-white ml-auto">
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    language === opt.code
                      ? 'bg-[#0F2C59] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-full max-w-md border border-slate-200 rounded-2xl p-8 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-lg bg-[#0F2C59] text-white flex items-center justify-center relative shrink-0">
              <User className="w-5 h-5" />
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#EA580C] border-2 border-white" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0F2C59]">
                {mode === 'signin' ? t.signInTab : t.signUpTab}
              </h1>
              <p className="text-xs text-slate-500">
                {t.brandName} {t.brandSub} · {t.signInNameSubtitle}
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 mb-5">{t.authRequiredDesc}</p>

          {/* Sign In / Create Account Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200 mb-5">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white text-[#0F2C59] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.signInTab}
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white text-[#0F2C59] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.signUpTab}
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed space-y-1.5">
              <p>{errorMsg}</p>
              {showConsoleLink && (
                <a
                  href="https://console.firebase.google.com/project/animated-ellipse-53x0l/authentication/providers"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block underline font-semibold text-amber-950 hover:text-amber-700"
                >
                  Open Firebase Sign-in Providers →
                </a>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="auth-name-input"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5"
              >
                {t.fullNameLabel}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-name-input"
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  autoComplete="username"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59] focus:border-[#0F2C59]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password-input"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5"
              >
                {t.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'signup' ? 6 : 1}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59] focus:border-[#0F2C59]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || fullName.trim().length < 3 || !password}
              className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg disabled:opacity-60 text-white text-sm font-semibold cursor-pointer transition-colors ${
                mode === 'signup'
                  ? 'bg-[#EA580C] hover:bg-[#C2410C]'
                  : 'bg-[#0F2C59] hover:bg-[#173D7A]'
              }`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'signup' ? t.createAccountBtn : t.signInBtn}
            </button>
          </form>

          <div className="relative flex items-center justify-center my-6">
            <span className="w-full border-t border-slate-200" />
            <span className="bg-white px-3 text-[11px] text-slate-400 uppercase font-medium absolute">
              {t.orAdminLogin}
            </span>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
          >
            {t.signInGoogle}
          </button>
        </div>
      </div>
    </div>
  );
};
