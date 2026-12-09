'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/i18n';
import { Receipt, Search } from 'lucide-react';

export default function TransactionsPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTx = (type?: string, search?: string) => {
    let url = '/api/wallet?';
    if (type && type !== 'all') url += `type=${type}&`;
    if (search) url += `search=${encodeURIComponent(search)}&`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json();
      })
      .then((json) => {
        if (json.success) setData(json);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTx(typeFilter, searchTerm);
  }, [typeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTx(typeFilter, searchTerm);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const transactions = data?.transactions || [];

  const filterTabs = [
    { id: 'all', label: t('txAll') },
    { id: 'signup_bonus', label: t('txSignupBonus') },
    { id: 'referral_bonus', label: t('txReferralBonus') },
    { id: 'product_purchase', label: t('txPurchases') },
    { id: 'simulated_earnings', label: t('txSimulatedEarnings') },
    { id: 'deposit', label: t('txDeposits') },
    { id: 'withdrawal', label: t('txWithdrawals') },
    { id: 'adjustment', label: t('txAdjustments') },
    { id: 'refund', label: t('txRefunds') },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        <Sidebar user={{ username: 'User' }} />

        <main className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                <Receipt className="w-7 h-7 text-emerald-400" />
                <span>{t('transactionsTitle')}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{t('transactionsSubtitle')}</p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="glass-card rounded-2xl p-4 border border-navy-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTypeFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    typeFilter === tab.id
                      ? 'bg-navy-800 text-emerald-400 border border-emerald-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="pl-8 pr-3 py-1.5 rounded-xl bg-navy-900 border border-navy-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-full sm:w-64"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </form>
          </div>

          {/* Table */}
          <div className="glass-card rounded-3xl p-6 border border-navy-800 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">{t('colRefDate')}</th>
                    <th className="pb-3">{t('colType')}</th>
                    <th className="pb-3">{t('colDescription')}</th>
                    <th className="pb-3">{t('colBucket')}</th>
                    <th className="pb-3">{t('colAmount')}</th>
                    <th className="pb-3">{t('colBalanceAfter')}</th>
                    <th className="pb-3 text-right">{t('colStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        {t('noTransactions')}
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx: any) => (
                      <tr key={tx.id} className="hover:bg-navy-900/40 transition">
                        <td className="py-3 pr-2 font-mono text-[11px] text-slate-300">
                          {tx.reference_id}
                          <div className="text-[10px] text-slate-500">
                            {new Date(tx.created_at).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </div>
                        </td>
                        <td className="py-3 pr-2 capitalize font-semibold text-white whitespace-nowrap">
                          {tx.type.replace('_', ' ')}
                        </td>
                        <td className="py-3 pr-2 text-slate-300 max-w-sm truncate">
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
