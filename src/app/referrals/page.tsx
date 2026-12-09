'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/i18n';
import {
  Users,
  Copy,
  Check,
  Send,
  Gift,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

export default function ReferralsPage() {
  const { t, lang } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    fetch('/api/referrals')
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json();
      })
      .then((json) => {
        if (json.success) setData(json);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const refUrl = data?.referral_code ? `${origin}/register?ref=${data.referral_code}` : '';

  const copyUrl = () => {
    if (!refUrl) return;
    navigator.clipboard.writeText(refUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyCodeOnly = () => {
    if (!data?.referral_code) return;
    navigator.clipboard.writeText(data.referral_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const shareToTelegram = () => {
    if (!refUrl) return;
    const msg = lang === 'am'
      ? `ቴሌ ፕሮዳክትስን ይቀላቀሉ! በሪፈራል ሊንኬ በመመዝገብ የ100 ብር የመግቢያ ቦነስዎን ያግኙ፡ ${refUrl}`
      : `Join me on Tele Products! Sign up with my referral link to claim your 100 ETB welcome bonus: ${refUrl}`;
    const text = encodeURIComponent(msg);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(refUrl)}&text=${text}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { referral_code, stats, referrals } = data;

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        <Sidebar user={{ username: 'User' }} />

        <main className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <Users className="w-7 h-7 text-emerald-400" />
              <span>{t('referralProgramTitle')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t('referralProgramSubtitle')}
            </p>
          </div>

          {/* Share Invitation Hero Card */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-emerald-500/30 relative overflow-hidden shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{lang === 'am' ? 'ባለ ሁለትዮሽ ማስተዋወቂያ ሽልማት' : 'Dual Promotional Rewards'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  {lang === 'am' ? (
                    <>
                      እርስዎ <span className="text-emerald-400">+{stats.reward_per_referral} ብር</span> ያገኛሉ። ጓደኛዎ <span className="text-teal-300">+{stats.signup_reward_for_friend} ብር</span> ያገኛል።
                    </>
                  ) : (
                    <>
                      You receive <span className="text-emerald-400">+{stats.reward_per_referral} ETB</span>. Your friend gets <span className="text-teal-300">+{stats.signup_reward_for_friend} ETB</span>.
                    </>
                  )}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {lang === 'am'
                    ? 'አዲስ ብቁ ተጠቃሚ ሲመዘገብ የሪፈራል ቦነሶች ወዲያውኑ ወደ ማስተዋወቂያ ዋሌትዎ ገቢ ይደረጋሉ።'
                    : 'Referral bonuses are automatically allocated as promotional credits into your bonus wallet upon new eligible account creation.'}
                </p>

                {/* Referral Code Display */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-950 border border-navy-700 font-mono text-sm font-bold text-white">
                    <span>{lang === 'am' ? 'ኮድ፡' : 'CODE:'}</span>
                    <span className="text-emerald-400">{referral_code}</span>
                  </div>
                  <button
                    onClick={copyCodeOnly}
                    className="px-3 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 text-xs font-semibold transition flex items-center gap-1.5"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? (lang === 'am' ? 'ኮዱ ተቀድቷል' : 'Code Copied') : (lang === 'am' ? 'ኮድ ቅዳ' : 'Copy Code')}</span>
                  </button>
                </div>
              </div>

              {/* URL Box & Telegram Share */}
              <div className="space-y-3 lg:w-96 p-4 rounded-2xl bg-navy-950/80 border border-navy-800">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {t('referralCodeLabel')}
                </label>
                <div className="p-2.5 rounded-xl bg-navy-900 border border-navy-700/80 text-xs font-mono text-slate-300 truncate select-all">
                  {refUrl}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={copyUrl}
                    className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? t('linkCopied') : t('copyLink')}</span>
                  </button>

                  <button
                    onClick={shareToTelegram}
                    className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t('shareToTelegram')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Referral Statistics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-4 border border-navy-800">
              <div className="text-xs text-slate-400 font-medium">{t('totalReferred')}</div>
              <div className="text-2xl font-extrabold text-white mt-1">{stats.total_referred}</div>
              <div className="text-[10px] text-slate-500 mt-1">
                {lang === 'am' ? 'የተቀበሉ አባላት' : 'Total invitations accepted'}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-navy-800">
              <div className="text-xs text-emerald-400 font-medium">{t('approvedReferrals')}</div>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">{stats.approved_referred}</div>
              <div className="text-[10px] text-slate-500 mt-1">
                {lang === 'am' ? 'የተረጋገጡ መለያዎች' : 'Verified user accounts'}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-navy-800">
              <div className="text-xs text-amber-400 font-medium">{t('pendingReview')}</div>
              <div className="text-2xl font-extrabold text-amber-400 mt-1">{stats.pending_referred}</div>
              <div className="text-[10px] text-slate-500 mt-1">
                {lang === 'am' ? 'በማረጋገጫ ሂደት ላይ' : 'Under verification checks'}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-navy-800">
              <div className="text-xs text-sky-400 font-medium">{t('totalPromoRewards')}</div>
              <div className="text-2xl font-extrabold text-sky-300 mt-1">
                +{stats.total_rewards_earned} <span className="text-xs">ETB</span>
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                {lang === 'am' ? 'ወደ ቦነስ ዋሌት የገባ' : 'Credited to bonus wallet'}
              </div>
            </div>
          </div>

          {/* Referred Users Table */}
          <div className="glass-card rounded-3xl p-6 border border-navy-800 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4">{t('referredAccountsLedger')}</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">{lang === 'am' ? 'ተጠቃሚ' : 'User'}</th>
                    <th className="pb-3">{lang === 'am' ? 'የምዝገባ ቀን' : 'Registration Date'}</th>
                    <th className="pb-3">{lang === 'am' ? 'ሁኔታ' : 'Referral Status'}</th>
                    <th className="pb-3 text-right">{lang === 'am' ? 'የተሰጠ ሽልማት' : 'Reward Credited'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {referrals.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        {lang === 'am'
                          ? `እስካሁን ምንም ሪፈራል አልተመዘገበም። የሪፈራል ኮድዎን ${referral_code} ያጋሩ!`
                          : `No referrals registered yet. Share your referral code ${referral_code} to get started!`}
                      </td>
                    </tr>
                  ) : (
                    referrals.map((ref: any) => (
                      <tr key={ref.id} className="hover:bg-navy-900/40 transition">
                        <td className="py-3 pr-2">
                          <div className="font-bold text-white">@{ref.username}</div>
                          <div className="text-[11px] text-slate-400">{ref.full_name}</div>
                        </td>
                        <td className="py-3 pr-2 text-slate-300">
                          {new Date(ref.created_at).toLocaleDateString([], {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </td>
                        <td className="py-3 pr-2">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              ref.status === 'Approved' || ref.status === 'Qualified'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : ref.status === 'Pending review'
                                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                                : 'bg-slate-700/30 text-slate-300 border border-slate-700'
                            }`}
                          >
                            {ref.status === 'Approved' && lang === 'am'
                              ? 'የጸደቀ'
                              : ref.status === 'Pending review' && lang === 'am'
                              ? 'በግምገማ ላይ'
                              : ref.status === 'Registered' && lang === 'am'
                              ? 'የተመዘገበ'
                              : ref.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {ref.reward_credited ? (
                            <span className="font-extrabold text-emerald-400">+{ref.reward_amount.toFixed(2)} ETB</span>
                          ) : (
                            <span className="text-slate-500">{lang === 'am' ? 'በግምገማ ላይ' : 'Pending review'}</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      <MobileNav />
      <Footer />
    </div>
  );
}
