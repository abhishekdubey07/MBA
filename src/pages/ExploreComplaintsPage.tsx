import React, { useMemo, useState } from 'react';
import { Search, MapPin, ArrowUpRight, AlertTriangle } from 'lucide-react';
import {
  AMBERNATH_WARDS,
  PROBLEM_CATEGORIES,
  type AppPage,
  type CivicComplaint,
  type ComplaintStatus,
  type LanguageCode,
  type ProblemCategory,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { CategoryIcon, statusTextColor } from '../components/StatusPrimitives';
import { BeforeAfterCompare } from '../components/BeforeAfterCompare';
import { isDisplayableImageUrl } from '../utils/imageUtils';

const STATUS_OPTIONS: ComplaintStatus[] = [
  'reported',
  'admin_verified',
  'assigned',
  'in_progress',
  'resolved',
  'citizen_verified',
  'rewarded',
];

interface ExploreComplaintsPageProps {
  language: LanguageCode;
  complaints: CivicComplaint[];
  onNavigate: (page: AppPage, ticket?: string) => void;
}

export const ExploreComplaintsPage: React.FC<ExploreComplaintsPageProps> = ({
  language,
  complaints,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language];
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | ProblemCategory>('all');
  const [status, setStatus] = useState<'all' | ComplaintStatus>('all');
  const [ward, setWard] = useState<'all' | string>('all');
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      if (category !== 'all' && c.category !== category) return false;
      if (status !== 'all' && c.status !== status) return false;
      if (ward !== 'all' && c.ward !== ward) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.ticketNumber.toLowerCase().includes(q) ||
        c.landmark.toLowerCase().includes(q) ||
        c.ward.toLowerCase().includes(q)
      );
    });
  }, [complaints, search, category, status, ward]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0F2C59] mb-1.5">{t.navExplore}</h1>
          <p className="text-sm text-slate-600">
            Browse verified citizen reports across all Ambernath wards with live workflow status and photographic proof.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="px-5 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold whitespace-nowrap self-start md:self-auto cursor-pointer"
        >
          {t.ctaReport}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as 'all' | ProblemCategory)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
        >
          <option value="all">{t.allCategories}</option>
          {PROBLEM_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{t.categories[cat]}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'all' | ComplaintStatus)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
        >
          <option value="all">{t.allStatuses}</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>{t.statuses[st]}</option>
          ))}
        </select>
        <select
          value={ward}
          onChange={(e) => setWard(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
        >
          <option value="all">All Wards</option>
          {AMBERNATH_WARDS.map((w) => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-12 text-center">
          <p className="text-slate-700 font-medium mb-1">No complaints match your filter.</p>
          <p className="text-xs text-slate-500">Try clearing the search query or selecting all wards.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="border border-slate-200 rounded-xl bg-white overflow-hidden flex flex-col hover:border-[#0F2C59]/40 transition-colors"
            >
              {(() => {
                const validBefore = isDisplayableImageUrl(item.beforePhotoUrl) && !brokenUrls[item.beforePhotoUrl!] ? item.beforePhotoUrl : undefined;
                const validAfter = isDisplayableImageUrl(item.afterPhotoUrl) && !brokenUrls[item.afterPhotoUrl!] ? item.afterPhotoUrl : undefined;
                if (validBefore && validAfter) {
                  return (
                    <div className="p-3 pb-0">
                      <BeforeAfterCompare
                        beforeUrl={validBefore}
                        afterUrl={validAfter}
                        beforeLabel={t.beforeLabel}
                        afterLabel={t.afterLabel}
                        altTitle={item.title}
                      />
                    </div>
                  );
                }
                const singleUrl = validAfter || validBefore;
                if (singleUrl) {
                  return (
                    <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={singleUrl}
                        alt={item.title}
                        loading="lazy"
                        onError={() => setBrokenUrls((p) => ({ ...p, [singleUrl]: true }))}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  );
                }
                return (
                  <div className="aspect-[4/3] w-full bg-slate-50 flex flex-col items-center justify-center text-slate-400 border-b border-slate-100">
                    <CategoryIcon category={item.category} className="w-10 h-10 mb-2 text-slate-300" />
                    <span className="text-xs font-medium">{t.categories[item.category]}</span>
                  </div>
                );
              })()}

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-2">
                  <span className="font-mono-tabular font-semibold text-slate-800">{item.ticketNumber}</span>
                  <span>·</span>
                  <span className={`font-semibold ${statusTextColor(item.status)}`}>
                    {t.statuses[item.status]}
                  </span>
                  <span>·</span>
                  <span>Step {item.workflowStep}/8</span>
                </div>

                <h2 className="font-display text-base font-semibold text-slate-900 leading-snug mb-1.5">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4">{item.description}</p>

                {item.duplicateFlag && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1 mb-3">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Flagged as potential duplicate
                  </p>
                )}

                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 text-slate-500 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                    {item.ward.split(' - ')[0]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('track', item.ticketNumber)}
                    className="inline-flex items-center gap-1 font-semibold text-[#0F2C59] hover:text-[#EA580C] shrink-0 cursor-pointer"
                  >
                    {t.trackBtn}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
