'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Logo from '@/components/Logo';
import { useLanguage } from '@/lib/i18n';
import {
  ShieldCheck,
  TrendingUp,
  Users,
  Send,
  ArrowRight,
  Sparkles,
  Zap,
  Lock,
  ChevronRight,
  CheckCircle2,
  HelpCircle,
  Activity,
  Layers,
  Award,
  Wallet,
} from 'lucide-react';

export default function HomePage() {
  const { t, lang } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [telegramUrl, setTelegramUrl] = useState('https://t.me/TELE_PRODUCTS_ADMIN');
  const [signupBonus, setSignupBonus] = useState('100.00');
  const [referralBonus, setReferralBonus] = useState('50.00');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setUser(data.user);
          if (data.config?.telegram_admin_url) {
            setTelegramUrl(data.config.telegram_admin_url);
          }
        }
      })
      .catch(() => {});
  }, []);

  const productsPreview = [
    {
      name: lang === 'am' ? 'ቴሌ ስታርተር ኖድ' : 'Tele Starter Node',
      price: '500 ETB',
      duration: lang === 'am' ? '15 ቀናት' : '15 Days',
      projected: lang === 'am' ? '1.40% / ቀን' : '1.40% / day',
      totalProjected: lang === 'am' ? '105 ብር የተገመተ' : '105 ETB projected',
      badge: lang === 'am' ? 'ጀማሪ' : 'Beginner',
      category: lang === 'am' ? 'ኤጅ ኔትወርክ' : 'Edge Network',
      desc: lang === 'am' ? 'የመግቢያ ደረጃ የቴሌኮም ኤጅ ኖድ ሞጁል። ያልተማከለ የቴሌኮም ማስመሰልን ለመለማመድ ተመራጭ።' : 'Entry-level distributed edge node telemetry module. Ideal for exploring decentralized telecom simulation.',
    },
    {
      name: lang === 'am' ? 'ቴሌ ፋይበር ሪሌይ' : 'Tele Fiber Relay',
      price: '1,500 ETB',
      duration: lang === 'am' ? '30 ቀናት' : '30 Days',
      projected: lang === 'am' ? '1.65% / ቀን' : '1.65% / day',
      totalProjected: lang === 'am' ? '742.50 ብር የተገመተ' : '742.50 ETB projected',
      badge: lang === 'am' ? 'ተወዳጅ' : 'Popular',
      category: lang === 'am' ? 'ብሮድባንድ ግሪድ' : 'Broadband Grid',
      desc: lang === 'am' ? 'የመካከለኛ አቅም የኦፕቲካል ፋይበር ማከፋፈያ ድልድል። የክልል ብሮድባንድ ትራፊክን ያስመስላል።' : 'Mid-capacity optical fiber routing allocation. Simulates regional suburban broadband traffic telemetry.',
    },
    {
      name: lang === 'am' ? 'ቴሌ 4G/LTE ታወር ሀብ' : 'Tele 4G/LTE Tower Hub',
      price: '5,000 ETB',
      duration: lang === 'am' ? '45 ቀናት' : '45 Days',
      projected: lang === 'am' ? '1.85% / ቀን' : '1.85% / day',
      totalProjected: lang === 'am' ? '4,162.50 ብር የተገመተ' : '4,162.50 ETB projected',
      badge: lang === 'am' ? 'ተመራጭ' : 'Featured',
      category: lang === 'am' ? 'ሴሉላር ግሪድ' : 'Cellular Grid',
      desc: lang === 'am' ? 'የከተማ ሴሉላር ማስተላለፊያ ጣቢያ አቅም ማስመሰያ ከላቁ የቀን ተመላሽ መለኪያዎች ጋር።' : 'Metropolitan cellular relay station capacity simulation with advanced daily compounding metrics.',
    },
  ];

  const faqs = [
    {
      q: lang === 'am' ? 'ቴሌ ፕሮዳክትስ ምንድን ነው?' : 'What is Tele Products?',
      a: lang === 'am'
        ? 'ቴሌ ፕሮዳክትስ ተጠቃሚዎች የቴሌኮሙኒኬሽን ኖድ ማስመሰያዎችን እንዲያስሱ፣ የቀን ፖርትፎሊዮ ሂደቶችን እንዲከታተሉ እና በተረጋገጠ የሪፈራል ፕሮግራም እንዲሳተፉ የሚያስችል የፋይናንስ ቴክኖሎጂ መድረክ ነው።'
        : 'Tele Products is a Telegram-connected product and telemetry platform that allows users to explore distributed telecommunication node simulations, track daily portfolio updates, and participate in a verified referral rewards program.',
    },
    {
      q: lang === 'am' ? 'የ100 ብር የምዝገባ ቦነስ እንዴት ይሰራል?' : 'How does the 100 ETB signup bonus work?',
      a: lang === 'am'
        ? 'አዲስ መለያ ሲፈጥሩ ወዲያውኑ 100 ብር በማስተዋወቂያ ዋሌትዎ ውስጥ ይቀመጣል። ይህ ቦነስ የመድረኩን አገልግሎት ለመለማመድ የሚሰጥ የማስተዋወቂያ ክሬዲት ሲሆን ከእውነተኛው የሚወጣ ገንዘብ ተለይቶ ይቀመጣል።'
        : 'When you create a new account, you receive a 100 ETB promotional credit in your bonus wallet. Promotional credits are provided for platform onboarding and utility simulation, and are strictly separated from withdrawable cash balances.',
    },
    {
      q: lang === 'am' ? 'መለያዬ በመጀመሪያ በከፊል የጸደቀ የሚሆነው ለምንድን ነው?' : 'Why is my account initially Partially Approved?',
      a: lang === 'am'
        ? 'የመድረኩን ደህንነት ለመጠበቅ፣ የተጭበረበሩ እና ተደጋጋሚ መለያዎችን ለመከላከል እያንዳንዱ አዲስ ተጠቃሚ በከፊል በጸደቀ ደረጃ ይጀምራል። የአስተዳዳሪ ቡድናችንን በቴሌግራም በማነጋገር በቀላሉ ማረጋገጫ ማጠናቀቅ ይችላሉ።'
        : 'To maintain platform security, prevent duplicate accounts, and protect our ecosystem, every new registrant begins as Partially Approved. You can easily complete verification by contacting our administration desk on Telegram.',
    },
    {
      q: lang === 'am' ? 'የምርት ትርፎች የተረጋገጡ ናቸው?' : 'Are the product earnings guaranteed?',
      a: lang === 'am'
        ? 'አይደሉም። ሁሉም የቀን ተመላሾች እና መቶኛዎች ለማሳያ የተዘጋጁ የተመሰሉ መለኪያዎች እንጂ የተረጋገጡ የባንክ ወለዶች አይደሉም። ቴሌ ፕሮዳክትስ አሳሳች የሆኑ የትርፍ ዋስትናዎችን አይሰጥም።'
        : 'No. All product daily percentages and yields are projected simulation parameters designed for demonstration telemetry. Tele Products does not make deceptive claims regarding guaranteed financial returns.',
    },
    {
      q: lang === 'am' ? 'የገንዘብ ማውጣት ደንቦች እና ገደቦች ምንድን ናቸው?' : 'What are the withdrawal rules and limits?',
      a: lang === 'am'
        ? 'ገንዘብ ለማውጣት መለያዎ ሙሉ በሙሉ የጸደቀ መሆን አለበት እና ዝቅተኛው የማውጫ መጠን 2,000 ብር ነው። የተፈቀዱ ጥያቄዎች እንደ ቴሌብር እና ሲቢኢ ብር ባሉ የታወቁ የክፍያ መንገዶች ይፈጸማሉ።'
        : 'Withdrawals require a Fully Approved account and have a transparent minimum threshold of 2,000 ETB. Validated requests are processed through established financial channels such as Telebirr and CBE Birr with standard administrative fees.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <Navbar user={user} telegramUrl={telegramUrl} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-emerald-500/10 via-sky-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-10 right-10 w-72 h-72 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Tagline Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-navy-900 border border-emerald-500/30 text-emerald-400 text-xs sm:text-sm font-semibold mb-6 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t('tagline')}</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-300">{t('telegramConnected')}</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight sm:leading-none">
              {t('heroTitle1')} <br className="hidden sm:block" />
              <span className="text-gradient-emerald">{t('heroTitle2')}</span>
            </h1>

            {/* Sub-headline */}
            <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {t('heroSubtitle')}
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              {user ? (
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-base shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02]"
                >
                  <span>{t('goToDashboardBtn')}</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-base shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02]"
                  >
                    <span>{t('claimBonusBtn')}</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link
                    href="/login"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-navy-900 hover:bg-navy-800 border border-slate-700/80 text-white font-semibold text-base transition"
                  >
                    <span>{t('navSignIn')}</span>
                  </Link>
                </>
              )}

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-sky-950/40 hover:bg-sky-900/40 border border-sky-500/30 text-sky-300 font-semibold text-base transition"
              >
                <Send className="w-4 h-4 text-sky-400" />
                <span>{t('navTelegramSupport')}</span>
              </a>
            </div>

            {/* Badges */}
            <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-navy-800/80 text-left">
              <div className="p-3.5 rounded-xl bg-navy-900/60 border border-navy-800">
                <div className="text-emerald-400 font-extrabold text-xl sm:text-2xl">{signupBonus} ETB</div>
                <div className="text-xs text-slate-400 mt-0.5">{t('welcomePromoBonus')}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-navy-900/60 border border-navy-800">
                <div className="text-sky-400 font-extrabold text-xl sm:text-2xl">{referralBonus} ETB</div>
                <div className="text-xs text-slate-400 mt-0.5">{t('perVerifiedReferral')}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-navy-900/60 border border-navy-800">
                <div className="text-white font-extrabold text-xl sm:text-2xl">{t('tierVerification')}</div>
                <div className="text-xs text-slate-400 mt-0.5">{t('strictFraudProtection')}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-navy-900/60 border border-navy-800">
                <div className="text-teal-400 font-extrabold text-xl sm:text-2xl">2,000 ETB</div>
                <div className="text-xs text-slate-400 mt-0.5">{t('minRealWithdrawal')}</div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW THE PLATFORM WORKS */}
        <section className="py-16 sm:py-24 bg-navy-900/60 border-y border-navy-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {lang === 'am' ? 'ደረጃ በደረጃ ሂደት' : 'Step-by-Step Architecture'}
              </h2>
              <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">{t('howItWorksTitle')}</p>
              <p className="mt-4 text-sm sm:text-base text-slate-400">{t('howItWorksSubtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="glass-card rounded-2xl p-6 border border-navy-800 relative">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold flex items-center justify-center text-sm mb-4">
                  01
                </div>
                <h3 className="text-base font-bold text-white mb-2">{t('step1Title')}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{t('step1Desc')}</p>
              </div>

              <div className="glass-card rounded-2xl p-6 border border-navy-800 relative">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 font-extrabold flex items-center justify-center text-sm mb-4">
                  02
                </div>
                <h3 className="text-base font-bold text-white mb-2">{t('step2Title')}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{t('step2Desc')}</p>
              </div>

              <div className="glass-card rounded-2xl p-6 border border-navy-800 relative">
                <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 font-extrabold flex items-center justify-center text-sm mb-4">
                  03
                </div>
                <h3 className="text-base font-bold text-white mb-2">{t('step3Title')}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{t('step3Desc')}</p>
              </div>

              <div className="glass-card rounded-2xl p-6 border border-navy-800 relative">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold flex items-center justify-center text-sm mb-4">
                  04
                </div>
                <h3 className="text-base font-bold text-white mb-2">{t('step4Title')}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{t('step4Desc')}</p>
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCT MARKETPLACE OVERVIEW */}
        <section className="py-16 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {lang === 'am' ? 'የኖዶች ዝርዝር' : 'Node Catalog'}
                </h2>
                <p className="mt-1 text-3xl font-extrabold text-white">{t('productMarketplaceTitle')}</p>
                <p className="mt-2 text-xs sm:text-sm text-slate-400 max-w-xl">
                  {t('demonstrationDisclosure')}
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                <span>{lang === 'am' ? 'ሁሉንም ምርቶች ይመልከቱ' : 'View Full Catalog'}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {productsPreview.map((prod) => (
                <div
                  key={prod.name}
                  className="glass-card rounded-2xl p-6 border border-navy-800 hover:border-emerald-500/30 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {prod.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                        {prod.badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-1">{prod.name}</h3>
                    <p className="text-xs text-slate-400 mb-4">{prod.desc}</p>

                    <div className="p-3.5 rounded-xl bg-navy-950/70 border border-navy-800 space-y-2 mb-6">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">{t('allocationPrice')}</span>
                        <span className="font-bold text-white">{prod.price}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">{t('durationCycle')}</span>
                        <span className="font-semibold text-slate-200">{prod.duration}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">{t('projectedDailyRate')}</span>
                        <span className="font-bold text-emerald-400">{prod.projected}</span>
                      </div>
                      <div className="flex justify-between text-xs pt-1 border-t border-navy-800/80">
                        <span className="text-slate-400">{t('projectedTotalReturn')}</span>
                        <span className="font-extrabold text-teal-300">{prod.totalProjected}</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/products"
                    className="w-full py-2.5 rounded-xl bg-navy-800 hover:bg-emerald-600 hover:text-slate-950 text-slate-200 font-bold text-xs text-center transition"
                  >
                    {t('reviewAndPurchase')}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* REFERRAL SYSTEM SECTION */}
        <section className="py-16 sm:py-24 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-950 border-t border-navy-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20 mb-4">
                  <Users className="w-3.5 h-3.5" />
                  <span>{t('referralProgramTitle')}</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                  {lang === 'am' ? 'ሊንክዎን ያጋሩ።' : 'Share Your Link.'} <br />
                  <span className="text-gradient-emerald">
                    {lang === 'am' ? `${referralBonus} ብር የማስተዋወቂያ ቦነስ ያግኙ።` : `Earn ${referralBonus} ETB Promotional Bonus.`}
                  </span>
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {lang === 'am'
                    ? 'እያንዳንዱ ተጠቃሚ የራሱ የሆነ ልዩ የሪፈራል ሊንክ አለው፡'
                    : 'Every user is provisioned with a unique referral link format:'} <br />
                  <code className="text-xs bg-navy-950 px-2 py-1 rounded text-emerald-400 border border-navy-800 font-mono mt-1 inline-block">
                    https://teleproducts.et/register?ref=UNIQUECODE
                  </code>
                </p>

                <div className="mt-6 space-y-3 text-xs sm:text-sm text-slate-300">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>{lang === 'am' ? 'ለጋባዡ 50 ብር፡' : '50 ETB for the referrer:'}</strong>{' '}
                      {lang === 'am' ? 'አዲስ ተጠቃሚ ምዝገባን ሲያጠናቅቅ ወዲያውኑ ገቢ ይደረጋል።' : 'Credited automatically once an eligible user completes registration.'}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>{lang === 'am' ? 'ለጓደኛዎ 100 ብር፡' : '100 ETB for the friend:'}</strong>{' '}
                      {lang === 'am' ? 'አዲስ የተመዘገበው ጓደኛዎ የመግቢያ ቦነሱን ወዲያውኑ ይቀበላል።' : 'Newly registered friend receives their welcome promotional credit immediately.'}
                    </span>
                  </div>
                </div>

                <div className="mt-8">
                  <Link
                    href="/referrals"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-md transition"
                  >
                    <span>{t('referralProgramTitle')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Referral Status Pipeline Card */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 border border-navy-800">
                <h3 className="text-base font-bold text-white mb-2">
                  {lang === 'am' ? 'የሪፈራል ደረጃዎች' : 'Referral Lifecycle Categories'}
                </h3>
                <p className="text-xs text-slate-400 mb-6">
                  {lang === 'am'
                    ? 'እያንዳንዱ የተጋበዘ መለያ ፍትሃዊ አጠቃቀምን ለማረጋገጥ ጥብቅ ደረጃዎችን ያልፋል።'
                    : 'Every referred account progresses through strict compliance stages to ensure fair play.'}
                </p>

                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-navy-950/70 border border-slate-700/60 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-200">1. {lang === 'am' ? 'የተመዘገበ' : 'Registered'}</div>
                      <div className="text-[11px] text-slate-400">
                        {lang === 'am' ? 'በሊንኩ በኩል የተፈጠረ መለያ' : 'Account created through valid referral link'}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-slate-700/40 text-slate-300 text-[10px] font-semibold">
                      Initial
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-navy-950/70 border border-amber-500/30 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-amber-200">2. {t('pendingReview')}</div>
                      <div className="text-[11px] text-slate-400">
                        {lang === 'am' ? 'የፀረ-ማጭበርበር እና የመሣሪያ ማረጋገጫ' : 'Automated anti-fraud and device uniqueness check'}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-semibold">
                      In Review
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-navy-950/70 border border-emerald-500/30 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-emerald-200">3. {t('statusFullyApproved')}</div>
                      <div className="text-[11px] text-slate-400">
                        {lang === 'am' ? 'መለያው በአስተዳዳሪው ቡድን የተረጋገጠ' : 'User account verified by administrative team'}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
                      Approved
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="py-16 sm:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {lang === 'am' ? 'ጥያቄዎች እና መልሶች' : 'Answers & Clarity'}
              </h2>
              <p className="mt-2 text-3xl font-extrabold text-white">
                {lang === 'am' ? 'በተደጋጋሚ የሚጠየቁ ጥያቄዎች' : 'Frequently Asked Questions'}
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="glass-card rounded-2xl p-5 border border-navy-800">
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-2">
                    <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{faq.q}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-6">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer telegramUrl={telegramUrl} />
    </div>
  );
}
