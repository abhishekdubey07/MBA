import React, { useEffect, useState } from 'react';
import { Award, ShieldCheck, AlertTriangle, Wallet } from 'lucide-react';
import { collection, query, where, limit, getDocs } from 'firebase/firestore';
import type {
  AppPage,
  AppPublicMeta,
  LanguageCode,
  RewardTransaction,
  UserProfile,
} from '../types/civic';
import { TRANSLATIONS } from '../i18n/translations';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface RewardsWalletPageProps {
  language: LanguageCode;
  user: UserProfile | null;
  meta: AppPublicMeta;
  onNavigate: (page: AppPage) => void;
}

export const RewardsWalletPage: React.FC<RewardsWalletPageProps> = ({
  language,
  user,
  meta,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language];
  const [txs, setTxs] = useState<RewardTransaction[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const loadTx = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'rewardTransactions'),
          where('userId', '==', user.uid),
          limit(30)
        );
        const snap = await getDocs(q);
        if (!active) return;
        const rows: RewardTransaction[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<RewardTransaction, 'id'>),
        }));
        setTxs(rows);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'rewardTransactions');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTx();
    return () => {
      active = false;
    };
  }, [user]);

  const poolPercent = Math.min(
    100,
    Math.round((meta.rewardPoolDistributed / Math.max(1, meta.rewardPoolTotal)) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold text-[#0F2C59] mb-2">
          {t.navRewards}
        </h1>
        <p className="text-sm text-slate-600">{t.rewardBannerDesc}</p>
      </div>

      {/* Reward Tiers + Pool Funding */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-slate-200 rounded-xl p-6 bg-white">
          <ShieldCheck className="w-6 h-6 text-[#0F2C59] mb-3" />
          <p className="font-mono-tabular text-3xl font-bold text-[#0F2C59] mb-1">₹0</p>
          <h2 className="font-display font-semibold text-slate-900 mb-1">{t.basicRewardTitle}</h2>
          <p className="text-xs text-slate-600 leading-relaxed">{t.basicRewardDesc}</p>
        </div>
        <div className="border border-orange-200 rounded-xl p-6 bg-[#FFF7ED]">
          <Award className="w-6 h-6 text-[#EA580C] mb-3" />
          <p className="font-mono-tabular text-3xl font-bold text-[#C2410C] mb-1">₹100</p>
          <h2 className="font-display font-semibold text-slate-900 mb-1">{t.highRewardTitle}</h2>
          <p className="text-xs text-slate-700 leading-relaxed">{t.highRewardDesc}</p>
        </div>
        <div className="border border-slate-200 rounded-xl p-6 bg-[#0F2C59] text-white">
          <div className="flex items-center justify-between mb-3">
            <Wallet className="w-6 h-6 text-orange-300" />
            <span className="font-mono-tabular text-xs text-orange-200">{poolPercent}% utilized</span>
          </div>
          <p className="font-mono-tabular text-3xl font-bold mb-1">
            ₹{meta.rewardPoolDistributed.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-slate-300 mb-3">
            Distributed of ₹{meta.rewardPoolTotal.toLocaleString('en-IN')} Ambernath civic pool
          </p>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full bg-[#EA580C]" style={{ width: `${poolPercent}%` }} />
          </div>
        </div>
      </div>

      {/* Fraud prevention notice */}
      <div className="border border-amber-200 bg-amber-50 rounded-xl p-5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-sm text-amber-900">
          <p className="font-semibold mb-1">Fraud Prevention & Duplicate Safeguards</p>
          <p className="text-xs text-amber-800 leading-relaxed">
            Complaints submitted within 150 meters under the same problem category are automatically flagged for review. Rewards require admin approval, before-and-after photographic proof, citizen resolution verification, and available pool funding.
          </p>
        </div>
      </div>

      {/* Wallet Ledger */}
      <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0F2C59]">Wallet Transaction History</h2>
          {user && (
            <span className="font-mono-tabular text-sm font-bold text-[#047857]">
              Balance: ₹{user.walletBalance.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        {!user ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600 mb-4">Sign in to view your verified reward credits and transaction ledger.</p>
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="px-5 py-2.5 rounded-lg bg-[#0F2C59] text-white text-sm font-semibold cursor-pointer"
            >
              {t.navLogin}
            </button>
          </div>
        ) : loading ? (
          <p className="p-10 text-center text-sm text-slate-500">Loading reward ledger...</p>
        ) : txs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-700 font-medium mb-1">No reward transactions credited yet.</p>
            <p className="text-xs text-slate-500">
              Submit verified complaints and confirm completed repairs to earn ₹0–₹100 credits.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {txs.map((tx) => (
              <div key={tx.id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{tx.reason}</p>
                  <p className="text-xs text-slate-500 font-mono-tabular">
                    {tx.ticketNumber} · {tx.status.toUpperCase()}
                  </p>
                </div>
                <p className="font-mono-tabular text-base font-bold text-[#047857]">
                  +₹{tx.amount}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
