'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import VerificationBanner from '@/components/VerificationBanner';
import EarningsChart from '@/components/EarningsChart';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/i18n';
import {
  Wallet,
  Gift,
  TrendingUp,
  Users,
  Copy,
  Check,
  ArrowRight,
  ExternalLink,
  ShoppingBag,
  FolderKanban,
  ArrowDownCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Receipt,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

export default function DashboardPage() {
  const { t, lang } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((json) => {
        if (json.success) {
          if (json.user?.role === 'admin') {
            window.location.href = '/admin';
            return;
          }
          setData(json);
        }
      })
      .catch((err) => {
        console.error(err);
        window.location.href = '/login';
      })
      .finally(() => setLoading(false));
  }, []);

  const copyReferralLink = () => {
    if (!data?.referrals?.code) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const url = `${origin}/register?ref=${data.referrals.code}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold">
            {lang === 'am' ? 'የዳሽቦርድ መረጃዎችን በመጫን ላይ...' : 'Loading your Tele Products dashboard...'}
          </span>
        </div>
      </div>
    );
  }

  const { user, balances, referrals, latest_withdrawal, recent_transactions, active_products, chart_data, telegram } = data;

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <Navbar user={user} telegramUrl={telegram.url} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        <Sidebar user={user} telegramUrl={telegram.url} balances={balances} />

        <main className="flex-1 min-w-0 space-y-6">
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                <span>{t('welcomeBack')} {user.full_name.split(' ')[0]}!</span>
                <span className="text-xl">👋</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                {t('dashboardSubtitle')}
              </p>
            </div>

            {/* Quick Referral Share Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={copyReferralLink}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 border border-navy-700/80 text-xs font-semibold text-slate-200 transition"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">{t('linkCopied')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t('copyRefLinkBtn')} {referrals.code}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Verification Banner */}
          <VerificationBanner status={user.status} telegramUrl={telegram.url} telegramUsername={telegram.username} />

          {/* Primary Balance Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Balance Card */}
            <div className="glass-card rounded-2xl p-5 border border-navy-800 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('totalPortfolioValue')}</span>
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {balances.total_balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-emerald-400">ETB</span>
              </div>
              <div className="mt-3 pt-3 border-t border-navy-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span>{t('availableCash')}</span>
                <span className="font-bold text-slate-200">{balances.available_balance.toLocaleString()} ETB</span>
              </div>
            </div>

            {/* Promotional Bonus Balance Card */}
            <div className="glass-card rounded-2xl p-5 border border-navy-800 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <span>{t('promotionalBonus')}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-400 font-semibold border border-sky-500/20">
                    {t('promoWalletBadge')}
                  </span>
                </span>
                <div className="w-7 h-7 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-400">
                  <Gift className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-sky-300">
                {balances.promotional_balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-sky-400">ETB</span>
              </div>
              <div className="mt-3 pt-3 border-t border-navy-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span>{lang === 'am' ? 'የቦነስ ሁኔታ፡' : 'Bonus status:'}</span>
                <span className="font-semibold text-slate-300">{t('promotionalNonCash')}</span>
              </div>
            </div>

            {/* Simulated Earnings Balance Card */}
            <div className="glass-card rounded-2xl p-5 border border-navy-800 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <span>{t('simulatedProductEarnings')}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                    {t('simulatedBadge')}
                  </span>
                </span>
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">
                +{balances.product_earnings_balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-emerald-400">ETB</span>
              </div>
              <div className="mt-3 pt-3 border-t border-navy-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span>{t('activeNodeCapital')}</span>
                <span className="font-bold text-slate-200">{balances.active_products_invested.toLocaleString()} ETB</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              href="/products"
              className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-navy-900 border border-emerald-500/20 hover:border-emerald-500/40 transition flex items-center gap-3 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">{t('buyProductsAction')}</div>
                <div className="text-[10px] text-slate-400">{t('exploreNodes')}</div>
              </div>
            </Link>

            <Link
              href="/my-products"
              className="p-3.5 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-850 border border-navy-800 hover:border-slate-700 transition flex items-center gap-3 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 group-hover:scale-105 transition shrink-0">
                <FolderKanban className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">{t('myPortfolioAction')}</div>
                <div className="text-[10px] text-slate-400">{active_products.length} {lang === 'am' ? 'ንቁ ኖዶች' : 'active nodes'}</div>
              </div>
            </Link>

            <Link
              href="/withdraw"
              className="p-3.5 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-850 border border-navy-800 hover:border-slate-700 transition flex items-center gap-3 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-105 transition shrink-0">
                <ArrowDownCircle className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">{t('withdrawalAction')}</div>
                <div className="text-[10px] text-slate-400">{t('min2000ETB')}</div>
              </div>
            </Link>

            <Link
              href="/referrals"
              className="p-3.5 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-850 border border-navy-800 hover:border-slate-700 transition flex items-center gap-3 text-left group"
            >
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400 group-hover:scale-105 transition shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">{t('referralsAction')}</div>
                <div className="text-[10px] text-slate-400">{referrals.total} {lang === 'am' ? 'ተመዝግበዋል' : 'registered'}</div>
              </div>
            </Link>
          </div>

          {/* Interactive Earnings Simulation Chart */}
          <EarningsChart
            data={chart_data}
            title={t('simulatedDailyActivity')}
            subtitle={lang === 'am' ? 'የተገመቱ እና የተመሰሉ ውጤቶች በጊዜ ሂደት' : 'Projected & simulated performance over time'}
          />

          {/* Referral Statistics & Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card rounded-2xl p-5 border border-navy-800 lg:col-span-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">{lang === 'am' ? 'የሪፈራል ውጤት' : 'Referral Performance'}</h3>
                  </div>
                  <Link href="/referrals" className="text-[11px] text-emerald-400 hover:underline">
                    {lang === 'am' ? 'ይመልከቱ' : 'Manage'}
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center mb-4">
                  <div className="p-2.5 rounded-xl bg-navy-950 border border-navy-800">
                    <div className="text-base font-extrabold text-white">{referrals.total}</div>
                    <div className="text-[10px] text-slate-400">{t('totalReferred')}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-navy-950 border border-navy-800">
                    <div className="text-base font-extrabold text-emerald-400">{referrals.approved}</div>
                    <div className="text-[10px] text-slate-400">{t('approvedReferrals')}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-navy-950 border border-navy-800">
                    <div className="text-base font-extrabold text-amber-400">{referrals.pending}</div>
                    <div className="text-[10px] text-slate-400">{t('pendingReview')}</div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {lang === 'am'
                    ? 'በእያንዳንዱ በተረጋገጠ ምዝገባ የ50 ብር የማስተዋወቂያ ቦነስ ያግኙ።'
                    : 'Earn 50 ETB promotional credit per new verified user registration with your unique code.'}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-navy-800/80">
                <button
                  onClick={copyReferralLink}
                  className="w-full py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? t('linkCopied') : t('copyLink')}</span>
                </button>
              </div>
            </div>

            {/* Recent Transactions Table */}
            <div className="glass-card rounded-2xl p-5 border border-navy-800 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">{t('navTransactions')}</h3>
                </div>
                <Link href="/transactions" className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1">
                  <span>{lang === 'am' ? 'ሁሉንም ይመልከቱ' : 'View All'}</span>
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                      <th className="pb-2">{lang === 'am' ? 'መግለጫ' : 'Description'}</th>
                      <th className="pb-2">{lang === 'am' ? 'ዋሌት' : 'Bucket'}</th>
                      <th className="pb-2">{lang === 'am' ? 'መጠን' : 'Amount'}</th>
                      <th className="pb-2 text-right">{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-800/60">
                    {recent_transactions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400">
                          {lang === 'am' ? 'ምንም የተመዘገቡ ግብይቶች የሉም።' : 'No transactions recorded yet.'}
                        </td>
                      </tr>
                    ) : (
                      recent_transactions.map((tx: any) => (
                        <tr key={tx.id} className="hover:bg-navy-900/40 transition">
                          <td className="py-2.5 pr-2">
                            <div className="font-semibold text-white truncate max-w-[220px]">{tx.description}</div>
                            <div className="text-[10px] text-slate-400">{new Date(tx.created_at).toLocaleDateString()}</div>
                          </td>
                          <td className="py-2.5 pr-2 capitalize text-slate-300">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-navy-950 border border-navy-800">
                              {tx.bucket}
                            </span>
                          </td>
                          <td className="py-2.5 pr-2 font-bold whitespace-nowrap">
                            <span className={tx.amount > 0 ? 'text-emerald-400' : 'text-slate-200'}>
                              {tx.amount > 0 ? `+${tx.amount.toFixed(2)}` : `${tx.amount.toFixed(2)}`} ETB
                            </span>
                          </td>
                          <td className="py-2.5 text-right capitalize">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                tx.status === 'completed'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                              }`}
                            >
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      <MobileNav />
      <Footer telegramUrl={telegram.url} />
    </div>
  );
}
