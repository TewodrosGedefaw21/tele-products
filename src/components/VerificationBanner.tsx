'use client';

import React from 'react';
import { ShieldAlert, Send, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

interface VerificationBannerProps {
  status: 'PARTIALLY_APPROVED' | 'FULLY_APPROVED' | 'SUSPENDED';
  telegramUrl: string;
  telegramUsername?: string;
}

export default function VerificationBanner({ status, telegramUrl, telegramUsername }: VerificationBannerProps) {
  const { t } = useLanguage();

  if (status === 'FULLY_APPROVED') {
    return (
      <div className="flex items-center justify-between p-3.5 px-4 rounded-xl bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 text-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-emerald-200">{t('accountFullyApprovedTitle')}</span>{' '}
            {t('accountFullyApprovedDesc')}
          </div>
        </div>
        <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-medium text-xs border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {t('verifiedBadge')}
        </div>
      </div>
    );
  }

  if (status === 'PARTIALLY_APPROVED') {
    return (
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-navy-900 to-amber-950/20 border border-amber-500/30 text-amber-200 shadow-xl shadow-amber-950/20 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-amber-100 text-base">{t('accountPartiallyApprovedTitle')}</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold uppercase tracking-wider">
                  {t('accountPartiallyApprovedBadge')}
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                {t('accountPartiallyApprovedNotice')}
              </p>
            </div>
          </div>

          <div className="shrink-0 self-start sm:self-center">
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Send className="w-4 h-4 fill-slate-950" />
              <span>{t('contactAdminBtn')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
