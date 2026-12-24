import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  MapPin,
  CheckCircle2,
  Clock,
  Users,
  Award,
  Search,
  ShieldCheck,
  Sparkles,
  LocateFixed,
} from 'lucide-react';
import type {
  AppPage,
  AppPublicMeta,
  CivicComplaint,
  LanguageCode,
  ProblemCategory,
} from '../types/civic';
import { PROBLEM_CATEGORIES } from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { CIVIC_IMAGES } from '../data/seedData';
import { CivicMap } from '../components/CivicMap';
import { BeforeAfterCompare } from '../components/BeforeAfterCompare';
import { CategoryIcon, statusTextColor } from '../components/StatusPrimitives';
import { useDevicePermissions } from '../hooks/useDevicePermissions';

interface HomePageProps {
  language: LanguageCode;
  complaints: CivicComplaint[];
  meta: AppPublicMeta;
  onNavigate: (page: AppPage, ticket?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  language,
  complaints,
  meta,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language];
  const [mapCategory, setMapCategory] = useState<'all' | ProblemCategory>('all');
  const [quickTicket, setQuickTicket] = useState('');
  const { isTracking, liveLocation, gpsError, startTracking, stopTracking } = useDevicePermissions();

  const toggleLiveMapTracking = () => {
    if (isTracking) {
      stopTracking();
    } else {
      startTracking();
    }
  };

  const stats = useMemo(() => {
    const total = complaints.length;
    const resolved = complaints.filter(
      (c) => c.status === 'resolved' || c.status === 'citizen_verified' || c.status === 'rewarded'
    ).length;
    const pending = complaints.filter(
      (c) =>
        c.status !== 'resolved' &&
        c.status !== 'citizen_verified' &&
        c.status !== 'rewarded' &&
        c.status !== 'rejected'
    ).length;
    return { total, resolved, pending };
  }, [complaints]);

  const mapComplaints = useMemo(
    () =>
      mapCategory === 'all'
        ? complaints
        : complaints.filter((c) => c.category === mapCategory),
    [complaints, mapCategory]
  );

  const showcasePairs = useMemo(
    () =>
      complaints.filter((c) => c.beforePhotoUrl && c.afterPhotoUrl).slice(0, 2),
    [complaints]
  );

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative bg-[#0F2C59] text-white overflow-hidden">
        <img
          src={CIVIC_IMAGES.heroBanner}
          alt="Clean Ambernath civic boulevard at golden hour"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-[#0A1F40]/72" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-orange-300 mb-4">
              <span className="w-6 h-0.5 bg-[#EA580C]" />
              {t.heroEyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.08] tracking-tight text-white mb-5">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl mb-8">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-8">
              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.ctaReport}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/25 text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.ctaExplore}
              </button>
            </div>

            {/* Quick Ticket Track Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onNavigate('track', quickTicket.trim());
              }}
              className="flex flex-col sm:flex-row gap-2 max-w-lg bg-white/10 p-1.5 rounded-xl border border-white/20"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quickTicket}
                  onChange={(e) => setQuickTicket(e.target.value)}
                  placeholder={t.trackPlaceholder}
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg bg-[#0F2C59] hover:bg-[#173D7A] text-white text-sm font-semibold whitespace-nowrap border border-white/20 cursor-pointer"
              >
                {t.trackBtn}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>{t.kpiTotal}</span>
              <MapPin className="w-4 h-4 text-[#0F2C59]" />
            </div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#0F2C59]">
              {stats.total}
            </p>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>{t.kpiResolved}</span>
              <CheckCircle2 className="w-4 h-4 text-[#047857]" />
            </div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#047857]">
              {stats.resolved}
            </p>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>{t.kpiPending}</span>
              <Clock className="w-4 h-4 text-[#EA580C]" />
            </div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#C2410C]">
              {stats.pending}
            </p>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>{t.kpiVolunteers}</span>
              <Users className="w-4 h-4 text-[#1D4ED8]" />
            </div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#0F2C59]">
              {meta.activeVolunteersCount}
            </p>
          </div>
          <div className="p-5 col-span-2 md:col-span-1">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
              <span>{t.kpiRewards}</span>
              <Award className="w-4 h-4 text-[#EA580C]" />
            </div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#0F2C59]">
              ₹{meta.rewardPoolDistributed.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </section>

      {/* Live Map Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2C59] mb-1.5">
              {t.liveMapTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              {t.liveMapSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleLiveMapTracking}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                isTracking
                  ? 'bg-[#2563EB] border-blue-700 text-white'
                  : 'bg-white border-slate-300 text-[#0F2C59] hover:bg-slate-50'
              }`}
            >
              <LocateFixed className="w-4 h-4" />
              {isTracking ? 'Stop Live GPS' : 'Track My GPS Live'}
            </button>
            <select
              value={mapCategory}
              onChange={(e) => setMapCategory(e.target.value as 'all' | ProblemCategory)}
              aria-label="Filter map by category"
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
            >
              <option value="all">{t.allCategories}</option>
              {PROBLEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-[#0F2C59] hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              {t.ctaExplore}
            </button>
          </div>
        </div>

        {gpsError && (
          <p className="mb-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {gpsError}
          </p>
        )}

        <CivicMap
          complaints={mapComplaints}
          language={language}
          heightClass="h-[440px]"
          liveLocation={liveLocation}
          trackingActive={isTracking}
          followLiveUser={isTracking}
          onToggleLiveTracking={toggleLiveMapTracking}
          onSelectComplaint={(c) => onNavigate('track', c.ticketNumber)}
        />

        {/* Compact unboxed legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C]" />
            {t.categories.roads}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
            {t.categories.garbage}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7]" />
            {t.categories.water}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#047857]" />
            {t.statuses.resolved} / {t.statuses.rewarded}
          </span>
        </div>
      </section>

      {/* Verified Before & After Transformations */}
      {showcasePairs.length > 0 && (
        <section className="bg-slate-50 border-y border-slate-200 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2C59] mb-1.5">
                  {t.recentTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
                  {t.recentSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:text-[#9A3412] cursor-pointer"
              >
                {t.ctaExplore}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {showcasePairs.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4"
                >
                  <BeforeAfterCompare
                    beforeUrl={item.beforePhotoUrl!}
                    afterUrl={item.afterPhotoUrl!}
                    beforeLabel={t.beforeLabel}
                    afterLabel={t.afterLabel}
                    altTitle={item.title}
                  />
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="font-mono-tabular font-medium text-slate-700">
                        {item.ticketNumber}
                      </span>
                      <span>·</span>
                      <span className={`font-semibold ${statusTextColor(item.status)}`}>
                        {t.statuses[item.status]}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <CategoryIcon category={item.category} className="w-3.5 h-3.5" />
                        {t.categories[item.category]}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-3">
                      {item.resolutionNote || item.description}
                    </p>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                      <span className="text-slate-500">{item.ward}</span>
                      <span className="font-mono-tabular font-semibold text-[#047857]">
                        ₹{item.rewardAmount} Verified
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8-Step Transparent Workflow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2C59] mb-1.5">
            {t.workflowTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">{t.workflowSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.steps.map((stepText, idx) => (
            <div
              key={idx}
              className="p-5 rounded-xl border border-slate-200 bg-white hover:border-[#0F2C59]/40 transition-colors"
            >
              <span className="inline-block font-mono-tabular text-xs font-bold text-[#C2410C] mb-2">
                0{idx + 1}
              </span>
              <p className="text-sm font-medium text-slate-900 leading-snug">{stepText}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reward System Callout */}
      <section className="bg-[#0F2C59] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-300 mb-3">
              <Sparkles className="w-4 h-4" />
              Transparent Civic Incentives
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mb-3">
              {t.rewardBannerTitle}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
              {t.rewardBannerDesc}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('rewards')}
                className="px-5 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
              >
                {t.viewWallet}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('volunteer')}
                className="px-5 py-2.5 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-semibold cursor-pointer"
              >
                {t.joinVolunteer}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white/10 border border-white/15 rounded-xl p-6">
              <ShieldCheck className="w-6 h-6 text-orange-300 mb-3" />
              <p className="font-mono-tabular text-3xl font-bold text-white mb-1">₹0</p>
              <h3 className="font-display text-base font-semibold text-white mb-1.5">
                {t.basicRewardTitle}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{t.basicRewardDesc}</p>
            </div>
            <div className="bg-white text-slate-900 rounded-xl p-6">
              <Award className="w-6 h-6 text-[#EA580C] mb-3" />
              <p className="font-mono-tabular text-3xl font-bold text-[#0F2C59] mb-1">₹100</p>
              <h3 className="font-display text-base font-semibold text-[#0F2C59] mb-1.5">
                {t.highRewardTitle}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t.highRewardDesc}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
