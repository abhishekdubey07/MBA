import React from 'react';
import {
  Construction,
  Trash2,
  Droplets,
  Lightbulb,
  Waves,
  Zap,
  ShieldAlert,
  ClipboardList,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type { ComplaintStatus, LanguageCode, ProblemCategory } from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';

export function CategoryIcon({ category, className = 'w-4 h-4' }: { category: ProblemCategory; className?: string }) {
  switch (category) {
    case 'roads':
      return <Construction className={className} />;
    case 'garbage':
      return <Trash2 className={className} />;
    case 'water':
      return <Droplets className={className} />;
    case 'streetlights':
      return <Lightbulb className={className} />;
    case 'drainage':
      return <Waves className={className} />;
    case 'electricity':
      return <Zap className={className} />;
    case 'safety':
      return <ShieldAlert className={className} />;
    case 'other':
    default:
      return <ClipboardList className={className} />;
  }
}

export function statusTextColor(status: ComplaintStatus): string {
  if (status === 'rewarded' || status === 'citizen_verified' || status === 'resolved') {
    return 'text-[#047857]';
  }
  if (status === 'rejected') {
    return 'text-red-700';
  }
  if (status === 'in_progress' || status === 'assigned') {
    return 'text-[#1D4ED8]';
  }
  return 'text-[#C2410C]';
}

export function WorkflowStepper({
  currentStep,
  language,
  rejected = false,
}: {
  currentStep: number;
  language: LanguageCode;
  rejected?: boolean;
}) {
  const t = TRANSLATIONS[language];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {t.steps.map((label, idx) => {
          const stepNum = idx + 1;
          const completed = !rejected && currentStep >= stepNum;
          const isCurrent = !rejected && currentStep === stepNum;
          return (
            <div
              key={stepNum}
              className={`p-3.5 rounded-lg border transition-colors ${
                completed
                  ? isCurrent
                    ? 'border-[#EA580C] bg-[#FFF7ED]'
                    : 'border-emerald-200 bg-emerald-50/50'
                  : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                  STEP {stepNum}
                </span>
                {completed ? (
                  <CheckCircle2 className={`w-4 h-4 ${isCurrent ? 'text-[#EA580C]' : 'text-[#047857]'}`} />
                ) : (
                  <Clock className="w-4 h-4 text-slate-300" />
                )}
              </div>
              <p className={`text-sm leading-snug ${completed ? 'font-medium text-slate-900' : 'text-slate-500'}`}>
                {label}
              </p>
            </div>
          );
        })}
      </div>
      {rejected && (
        <p className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
          This complaint was marked rejected during verification review.
        </p>
      )}
    </div>
  );
}
