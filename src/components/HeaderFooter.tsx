import React, { useState } from 'react';
import {
  ShieldCheck,
  Menu,
  X,
  ChevronDown,
  Globe,
  User as UserIcon,
  LogOut,
  MapPin,
  Mail,
  Phone,
} from 'lucide-react';
import type { AppPage, LanguageCode, UserProfile } from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { PWAInstallButton } from './PWAControls';

interface HeaderProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  user: UserProfile | null;
  isAdmin: boolean;
  onSignOut: () => void;
}

const LANG_OPTIONS: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'mr', label: 'मर' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  language,
  onChangeLanguage,
  user,
  isAdmin,
  onSignOut,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const t = TRANSLATIONS[language];

  const primaryLinks: { id: AppPage; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'explore', label: t.navExplore },
    { id: 'track', label: t.navTrack },
    { id: 'rewards', label: t.navRewards },
  ];

  const secondaryLinks: { id: AppPage; label: string }[] = [
    { id: 'about', label: t.navAbout },
    { id: 'volunteer', label: t.navVolunteer },
    { id: 'citizen', label: t.navCitizen },
    { id: 'contact', label: t.navContact },
    { id: 'admin', label: t.navAdmin },
  ];

  const go = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-[#0F2C59] text-white flex items-center justify-center relative shrink-0">
            <ShieldCheck className="w-5 h-5" />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#EA580C] border-2 border-white" />
          </div>
          <div className="leading-tight">
            <div className="font-display font-bold text-[15px] tracking-tight text-[#0F2C59] whitespace-nowrap">
              {t.brandName}
            </div>
            <div className="text-[11px] font-semibold tracking-wide text-[#C2410C] uppercase whitespace-nowrap">
              {t.brandSub}
            </div>
          </div>
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-1">
          {primaryLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                currentPage === item.id
                  ? 'text-[#0F2C59] bg-blue-50'
                  : 'text-slate-600 hover:text-[#0F2C59] hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                secondaryLinks.some((s) => s.id === currentPage)
                  ? 'text-[#0F2C59] bg-blue-50'
                  : 'text-slate-600 hover:text-[#0F2C59] hover:bg-slate-50'
              }`}
            >
              {t.navMore}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {moreOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMoreOpen(false)} />
                <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-20">
                  {secondaryLinks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => go(item.id)}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-slate-50 cursor-pointer ${
                        currentPage === item.id ? 'font-semibold text-[#0F2C59]' : 'text-slate-700'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.id === 'admin' && isAdmin && (
                        <span className="text-[10px] font-mono-tabular uppercase text-[#C2410C]">RBAC</span>
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </nav>

        {/* Zone 3: Language Switcher + Install App + Primary Action */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <PWAInstallButton compact label="Install" />
          <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1 shrink-0" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  language === opt.code
                    ? 'bg-[#0F2C59] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label={`Switch language to ${opt.code}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => go('citizen')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              title={user.displayName}
            >
              <UserIcon className="w-4 h-4 text-[#0F2C59]" />
              <span className="max-w-[100px] truncate">{user.displayName.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go('auth')}
              className="px-3 py-2 rounded-lg text-sm font-medium text-[#0F2C59] hover:bg-blue-50 whitespace-nowrap cursor-pointer"
            >
              {t.navLogin}
            </button>
          )}

          <button
            type="button"
            onClick={() => go('report')}
            className="px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
          >
            {t.navReport}
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Language</span>
            <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    language === opt.code ? 'bg-[#0F2C59] text-white' : 'text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {[...primaryLinks, ...secondaryLinks].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  currentPage === item.id
                    ? 'bg-blue-50 text-[#0F2C59]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <PWAInstallButton compact label="Install App" />
            <button
              type="button"
              onClick={() => go('report')}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
            >
              {t.ctaReport}
            </button>
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {t.navLogout}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => go('auth')}
                className="px-4 py-2.5 rounded-lg border border-[#0F2C59] text-[#0F2C59] text-sm font-semibold cursor-pointer"
              >
                {t.navLogin}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

interface FooterProps {
  language: LanguageCode;
  onNavigate: (page: AppPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ language, onNavigate }) => {
  const t = TRANSLATIONS[language];
  const go = (page: AppPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0F2C59] text-slate-200 border-t border-[#1E3A6D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-display font-bold text-white leading-none">{t.brandName}</p>
              <p className="text-[11px] uppercase tracking-wider text-orange-300 mt-0.5">{t.brandSub}</p>
            </div>
          </div>
          <p className="text-sm text-slate-300 max-w-md leading-relaxed mb-4">{t.footerMission}</p>
          <p className="text-xs text-slate-400 max-w-lg">
            {t.footerTermsNotice}{' '}
            <a
              href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white"
            >
              Terms
            </a>
            {' · '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white"
            >
              Privacy
            </a>
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-orange-300 mb-3">Platform</h3>
          <ul className="space-y-2 text-sm">
            <li><button type="button" onClick={() => go('report')} className="hover:text-white cursor-pointer">{t.ctaReport}</button></li>
            <li><button type="button" onClick={() => go('explore')} className="hover:text-white cursor-pointer">{t.navExplore}</button></li>
            <li><button type="button" onClick={() => go('track')} className="hover:text-white cursor-pointer">{t.navTrack}</button></li>
            <li><button type="button" onClick={() => go('volunteer')} className="hover:text-white cursor-pointer">{t.navVolunteer}</button></li>
            <li><button type="button" onClick={() => go('rewards')} className="hover:text-white cursor-pointer">{t.navRewards}</button></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-orange-300 mb-3">Ambernath Civic Desk</h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-orange-300 shrink-0 mt-0.5" />
              <span>Ambernath Municipal Council Zone, Thane District, Maharashtra 421501</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-orange-300 shrink-0" />
              <span className="font-mono-tabular">0251-260-XXXX (Civic Desk)</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-orange-300 shrink-0" />
              <span>civicdesk@missionbadlega.in</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} MISSION BADLEGA Ambernath · Civic Participation Initiative</span>
          <span>English · हिन्दी · मराठी</span>
        </div>
      </div>
    </footer>
  );
};
