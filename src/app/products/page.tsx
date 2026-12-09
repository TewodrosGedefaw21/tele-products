'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import VerificationBanner from '@/components/VerificationBanner';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/i18n';
import {
  ShoppingBag,
  TrendingUp,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Send,
  ExternalLink,
  CheckCircle2,
  X,
  Loader2,
  ArrowRight,
  Sparkles,
  Zap,
} from 'lucide-react';

export default function ProductsPage() {
  const router = useRouter();
  const { t, lang } = useLanguage();

  const [products, setProducts] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Purchase modal states
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/auth/me').then((r) => r.json()),
    ])
      .then(([prodData, meData]) => {
        if (prodData.success) setProducts(prodData.products || []);
        if (meData.authenticated) {
          setUserProfile(meData.user);
          setWallet(meData.wallet);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleOpenPurchase = (product: any) => {
    setSelectedProduct(product);
    setPurchaseError(null);
    setPurchaseSuccess(null);
  };

  const handleConfirmPurchase = async () => {
    if (!selectedProduct) return;
    setPurchasing(true);
    setPurchaseError(null);

    try {
      const res = await fetch('/api/products/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: selectedProduct.id }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to complete product purchase.');
      }

      setPurchaseSuccess(
        lang === 'am'
          ? 'ግዢው ተረጋግጧል! ወደ ንቁ ፖርትፎሊዮዎ በማዘዋወር ላይ...'
          : 'Purchase confirmed! Redirecting to your active portfolio...'
      );

      if (wallet) {
        setWallet((prev: any) => ({
          ...prev,
          available_balance: data.new_balance,
        }));
      }

      setTimeout(() => {
        router.push('/my-products');
      }, 1500);
    } catch (err: any) {
      setPurchaseError(err.message || 'Transaction could not be completed.');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const telegramUrl = 'https://t.me/TELE_PRODUCTS_ADMIN';
  const availableBal = wallet?.available_balance || 0;

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <Navbar user={userProfile} telegramUrl={telegramUrl} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        <Sidebar user={userProfile} telegramUrl={telegramUrl} />

        <main className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                <ShoppingBag className="w-7 h-7 text-emerald-400" />
                <span>{t('productMarketplaceTitle')}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {t('productMarketplaceSubtitle')}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-navy-900 border border-navy-800 text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                {t('availableCash')}
              </span>
              <span className="text-sm font-extrabold text-white">
                {availableBal.toLocaleString()} <span className="text-emerald-400 font-bold">ETB</span>
              </span>
            </div>
          </div>

          {/* Verification Banner */}
          {userProfile && (
            <VerificationBanner status={userProfile.status} telegramUrl={telegramUrl} />
          )}

          {/* Regulatory Disclaimer Notice */}
          <div className="p-4 rounded-2xl bg-navy-900/60 border border-navy-800 text-xs text-slate-400 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-slate-200">
                {lang === 'am' ? 'የማሳያ ማስታወሻ፡' : 'Demonstration Disclosure:'}
              </strong>{' '}
              {t('demonstrationDisclosure')}
            </p>
          </div>

          {/* Product Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="glass-card rounded-3xl p-6 border border-navy-800 hover:border-emerald-500/30 transition flex flex-col justify-between shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {prod.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                      {prod.badge || 'Standard'}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">{prod.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-5 min-h-[48px]">
                    {prod.description}
                  </p>

                  <div className="p-4 rounded-2xl bg-navy-950/80 border border-navy-800 space-y-2.5 mb-5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">{t('allocationPrice')}</span>
                      <span className="text-base font-extrabold text-white">
                        {prod.price.toLocaleString()} ETB
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">{t('durationCycle')}</span>
                      <span className="font-semibold text-slate-200">{prod.duration_days} {lang === 'am' ? 'ቀናት' : 'Days'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">{t('projectedDailyRate')}</span>
                      <span className="font-bold text-emerald-400">+{prod.projected_daily_rate}% / {lang === 'am' ? 'ቀን' : 'day'}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-navy-800">
                      <span className="text-slate-400">{t('projectedTotalReturn')}</span>
                      <span className="font-extrabold text-teal-300">
                        +{prod.projected_total_return.toLocaleString()} ETB
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">{t('riskClassification')}</span>
                      <span className="font-semibold text-slate-300">{prod.risk_level}</span>
                    </div>
                  </div>

                  {prod.features && prod.features.length > 0 && (
                    <div className="space-y-1.5 mb-6 text-[11px] text-slate-300">
                      {prod.features.slice(0, 3).map((feat: string, i: number) => (
                        <div key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <button
                    onClick={() => handleOpenPurchase(prod)}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/10 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5 fill-slate-950" />
                    <span>{t('reviewAndPurchase')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Purchase Confirmation Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg rounded-3xl bg-navy-900 border border-navy-700 p-6 sm:p-8 shadow-2xl text-slate-200">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-navy-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 text-white mb-4">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">{t('confirmPurchase')}</h3>
                <p className="text-xs text-slate-400">
                  {lang === 'am' ? 'የምርት ግዢ ማረጋገጫ ግምገማ' : 'Product purchase authorization review'}
                </p>
              </div>
            </div>

            {purchaseError && (
              <div className="mb-5 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div className="space-y-2">
                  <p>{purchaseError}</p>
                </div>
              </div>
            )}

            {purchaseSuccess && (
              <div className="mb-5 p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{purchaseSuccess}</span>
              </div>
            )}

            {/* Product Summary Table */}
            <div className="p-4 rounded-2xl bg-navy-950 border border-navy-800 space-y-2.5 text-xs mb-5">
              <div className="flex justify-between">
                <span className="text-slate-400">{lang === 'am' ? 'የተመረጠ ምርት፡' : 'Selected Product:'}</span>
                <span className="font-bold text-white">{selectedProduct.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('allocationPrice')}</span>
                <span className="font-extrabold text-white">{selectedProduct.price.toLocaleString()} ETB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('durationCycle')}</span>
                <span className="text-slate-200">{selectedProduct.duration_days} {lang === 'am' ? 'ቀናት' : 'Days'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('projectedDailyRate')}</span>
                <span className="font-bold text-emerald-400">+{selectedProduct.projected_daily_rate}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('projectedTotalReturn')}</span>
                <span className="font-extrabold text-teal-300">+{selectedProduct.projected_total_return.toLocaleString()} ETB</span>
              </div>
              <div className="pt-2 border-t border-navy-800 flex justify-between">
                <span className="text-slate-400">{lang === 'am' ? 'ያለዎት ሚዛን፡' : 'Your Available Balance:'}</span>
                <span className={`font-bold ${availableBal >= selectedProduct.price ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {availableBal.toLocaleString()} ETB
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-navy-800">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 text-xs font-semibold"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                disabled={purchasing || Boolean(purchaseSuccess)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg transition flex items-center gap-2 disabled:opacity-50"
              >
                {purchasing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{lang === 'am' ? 'ግብይቱን በማካሄድ ላይ...' : 'Processing Transaction...'}</span>
                  </>
                ) : (
                  <>
                    <span>
                      {lang === 'am'
                        ? `ያረጋግጡ እና ${selectedProduct.price.toLocaleString()} ብር ይቀንሱ`
                        : `Confirm & Deduct ${selectedProduct.price.toLocaleString()} ETB`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <MobileNav />
      <Footer />
    </div>
  );
}
