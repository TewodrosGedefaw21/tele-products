'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import {
  LayoutDashboard,
  ShoppingBag,
  FolderKanban,
  Users,
  Wallet,
  ArrowDownCircle,
  Receipt,
  Shield,
  Send,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  user: any;
  telegramUrl?: string;
  balances?: {
    total_balance: number;
    available_balance: number;
    promotional_balance: number;
  };
}

export default function Sidebar({ user, telegramUrl = 'https://t.me/TELE_PRODUCTS_ADMIN', balances }: SidebarProps) {
  const pathname = usePathname();
  const { t, lang } = useLanguage();
  const isAdmin = user?.role === 'admin';

  const userLinks = [
    { href: '/dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { href: '/products', label: t('navProducts'), icon: ShoppingBag },
    { href: '/my-products', label: t('navPortfolio'), icon: FolderKanban },
    { href: '/referrals', label: t('navReferrals'), icon: Users },
    { href: '/wallet', label: t('navWallet'), icon: Wallet },
    { href: '/withdraw', label: t('navWithdraw'), icon: ArrowDownCircle },
    { href: '/transactions', label: t('navTransactions'), icon: Receipt },
  ];

  const adminLinks = [
    { href: '/admin?tab=overview', label: lang === 'am' ? 'አጠቃላይ እይታ' : 'Overview Metrics', icon: LayoutDashboard },
    { href: '/admin?tab=users', label: lang === 'am' ? 'የተጠቃሚ ማረጋገጫ' : 'User Compliance', icon: Users },
    { href: '/admin?tab=products', label: lang === 'am' ? 'የምርት ካታሎግ' : 'Product Catalog', icon: ShoppingBag },
    { href: '/admin?tab=withdrawals', label: lang === 'am' ? 'የገንዘብ ማውጣት ጥያቄዎች' : 'Withdrawal Approvals', icon: ArrowDownCircle },
    { href: '/admin?tab=referrals', label: lang === 'am' ? 'የሪፈራል ኦዲት' : 'Referral Audits', icon: Users },
    { href: '/admin?tab=settings', label: lang === 'am' ? 'የመድረክ ቅንብሮች' : 'Platform Settings', icon: Shield },
    { href: '/admin?tab=logs', label: lang === 'am' ? 'የኦዲት መዝገብ' : 'Audit Trail', icon: Receipt },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-navy-800 bg-navy-950/60 p-4 space-y-6 min-h-[calc(100vh-5rem)]">
      {/* Account Verification Status Card */}
      <div className="p-3.5 rounded-2xl bg-navy-900/80 border border-navy-800 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {isAdmin ? (lang === 'am' ? 'የአስተዳዳሪ ሚና' : 'Admin Role') : t('statusPartiallyApproved') === 'Partially Approved' ? 'Account Status' : 'የመለያ ሁኔታ'}
          </span>
          {isAdmin ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 text-[10px] font-bold border border-amber-500/20">
              <Shield className="w-3 h-3" /> Super Admin
            </span>
          ) : user?.status === 'FULLY_APPROVED' ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
              <CheckCircle2 className="w-3 h-3" /> {t('statusFullyApproved')}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 text-[10px] font-bold border border-amber-500/20">
              <Clock className="w-3 h-3" /> {t('statusPartiallyApproved')}
            </span>
          )}
        </div>
        <div className="text-sm font-bold text-white truncate">@{user?.username}</div>
        <div className="text-xs text-slate-400 truncate">{user?.full_name}</div>
      </div>

      {/* Navigation */}
      <nav className="space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Navigation</div>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-300 border border-emerald-500/30 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-navy-900/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Admin Section if Admin */}
      {user?.role === 'admin' && (
        <div className="space-y-1 pt-2 border-t border-navy-800">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-amber-400/80">Management</div>
          <Link
            href="/admin"
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
              pathname.startsWith('/admin')
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-amber-200 hover:bg-amber-500/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-amber-400" />
              <span>{t('navAdmin')}</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          </Link>
        </div>
      )}

      {/* Telegram Concierge Widget */}
      <div className="mt-auto pt-4 border-t border-navy-800">
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-850 border border-sky-500/20 shadow-md">
          <div className="flex items-center gap-2 mb-1.5 text-sky-400 text-xs font-bold">
            <Send className="w-3.5 h-3.5" />
            <span>{t('navTelegramSupport')}</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug mb-3">
            {t('statusPartiallyApproved') === 'Partially Approved'
              ? 'Contact support, verify your account, and submit questions directly on Telegram.'
              : 'ድጋፍ ያግኙ፣ መለያዎን ያረጋግጡ እና ጥያቄዎችዎን በቀጥታ በቴሌግራም ይጠይቁ።'}
          </p>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-xs font-medium transition"
          >
            <span>Open Telegram</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </aside>
  );
}
