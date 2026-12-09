'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/i18n';
import {
  FolderKanban,
  Clock,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';

export default function MyProductsPage() {
  const { t, lang } = useLanguage();
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const fetchPortfolio = (status?: string) => {
    let url = '/api/my-products?';
    if (status && status !== 'all') url += `status=${status}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed');
        return res.json();
      })
      .then((json) => {
        if (json.success) setPurchases(json.purchases || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPortfolio(statusFilter);
  }, [statusFilter]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (isoString: string | null) => {
    if (!isoString) return null;
    const diff = new Date(isoString).getTime() - nowMs;
    if (diff <= 0) return '00:00:00';
    const hrs = Math.floor(diff / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalInvested = purchases.reduce((acc, curr) => acc + (curr.status === 'Active' ? curr.purchase_price : 0), 0);
  const totalRecorded = purchases.reduce((acc, curr) => acc + curr.actual_recorded_earnings, 0);

  const filterTabs = [
    { id: 'all', label: t('allProducts') },
    { id: 'Active', label: 'Active' },
    { id: 'Completed', label: 'Completed' },
    { id: 'Cancelled', label: 'Cancelled' },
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
                <FolderKanban className="w-7 h-7 text-emerald-400" />
                <span>{t('myPortfolioTitle')}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{t('myPortfolioSubtitle')}</p>
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t('exploreMarketplace')}</span>
            </Link>
          </div>

          {/* Portfolio Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card rounded-2xl p-5 border border-navy-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('activeNodeCapitalLabel')}</span>
              <div className="text-2xl font-black text-white mt-1">
                {totalInvested.toLocaleString()} <span className="text-xs font-bold text-emerald-400">ETB</span>
              </div>
              <div className="text-[10px] text-slate-500 mt-1">{t('currentlyOperating')}</div>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-navy-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('recordedSimulatedEarnings')}</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                +{totalRecorded.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                <span className="text-xs font-bold text-emerald-400">ETB</span>
              </div>
              <div className="text-[10px] text-slate-500 mt-1">{t('creditedAcrossCycles')}</div>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-navy-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('totalAllocations')}</span>
              <div className="text-2xl font-black text-slate-200 mt-1">
                {purchases.length} <span className="text-xs font-normal text-slate-400">{t('modules')}</span>
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                {purchases.filter((p) => p.status === 'Active').length} Active | {purchases.filter((p) => p.status === 'Completed').length} Completed
              </div>
            </div>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-2 border-b border-navy-800 pb-3">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${
                  statusFilter === tab.id
                    ? 'bg-navy-800 text-emerald-400 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Purchases List */}
          {purchases.length === 0 ? (
            <div className="glass-card rounded-3xl p-12 text-center border border-navy-800 max-w-lg mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-navy-900 border border-navy-800 text-slate-400 flex items-center justify-center mx-auto">
                <FolderKanban className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">{t('noAllocationsTitle')}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t('noAllocationsDesc')}</p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
              >
                <span>{t('browseProducts')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {purchases.map((item) => (
                <div
                  key={item.id}
                  className="glass-card rounded-3xl p-6 border border-navy-800 hover:border-emerald-500/30 transition shadow-xl space-y-4"
                >
                  {/* Top Bar */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-white">{item.product_name}</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-navy-900 text-slate-300 border border-navy-700">
                          {item.category}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {t('purchased')} {new Date(item.start_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'Active'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : item.status === 'Completed'
                          ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Operational Progress Bar */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">{t('durationCycleProgress')}</span>
                      <span className="font-bold text-slate-200">
                        {item.days_credited ?? 0}/{item.duration_days} {lang === 'am' ? 'ቀናት' : 'days'} ({item.days_remaining} {t('daysRemaining')})
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-navy-950 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                        style={{ width: `${item.progress_percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="p-3.5 rounded-2xl bg-navy-950/80 border border-navy-800 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('purchaseValue')}</span>
                      <span className="font-extrabold text-white">{item.purchase_price.toLocaleString()} ETB</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">
                        {lang === 'am' ? 'የ24 ሰዓት ክፍያ (ገቢ + ካፒታል)' : '24h Payout (Earning + Credit/Day)'}
                      </span>
                      <span className="font-bold text-emerald-400">
                        +{(item.total_daily_payout ?? item.projected_daily_earnings).toFixed(2)} ETB
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        +{item.projected_daily_earnings.toFixed(2)} + +{(item.daily_credit_return ?? 0).toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('recordedSimReturn')}</span>
                      <span className="font-extrabold text-teal-300">
                        +{item.actual_recorded_earnings.toFixed(2)} ETB
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t('projectedTotalReturn')}</span>
                      <span className="font-semibold text-slate-200">
                        +{item.projected_total_earnings.toLocaleString()} ETB
                      </span>
                    </div>
                  </div>

                  {/* Update Status Bar */}
                  <div className="pt-2 border-t border-navy-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      {item.status === 'Active' && item.next_payout_at ? (
                        <span className="font-mono text-emerald-300 font-semibold">
                          {lang === 'am' ? 'ቀጣይ ክፍያ በ፡ ' : 'Next 24h payout: '}
                          {formatCountdown(item.next_payout_at)}
                        </span>
                      ) : (
                        <span>{t('lastSimulationRun')} {item.last_earnings_date || t('awaitingDailyCycle')}</span>
                      )}
                    </span>
                    <span className="text-slate-500">{t('node')}{item.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <MobileNav />
      <Footer />
    </div>
  );
}
