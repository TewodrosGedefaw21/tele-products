'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { Globe } from 'lucide-react';

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center rounded-xl bg-navy-900 border border-navy-700/80 p-0.5 text-xs font-semibold shadow-sm select-none">
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded-lg transition-all ${
          lang === 'en'
            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold shadow-sm'
            : 'text-slate-400 hover:text-white'
        }`}
        title="English"
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('am')}
        className={`px-2.5 py-1 rounded-lg transition-all ${
          lang === 'am'
            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold shadow-sm'
            : 'text-slate-400 hover:text-white'
        }`}
        title="አማርኛ (Amharic)"
      >
        አማ
      </button>
    </div>
  );
}
