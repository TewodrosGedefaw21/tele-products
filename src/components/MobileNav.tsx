'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { LayoutDashboard, ShoppingBag, FolderKanban, Users, Wallet } from 'lucide-react';

export default function MobileNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const links = [
    { href: '/dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { href: '/products', label: t('navProducts'), icon: ShoppingBag },
    { href: '/my-products', label: t('navPortfolio'), icon: FolderKanban },
    { href: '/referrals', label: t('navReferrals'), icon: Users },
    { href: '/wallet', label: t('navWallet'), icon: Wallet },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-navy-950/90 backdrop-blur-xl border-t border-navy-800 md:hidden py-1.5 px-2">
      <div className="flex items-center justify-around">
        {links.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition ${
                isActive ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div
                className={`p-1 rounded-lg transition ${
                  isActive ? 'bg-emerald-500/10 ring-1 ring-emerald-500/30' : ''
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
