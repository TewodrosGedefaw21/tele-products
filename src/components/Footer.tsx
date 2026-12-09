'use client';

import React, { useState } from 'react';
import Logo from './Logo';
import { useLanguage } from '@/lib/i18n';
import { ShieldCheck, AlertTriangle, FileText, Send, Lock, X } from 'lucide-react';

interface FooterProps {
  telegramUrl?: string;
}

export default function Footer({ telegramUrl = 'https://t.me/TELE_PRODUCTS_ADMIN' }: FooterProps) {
  const { t, lang } = useLanguage();
  const [modalContent, setModalContent] = useState<string | null>(null);

  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-navy-800">
          {/* Brand */}
          <div className="space-y-4 md:col-span-1">
            <Logo size="md" showTagline />
            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'am'
                ? 'ዘመናዊ የፋይናንስ ቴክኖሎጂ እና የምርት ተሳትፎ መድረክ። ኖዶችን ያገናኙ፣ የተመሰሉ የኔትወርክ ተሳትፎዎችን ያሳድጉ፣ እና ዲጂታል የቴሌኮም ንብረቶችን ያስሱ።'
                : 'Modern fintech and product engagement infrastructure. Connect nodes, grow simulated network participation, and explore digital telecom assets.'}
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>© {new Date().getFullYear()} Tele Products. All rights reserved.</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              {lang === 'am' ? 'መድረክ' : 'Platform'}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/products" className="hover:text-emerald-400 transition">
                  {t('navProducts')}
                </a>
              </li>
              <li>
                <a href="/referrals" className="hover:text-emerald-400 transition">
                  {t('referralProgramTitle')}
                </a>
              </li>
              <li>
                <a href="/wallet" className="hover:text-emerald-400 transition">
                  {t('navWallet')}
                </a>
              </li>
              <li>
                <a href="/withdraw" className="hover:text-emerald-400 transition">
                  {t('navWithdraw')}
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              {lang === 'am' ? 'ህጋዊ እና ደንቦች' : 'Compliance & Legal'}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => setModalContent('terms')}
                  className="hover:text-emerald-400 transition text-left"
                >
                  {lang === 'am' ? 'የአገልግሎት ውሎች' : 'Terms of Service'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => setModalContent('privacy')}
                  className="hover:text-emerald-400 transition text-left"
                >
                  {lang === 'am' ? 'የግላዊነት ፖሊሲ' : 'Privacy Policy'}
                </button>
              </li>
              <li>
                <button
                  onClick={() => setModalContent('risk')}
                  className="text-amber-400/90 hover:text-amber-300 font-semibold transition text-left flex items-center gap-1.5"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{lang === 'am' ? 'የስጋት መግለጫ' : 'Risk Disclosure'}</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setModalContent('promotional')}
                  className="hover:text-emerald-400 transition text-left"
                >
                  {lang === 'am' ? 'የማስተዋወቂያ ቦነስ ደንብ' : 'Promotional Credit Terms'}
                </button>
              </li>
            </ul>
          </div>

          {/* Telegram Support & Community */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              {lang === 'am' ? 'የደንበኞች ድጋፍ' : 'Customer Support'}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'am'
                ? 'ኦፊሴላዊ የደንበኞች ማረጋገጫ፣ የአስተዳዳሪ ፈቃዶች እና የገንዘብ ማስገባት እገዛ የሚከናወነው በቴሌግራም አስተዳዳሪያችን በኩል ነው።'
                : 'Official customer verification, administrative approvals, and deposit assistance are handled exclusively through our verified Telegram concierge.'}
            </p>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 border border-slate-700/50 text-white text-xs font-semibold transition"
            >
              <Send className="w-3.5 h-3.5 text-sky-400" />
              <span>{t('navTelegramSupport')}</span>
            </a>
          </div>
        </div>

        {/* Risk Disclaimer Bar */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 gap-4">
          <p className="max-w-3xl leading-relaxed">
            <strong className="text-slate-400">
              {lang === 'am' ? 'አስፈላጊ የስጋት ማስታወሻ፡' : 'Important Risk Disclosure:'}
            </strong>{' '}
            {lang === 'am'
              ? 'በቴሌ ፕሮዳክትስ ላይ የሚታዩት ሁሉም የምርት የቀን ተመላሾች እና መጠኖች የማሳያ ማስመሰያዎች እንጂ የተረጋገጡ የባንክ ተቀማጭ ወለዶች አይደሉም። የ100 ብር የምዝገባ ቦነስ እና የ50 ብር የሪፈራል ቦነሶች የማስተዋወቂያ ክሬዲቶች ናቸው።'
              : 'All product projected earnings, rates, and yields displayed on Tele Products are simulated demonstration estimates and must not be construed as guaranteed returns or real-money banking deposits. Promotional signup credits (100 ETB) and referral rewards (50 ETB) are non-withdrawable promotional balances and do not represent cash until compliance conditions are satisfied.'}
          </p>
          <div className="flex items-center gap-4 shrink-0 text-slate-400">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lang === 'am' ? 'የተረጋገጠ ስርዓት' : 'Verified System'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>{lang === 'am' ? 'የተጠበቀ ክፍለ-ጊዜ' : 'Encrypted Sessions'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Content Modal */}
      {modalContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-navy-900 border border-navy-700 p-6 sm:p-8 shadow-2xl text-slate-200">
            <button
              onClick={() => setModalContent(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-navy-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {modalContent === 'risk' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-amber-400">
                  <AlertTriangle className="w-6 h-6" />
                  <h3 className="text-xl font-bold">{lang === 'am' ? 'ግልጽ የስጋት መግለጫ' : 'Transparent Risk Disclosure'}</h3>
                </div>
                <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                  <p>
                    <strong>1. {lang === 'am' ? 'የማስመሰል ባህሪ፡' : 'Simulated Nature of Demonstrations:'}</strong>{' '}
                    {lang === 'am'
                      ? 'ቴሌ ፕሮዳክትስ የቴሌኮም ኤጅ ኖድ የማስመሰል ተሳትፎን ያቀርባል። የቀን ተመላሾች የማሳያ ውጤቶች እንጂ ከስጋት ነጻ የሆነ የፋይናንስ ትርፍ አይደሉም።'
                      : 'Tele Products provides simulated edge node product participation. Any daily rates represent projected simulation outputs within the demonstrative engine, not guaranteed commercial yield or risk-free financial interest.'}
                  </p>
                  <p>
                    <strong>2. {lang === 'am' ? 'የማስተዋወቂያ ቦነስ ከእውነተኛ ገንዘብ ጋር ያለው ልዩነት፡' : 'Promotional Credits vs. Real Money:'}</strong>{' '}
                    {lang === 'am'
                      ? 'የ100 ብር የምዝገባ ቦነስ እና የ50 ብር የሪፈራል ቦነስ በማስተዋወቂያ ዋሌት ውስጥ የሚቀመጡ ክሬዲቶች ናቸው። ብቁ የሆኑ የምርት ደንቦችን ሳያሟሉ በቀጥታ ሊወጡ አይችሉም።'
                      : 'All promotional signup bonuses (100 ETB) and referral bonuses (50 ETB) are promotional utility credits housed in a dedicated promotional wallet. They cannot be withdrawn directly as cash without fulfilling transparent qualifying product participation terms.'}
                  </p>
                  <p>
                    <strong>3. {lang === 'am' ? 'የገንዘብ ማውጣት ደንብ፡' : 'Withdrawal Rules:'}</strong>{' '}
                    {lang === 'am'
                      ? 'ዝቅተኛው የገንዘብ ማውጫ መጠን 2,000 ብር ነው። የተጠቃሚው ገንዘብ ማውጣት በሌሎች ሰዎች ምልመላ ላይ የተመሰረተ አይደለም።'
                      : 'Minimum withdrawal amount is strictly set to 2,000 ETB. User access to their own deposited or verified legitimate capital is NEVER conditional upon the recruitment of other participants.'}
                  </p>
                </div>
              </div>
            )}

            {modalContent === 'terms' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-white">
                  <FileText className="w-6 h-6 text-emerald-400" />
                  <h3 className="text-xl font-bold">{lang === 'am' ? 'የአገልግሎት ውሎች' : 'Terms of Service'}</h3>
                </div>
                <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                  <p>
                    {lang === 'am'
                      ? 'በቴሌ ፕሮዳክትስ ሲመዘገቡ እና ሲጠቀሙ፣ የመድረኩን ደንቦች እና ፍትሃዊ የአጠቃቀም መመሪያዎችን ለማክበር ይስማማሉ።'
                      : 'By registering for and utilizing the Tele Products platform, you agree to comply with platform standards, verified account approval prerequisites, and fair-use guidelines.'}
                  </p>
                  <p>
                    {lang === 'am'
                      ? 'ተደጋጋሚ መለያዎችን መክፈት ወይም ቦቶችን መጠቀም ወዲያውኑ መለያዎ እንዲታገድ ያደርጋል።'
                      : 'Duplicate accounts, automated referral abuse, identity spoofing, or fraudulent registration patterns will lead to immediate account suspension and forfeiture of any accrued promotional credits.'}
                  </p>
                </div>
              </div>
            )}

            {modalContent === 'privacy' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-white">
                  <Lock className="w-6 h-6 text-sky-400" />
                  <h3 className="text-xl font-bold">{lang === 'am' ? 'የግላዊነት ፖሊሲ' : 'Privacy Policy'}</h3>
                </div>
                <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                  <p>
                    {lang === 'am'
                      ? 'ቴሌ ፕሮዳክትስ የደንበኞችን ግላዊነት በከፍተኛ ደረጃ ይጠብቃል። የይለፍ ቃሎች በ bcrypt የተመሰጠሩ ናቸው።'
                      : 'Tele Products treats customer privacy with bank-grade standards. Passwords are cryptographically hashed using salted bcrypt hashes. Session credentials are encrypted into HTTP-only cookies.'}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-navy-800 text-right">
              <button
                onClick={() => setModalContent(null)}
                className="px-5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-semibold text-xs"
              >
                {t('cancel') === 'Cancel' ? 'Close' : 'ዝጋ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
