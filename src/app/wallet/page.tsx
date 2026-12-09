'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import VerificationBanner from '@/components/VerificationBanner';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/i18n';
import {
  Wallet,
  Gift,
  TrendingUp,
  Receipt,
  Search,
  Filter,
  Send,
  ExternalLink,
  ArrowDownCircle,
  PlusCircle,
  ShieldAlert,
  Info,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

export default function WalletPage() {
  const { t, lang } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchWallet = (type?: string, search?: string) => {
    let url = '/api/wallet?';
    if (type && type !== 'all') url += `type=${type}&`;
    if (search) url += `search=${encodeURIComponent(search)}&`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((json) => {
        if (json.success) setData(json);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWallet(typeFilter, searchTerm);
  }, [typeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWallet(typeFilter, searchTerm);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { wallet, user_status, is_partially_approved, is_fully_approved, telegram_admin_url, transactions } = data;

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        <Sidebar user={{ username: 'User', status: user_status }} telegramUrl={telegram_admin_url} />

        <main className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                <Wallet className="w-7 h-7 text-emerald-400" />
                <span>{t('walletBalancesTitle')}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {t('walletBalancesSubtitle')}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={telegram_admin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-950/40 hover:bg-sky-900/40 border border-sky-500/30 text-sky-300 font-bold text-xs transition"
              >
                <Send className="w-4 h-4 text-sky-400" />
                <span>{t('depositViaTelegram')}</span>
              </a>
            </div>
          </div>

          {/* Verification Banner */}
          <VerificationBanner status={user_status} telegramUrl={telegram_admin_url} />

          {/* Three Separate Balances Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 1. Available Wallet Balance (Withdrawable) */}
            <div className="glass-card rounded-3xl p-6 border border-emerald-500/20 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('availableWallet')}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                  {t('withdrawableBadge')}
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-white">
                {wallet.available_balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-emerald-400">ETB</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {lang === 'am'
                  ? 'ለኖድ ግዢዎች ወይም ለገንዘብ ማውጣት ዝግጁ የሆነ እውነተኛ ገንዘብ።'
                  : 'Real, unencumbered funds available for product purchases or withdrawals.'}
              </p>
              <div className="mt-4 pt-3 border-t border-navy-800 flex items-center justify-between">
                <a
                  href="/withdraw"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                >
                  <ArrowDownCircle className="w-4 h-4" />
                  <span>{t('navWithdraw')}</span>
                </a>
              </div>
            </div>

            {/* 2. Promotional Bonus Balance (Non-Cash) */}
            <div className="glass-card rounded-3xl p-6 border border-sky-500/20 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('promotionalBonus')}</span>
                <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 text-[10px] font-bold border border-sky-500/20">
                  {t('nonWithdrawableBadge')}
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-sky-300">
                {wallet.promotional_balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-sky-400">ETB</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {lang === 'am'
                  ? 'የምዝገባ ቦነስ (100 ብር) እና የሪፈራል ቦነስ (50 ብር)። የማይወጣ የማስተዋወቂያ ክሬዲት።'
                  : 'Promotional credits from signup (100 ETB) and referrals (50 ETB). Non-cash promotional tokens.'}
              </p>
            </div>

            {/* 3. Product Earnings Balance */}
            <div className="glass-card rounded-3xl p-6 border border-teal-500/20 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('simulatedProductEarnings')}</span>
                <span className="px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 text-[10px] font-bold border border-teal-500/20">
                  {t('simulatedBadge')}
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-black text-teal-300">
                +{wallet.product_earnings_balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-teal-400">ETB</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {lang === 'am'
                  ? 'በንቁ የቴሌኮም ኖድ ምደባዎችዎ ላይ የተሰበሰቡ የተመሰሉ ተመላሾች።'
                  : 'Accumulated simulated yields generated across your active product node allocations.'}
              </p>
              <div className="mt-4 pt-3 border-t border-navy-800 flex items-center justify-between text-xs text-slate-400">
                <span>{t('activeNodeCapital')} {wallet.active_products_invested.toLocaleString()} ETB</span>
              </div>
            </div>
          </div>

          {/* Account Funding / Deposit Guide Card */}
          <div className="glass-card rounded-3xl p-6 border border-navy-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400">
                  <PlusCircle className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-white">{t('howToFundAccount')}</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {lang === 'am'
                  ? 'ለኖድ ግዢዎች የሚወጣ ሂሳብዎን ለመሙላት የቴሌግራም አስተዳዳሪያችንን ያነጋግሩ። የሚደገፉ የክፍያ መንገዶች ቴሌብር፣ ሲቢኢ ብር እና አዋሽ ባንክን ያካትታሉ።'
                  : 'To top up your available balance for product purchases, send a deposit request to our Telegram admin. Supported payment channels include Telebirr, CBE Birr, and Awash Bank. Once payment slip is confirmed, your available wallet is credited immediately.'}
              </p>
            </div>

            <div className="shrink-0">
              <a
                href={telegram_admin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg transition"
              >
                <Send className="w-4 h-4" />
                <span>{lang === 'am' ? 'ገንዘብ ለማስገባት አስተዳዳሪን ያነጋግሩ' : 'Contact Telegram Admin for Deposit'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Wallet Transaction History Table with Filter and Search */}
          <div className="glass-card rounded-3xl p-6 border border-navy-800 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-navy-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-emerald-400" />
                  <span>{t('walletTransactionsLedger')}</span>
                </h3>
              </div>

              {/* Filters & Search */}
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-navy-900 border border-navy-700 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="all">{lang === 'am' ? 'ሁሉም የግብይት አይነቶች' : 'All Transaction Types'}</option>
                  <option value="signup_bonus">{lang === 'am' ? 'የምዝገባ ቦነስ' : 'Signup Bonus'}</option>
                  <option value="referral_bonus">{lang === 'am' ? 'የሪፈራል ቦነስ' : 'Referral Bonus'}</option>
                  <option value="product_purchase">{lang === 'am' ? 'የምርት ግዢ' : 'Product Purchase'}</option>
                  <option value="simulated_earnings">{lang === 'am' ? 'የተመሰሉ ገቢዎች' : 'Simulated Earnings'}</option>
                  <option value="deposit">{lang === 'am' ? 'ገንዘብ ማስገባት' : 'Deposit'}</option>
                  <option value="withdrawal">{lang === 'am' ? 'ገንዘብ ማውጣት' : 'Withdrawal'}</option>
                  <option value="refund">{lang === 'am' ? 'ተመላሽ' : 'Refund'}</option>
                </select>

                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={lang === 'am' ? 'ይፈልጉ...' : 'Search ref or description...'}
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-navy-900 border border-navy-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-48 sm:w-56"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </form>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">{lang === 'am' ? 'መለያ' : 'Reference'}</th>
                    <th className="pb-3">{lang === 'am' ? 'አይነት' : 'Type'}</th>
                    <th className="pb-3">{lang === 'am' ? 'መግለጫ' : 'Description'}</th>
                    <th className="pb-3">{lang === 'am' ? 'ዋሌት' : 'Wallet Bucket'}</th>
                    <th className="pb-3">{lang === 'am' ? 'መጠን' : 'Amount'}</th>
                    <th className="pb-3">{lang === 'am' ? 'ቀሪ ሂሳብ' : 'Balance After'}</th>
                    <th className="pb-3 text-right">{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        {lang === 'am' ? 'ምንም ግብይቶች አልተገኙም።' : 'No transactions found.'}
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx: any) => (
                      <tr key={tx.id} className="hover:bg-navy-900/40 transition">
                        <td className="py-3 pr-2 font-mono text-[11px] text-slate-300">
                          {tx.reference_id}
                          <div className="text-[10px] text-slate-500">
                            {new Date(tx.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-3 pr-2 capitalize font-semibold text-white">
                          {tx.type.replace('_', ' ')}
                        </td>
                        <td className="py-3 pr-2 text-slate-300 max-w-xs truncate">
                          {tx.description}
                        </td>
                        <td className="py-3 pr-2 capitalize">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-navy-950 border border-navy-800 text-slate-300">
                            {tx.bucket}
                          </span>
                        </td>
                        <td className="py-3 pr-2 font-bold whitespace-nowrap">
                          <span className={tx.amount > 0 ? 'text-emerald-400' : 'text-slate-200'}>
                            {tx.amount > 0 ? `+${tx.amount.toFixed(2)}` : `${tx.amount.toFixed(2)}`} ETB
                          </span>
                        </td>
                        <td className="py-3 pr-2 font-mono text-slate-300">
                          {tx.balance_after.toFixed(2)} ETB
                        </td>
                        <td className="py-3 text-right">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              tx.status === 'completed'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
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
        </main>
      </div>

      <MobileNav />
      <Footer />
    </div>
  );
}
