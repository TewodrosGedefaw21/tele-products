'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import VerificationBanner from '@/components/VerificationBanner';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/i18n';
import {
  ArrowDownCircle,
  AlertTriangle,
  Send,
  ExternalLink,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  ShieldCheck,
  Info,
} from 'lucide-react';

export default function WithdrawPage() {
  const { t, lang } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Telebirr');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const fetchWithdrawals = () => {
    fetch('/api/withdrawals')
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
    fetchWithdrawals();
  }, []);

  const parsedAmount = parseFloat(amount) || 0;
  const feePercent = data?.fee_percent || 2.5;
  const feeAmount = (parsedAmount * feePercent) / 100;
  const netAmount = Math.max(0, parsedAmount - feeAmount);

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (parsedAmount < (data?.min_withdrawal || 2000)) {
      setFormError(
        lang === 'am'
          ? `ዝቅተኛው የማውጫ መጠን ${(data?.min_withdrawal || 2000).toLocaleString()} ብር ነው።`
          : `Minimum withdrawal is ${(data?.min_withdrawal || 2000).toLocaleString()} ETB.`
      );
      return;
    }

    if (parsedAmount > (data?.available_balance || 0)) {
      setFormError(
        lang === 'am'
          ? `የጠየቁት መጠን ካለዎት ${(data?.available_balance || 0).toLocaleString()} ብር በላይ ነው።`
          : `Amount exceeds your available balance of ${(data?.available_balance || 0).toLocaleString()} ETB.`
      );
      return;
    }

    if (!accountNumber || accountNumber.trim().length < 5) {
      setFormError(lang === 'am' ? 'እባክዎ ትክክለኛ የሂሳብ ወይም የስልክ ቁጥር ያስገቡ።' : 'Please enter a valid account or phone number.');
      return;
    }

    if (!accountName || accountName.trim().length < 2) {
      setFormError(lang === 'am' ? 'እባክዎ የተመዘገበውን የሂሳብ ባለቤት ሙሉ ስም ያስገቡ።' : 'Please enter the registered account holder name.');
      return;
    }

    setShowConfirm(true);
  };

  const handleExecuteWithdrawal = async () => {
    setSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parsedAmount,
          payment_method: paymentMethod,
          account_number: accountNumber,
          account_name: accountName,
        }),
      });

      const resData = await res.json();

      if (!res.ok) {
        throw new Error(resData.error || 'Withdrawal submission failed.');
      }

      setFormSuccess(
        lang === 'am'
          ? 'የገንዘብ ማውጣት ጥያቄዎ በተሳካ ሁኔታ ቀርቧል! በአስተዳዳሪው ቡድን ከተረጋገጠ በኋላ ይፈጸማል።'
          : 'Withdrawal request submitted successfully! It is now pending administrative verification.'
      );
      setShowConfirm(false);
      setAmount('');
      setAccountNumber('');
      setAccountName('');
      fetchWithdrawals();
    } catch (err: any) {
      setFormError(err.message || 'Error occurred');
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { available_balance, min_withdrawal, processing_timeframe, is_fully_approved, is_partially_approved, telegram_admin_url, withdrawals } = data;

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        <Sidebar user={{ username: 'User', status: is_fully_approved ? 'FULLY_APPROVED' : 'PARTIALLY_APPROVED' }} telegramUrl={telegram_admin_url} />

        <main className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                <ArrowDownCircle className="w-7 h-7 text-emerald-400" />
                <span>{t('withdrawalTitle')}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {t('withdrawalSubtitle')}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-navy-900 border border-navy-800 text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">{t('availableWallet')}</span>
              <span className="text-xl sm:text-2xl font-black text-white">
                {available_balance.toLocaleString()} <span className="text-xs font-bold text-emerald-400">ETB</span>
              </span>
            </div>
          </div>

          {/* Verification Warning if partially approved */}
          {is_partially_approved && (
            <VerificationBanner status="PARTIALLY_APPROVED" telegramUrl={telegram_admin_url} />
          )}

          {/* Form and Preview Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-navy-800 lg:col-span-2 shadow-2xl">
              <h2 className="text-lg font-bold text-white mb-4">{t('requestWithdrawalTitle')}</h2>

              {formError && (
                <div className="mb-5 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="mb-5 p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <form onSubmit={handlePreSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>{t('withdrawalAmountLabel')}</span>
                    <span className="text-[11px] text-slate-400">{lang === 'am' ? 'ዝቅተኛ፡' : 'Min:'} {min_withdrawal.toLocaleString()} ETB</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={min_withdrawal}
                    max={available_balance}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 2500"
                    className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                    {t('paymentChannelLabel')}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Telebirr">Telebirr (ቴሌብር - ኢትዮ ቴሌኮም)</option>
                    <option value="CBE Birr">CBE Birr (ሲቢኢ ብር - የኢትዮጵያ ንግድ ባንክ)</option>
                    <option value="Commercial Bank of Ethiopia (CBE)">Commercial Bank of Ethiopia (የባንክ ሂሳብ)</option>
                    <option value="Awash Bank">Awash Bank (አዋሽ ባንክ)</option>
                    <option value="Dashen Bank">Dashen Bank (ዳሸን ባንክ)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                      {t('accountNumberLabel')}
                    </label>
                    <input
                      type="text"
                      required
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="e.g. +251911..."
                      className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                      {t('accountNameLabel')}
                    </label>
                    <input
                      type="text"
                      required
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="e.g. Abebe Bikila"
                      className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={is_partially_approved || available_balance < min_withdrawal}
                    className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all disabled:opacity-50"
                  >
                    {is_partially_approved
                      ? (lang === 'am' ? 'ገንዘብ ለማውጣት መለያዎ ሙሉ በሙሉ መጽደቅ አለበት' : 'Account Must Be Fully Approved to Withdraw')
                      : available_balance < min_withdrawal
                      ? (lang === 'am' ? `በቂ ቀሪ ሂሳብ የለም (ዝቅተኛ፡ ${min_withdrawal} ብር)` : `Insufficient Balance (Min: ${min_withdrawal} ETB)`)
                      : t('submitWithdrawalBtn')}
                  </button>
                </div>
              </form>
            </div>

            {/* Live Calculation Preview Card */}
            <div className="glass-card rounded-3xl p-6 border border-navy-800 shadow-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-4">{t('payoutBreakdown')}</h3>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>{t('requestedAmount')}</span>
                    <span className="font-bold text-white font-mono">
                      {parsedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ETB
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>{t('adminFee')} ({feePercent}%):</span>
                    <span className="font-bold text-rose-400 font-mono">
                      -{feeAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ETB
                    </span>
                  </div>
                  <div className="pt-3 border-t border-navy-800 flex justify-between items-center text-sm">
                    <span className="font-bold text-slate-200">{t('netEstimatedPayout')}</span>
                    <span className="font-black text-emerald-400 text-lg font-mono">
                      {netAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ETB
                    </span>
                  </div>
                </div>

                <div className="mt-6 p-3.5 rounded-xl bg-navy-950/70 border border-navy-800 text-[11px] text-slate-400 space-y-1.5 leading-relaxed">
                  <p>
                    ✓ {lang === 'am' ? 'የገንዘብ ማውጣት መብት በሌሎች ሰዎች ምልመላ ላይ የተመሰረተ አይደለም።' : 'Recruitment of other customers is never a condition for accessing deposited funds or legitimate earnings.'}
                  </p>
                  <p>
                    ✓ {lang === 'am' ? 'የተፈቀዱ ጥያቄዎች በጥንቃቄ ተረጋግጠው ይፈጸማሉ።' : 'For this demonstration platform, withdrawals are processed as audit simulations.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Withdrawal History Table */}
          <div className="glass-card rounded-3xl p-6 border border-navy-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white">{t('withdrawalHistory')}</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">{lang === 'am' ? 'መለያ' : 'ID'}</th>
                    <th className="pb-3">{lang === 'am' ? 'ቀን' : 'Date'}</th>
                    <th className="pb-3">{lang === 'am' ? 'የክፍያ ዘዴ' : 'Channel'}</th>
                    <th className="pb-3">{lang === 'am' ? 'የተቀባይ ሂሳብ' : 'Recipient Account'}</th>
                    <th className="pb-3">{lang === 'am' ? 'የተጠየቀ መጠን' : 'Gross Amount'}</th>
                    <th className="pb-3">{lang === 'am' ? 'የተጣራ ክፍያ' : 'Net Dispatched'}</th>
                    <th className="pb-3 text-right">{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {withdrawals.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        {lang === 'am' ? 'ምንም የገንዘብ ማውጣት ታሪክ የለም።' : 'No withdrawal requests recorded yet.'}
                      </td>
                    </tr>
                  ) : (
                    withdrawals.map((w: any) => (
                      <tr key={w.id} className="hover:bg-navy-900/40 transition">
                        <td className="py-3 pr-2 font-mono text-slate-400">#{w.id}</td>
                        <td className="py-3 pr-2 text-slate-300">
                          {new Date(w.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 pr-2 font-semibold text-white">{w.payment_method}</td>
                        <td className="py-3 pr-2 font-mono text-[11px] text-slate-300">
                          {w.account_details?.account_number || 'N/A'}
                          <div className="text-[10px] text-slate-500">{w.account_details?.account_name}</div>
                        </td>
                        <td className="py-3 pr-2 font-bold text-slate-200">
                          {w.amount.toLocaleString()} ETB
                        </td>
                        <td className="py-3 pr-2 font-extrabold text-emerald-400">
                          {w.net_amount.toLocaleString()} ETB
                        </td>
                        <td className="py-3 text-right">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              w.status === 'Completed'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : w.status === 'Pending'
                                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                                : w.status === 'Approved' || w.status === 'Processing'
                                ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                            }`}
                          >
                            {w.status === 'Completed' && lang === 'am'
                              ? 'የተጠናቀቀ'
                              : w.status === 'Pending' && lang === 'am'
                              ? 'በመጠባበቅ ላይ'
                              : w.status === 'Approved' && lang === 'am'
                              ? 'የጸደቀ'
                              : w.status === 'Rejected' && lang === 'am'
                              ? 'ውድቅ የተደረገ'
                              : w.status}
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
