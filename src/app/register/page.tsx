'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Logo from '@/components/Logo';
import { useLanguage } from '@/lib/i18n';
import {
  User,
  AtSign,
  Mail,
  Lock,
  Gift,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Loader2,
  XCircle,
  RefreshCw,
  Copy,
  Check,
  Send,
  Sparkles,
} from 'lucide-react';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, lang } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Referral code validation state
  const [refChecking, setRefChecking] = useState(false);
  const [refStatus, setRefStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [refMessage, setRefMessage] = useState('');

  // Post-registration success state with generated referral code
  const [registeredUser, setRegisteredUser] = useState<any>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Auto-populate referral code if present in URL
  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      const cleaned = ref.trim().toUpperCase();
      setReferralCode(cleaned);
      validateReferralCode(cleaned);
    }
  }, [searchParams]);

  const validateReferralCode = async (code: string) => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setRefStatus('idle');
      setRefMessage('');
      return;
    }
    setRefChecking(true);
    setRefStatus('idle');
    try {
      const res = await fetch(`/api/auth/check-referral?code=${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      setRefStatus(data.valid ? 'valid' : 'invalid');
      setRefMessage(data.message);
    } catch {
      setRefStatus('idle');
      setRefMessage('');
    } finally {
      setRefChecking(false);
    }
  };

  const handleReferralBlur = () => {
    if (referralCode.trim()) {
      validateReferralCode(referralCode);
    }
  };

  const handleReferralChange = (val: string) => {
    const upper = val.toUpperCase();
    setReferralCode(upper);
    setRefStatus('idle');
    setRefMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!termsAccepted) {
      setError('You must accept the terms of service and risk disclosure to create an account.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // Block submit if referral code is typed but invalid
    if (referralCode.trim() && refStatus === 'invalid') {
      setError(`The referral code "${referralCode.trim().toUpperCase()}" is not valid. Please correct it or leave it empty.`);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          username,
          email_or_phone: emailOrPhone,
          password,
          confirm_password: confirmPassword,
          referral_code: referralCode.trim() || null,
          terms_accepted: termsAccepted,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to complete registration.');
      }

      // Store registered user to display their generated referral code
      setRegisteredUser(data.user);
    } catch (err: any) {
      setError(err.message || 'Registration error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    if (!registeredUser?.referral_code) return;
    navigator.clipboard.writeText(registeredUser.referral_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const copyLink = () => {
    if (!registeredUser?.referral_code) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/register?ref=${registeredUser.referral_code}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const shareToTelegram = () => {
    if (!registeredUser?.referral_code) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/register?ref=${registeredUser.referral_code}`;
    const text = encodeURIComponent(
      `Join me on Tele Products! Sign up with my referral code ${registeredUser.referral_code} to get an instant 100 ETB promotional bonus:`
    );
    window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${text}`, '_blank');
  };

  // If user just registered, show the celebration & generated referral code card!
  if (registeredUser) {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const refUrl = `${origin}/register?ref=${registeredUser.referral_code}`;

    return (
      <div className="glass-card rounded-3xl p-6 sm:p-10 border border-emerald-500/40 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{t('regSuccessTitle')}</h1>
          <p className="text-xs sm:text-sm text-slate-400">{t('regSuccessSubtitle')}</p>
        </div>

        {/* Bonus Notification Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-teal-950/60 border border-emerald-500/30 flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-emerald-400 shrink-0" />
          <div className="text-xs text-emerald-200">
            <span className="font-bold text-white block text-sm">
              {lang === 'am' ? '100 ብር የመግቢያ ቦነስ ተሰጥቷል' : '100 ETB Welcome Bonus Credited'}
            </span>
            <span>
              {lang === 'am'
                ? 'የማስተዋወቂያ ቦነስዎ ወደ ቦነስ ዋሌትዎ ገቢ ሆኗል።'
                : 'Your promotional bonus has been credited to your bonus wallet.'}
            </span>
          </div>
        </div>

        {/* Generated Referral Code Card */}
        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-700 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-emerald-400" />
              <span>{t('yourGeneratedRefCode')}</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
              {lang === 'am' ? 'ልዩ ኮድ' : 'Unique Code'}
            </span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-navy-950 border border-navy-800">
            <span className="font-mono text-xl sm:text-2xl font-black text-emerald-400 tracking-wider">
              {registeredUser.referral_code}
            </span>
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 transition"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{t('codeCopied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t('copyCodeBtn')}</span>
                </>
              )}
            </button>
          </div>

          <div className="text-xs text-slate-400 leading-relaxed">
            {t('shareCodeToEarn')}
          </div>

          {/* Referral URL and Quick Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={copyLink}
              className="flex-1 py-2.5 px-4 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">{lang === 'am' ? 'ሊንኩ ተቀድቷል!' : 'Link Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-400" />
                  <span>{t('copyLinkBtn')}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={shareToTelegram}
              className="py-2.5 px-4 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 text-xs font-bold flex items-center justify-center gap-2 transition"
            >
              <Send className="w-4 h-4" />
              <span>{lang === 'am' ? 'በቴሌግራም አጋራ' : 'Share on Telegram'}</span>
            </button>
          </div>
        </div>

        {/* Continue Button */}
        <div>
          <button
            type="button"
            onClick={() => {
              router.push('/dashboard');
              router.refresh();
            }}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
          >
            <span>{t('goToDashboardAction')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-10 border border-navy-800 shadow-2xl">
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{t('registerTitle')}</h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-400">
          {t('registerSubtitle').split('100 ETB')[0]}
          <strong className="text-emerald-400 font-bold">100 ETB</strong>
          {t('registerSubtitle').split('100 ETB')[1]}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs sm:text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            {t('fullName')}
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Abebe Bikila"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-900 border border-navy-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
            />
          </div>
        </div>

        {/* Username */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            {t('username')}
          </label>
          <div className="relative">
            <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="e.g. abebe2026"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-900 border border-navy-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
            />
          </div>
        </div>

        {/* Email or Phone */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            {t('emailOrPhone')}
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              required
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              placeholder="email@domain.com or +251911..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-900 border border-navy-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
            />
          </div>
        </div>

        {/* Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              {t('password')}
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-900 border border-navy-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              {t('confirmPassword')}
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-900 border border-navy-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Referral Code with live validation */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
            <span>{t('referralCodeOptional')}</span>
            {refStatus === 'valid' && (
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> {t('referralLinked')}
              </span>
            )}
            {refStatus === 'invalid' && (
              <span className="text-[10px] text-rose-400 font-bold bg-rose-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                <XCircle className="w-3 h-3" /> {t('referralCodeInvalid')}
              </span>
            )}
          </label>
          <div className="relative">
            <Gift className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition ${
              refStatus === 'valid' ? 'text-emerald-400' : refStatus === 'invalid' ? 'text-rose-400' : 'text-slate-400'
            }`} />
            <input
              type="text"
              value={referralCode}
              onChange={(e) => handleReferralChange(e.target.value)}
              onBlur={handleReferralBlur}
              placeholder="e.g. TP-ABEBE-123"
              className={`w-full pl-10 pr-10 py-3 rounded-xl bg-navy-900 border text-white placeholder-slate-500 text-sm font-mono focus:outline-none focus:ring-1 transition uppercase ${
                refStatus === 'valid'
                  ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500'
                  : refStatus === 'invalid'
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                  : 'border-navy-700/80 focus:border-emerald-500 focus:ring-emerald-500'
              }`}
            />
            {refChecking && (
              <RefreshCw className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
            )}
            {!refChecking && refStatus === 'valid' && (
              <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
            )}
            {!refChecking && refStatus === 'invalid' && (
              <XCircle className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-400" />
            )}
          </div>
          {/* Validation message */}
          {refMessage && (
            <p className={`mt-1.5 text-[11px] flex items-center gap-1 ${
              refStatus === 'valid' ? 'text-emerald-400' : 'text-rose-400'
            }`}>
              {refStatus === 'valid' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
              {refMessage}
            </p>
          )}
          {!refMessage && !refChecking && (
            <p className="mt-1.5 text-[11px] text-slate-500">
              Optional — leave blank if you don&apos;t have a referral code.
            </p>
          )}
        </div>

        {/* Terms & Conditions Acceptance */}
        <div className="pt-2">
          <label className="flex items-start gap-3 cursor-pointer text-xs text-slate-300">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="w-4 h-4 rounded bg-navy-900 border-navy-700 text-emerald-500 focus:ring-emerald-500 mt-0.5"
            />
            <span>{t('termsAcceptanceText')}</span>
          </label>
        </div>

        {/* Submit Button */}
        <div className="pt-3">
          <button
            type="submit"
            disabled={loading || (referralCode.trim().length > 0 && refStatus === 'invalid')}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('creatingAccount')}</span>
              </>
            ) : (
              <>
                <span>{t('completeRegistration')}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
          {referralCode.trim().length > 0 && refStatus === 'invalid' && (
            <p className="mt-2 text-[11px] text-rose-400 text-center">
              Fix or clear the invalid referral code to continue.
            </p>
          )}
        </div>
      </form>

      <div className="mt-6 pt-6 border-t border-navy-800 text-center text-xs text-slate-400">
        {t('alreadyHaveAccount')}{' '}
        <Link href="/login" className="font-bold text-emerald-400 hover:text-emerald-300">
          {t('alreadyHaveAccountSignIn')}
        </Link>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-navy-950 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="mb-8">
        <Logo size="lg" showTagline href="/" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading form...</div>}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
