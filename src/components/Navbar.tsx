'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from './Logo';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from '@/lib/i18n';
import {
  Bell,
  Send,
  LogOut,
  Shield,
  Menu,
  X,
  ExternalLink,
  ChevronDown,
  User,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  Settings,
} from 'lucide-react';

interface NavbarProps {
  user?: any;
  telegramUrl?: string;
  activeAdminTab?: string;
  onSelectAdminTab?: (tab: string) => void;
}

export default function Navbar({
  user: initialUser,
  telegramUrl = 'https://t.me/TELE_PRODUCTS_ADMIN',
  activeAdminTab,
  onSelectAdminTab,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, lang } = useLanguage();
  const [currentUser, setCurrentUser] = useState<any>(initialUser || null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // If user wasn't passed, fetch from /api/auth/me
  useEffect(() => {
    if (initialUser) {
      setCurrentUser(initialUser);
    } else {
      fetch('/api/auth/me')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.authenticated && data?.user) {
            setCurrentUser(data.user);
          }
        })
        .catch(() => {});
    }
  }, [initialUser]);

  // Fetch notifications if logged in
  useEffect(() => {
    if (currentUser) {
      fetch('/api/notifications')
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setNotifications(data.notifications || []);
            setUnreadCount(data.unread_count || 0);
          }
        })
        .catch(() => {});
    }
  }, [currentUser]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setCurrentUser(null);
    router.push('/login');
    router.refresh();
  };

  const markAllRead = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mark_all_read: true }),
    });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const isAdmin = currentUser?.role === 'admin';

  const userNavLinks = [
    { href: '/dashboard', label: t('navDashboard') },
    { href: '/products', label: t('navProducts') },
    { href: '/my-products', label: t('navPortfolio') },
    { href: '/referrals', label: t('navReferrals') },
    { href: '/wallet', label: t('navWallet') },
    { href: '/withdraw', label: t('navWithdraw') },
  ];

  const adminNavLinks = [
    { href: '/admin?tab=overview', label: lang === 'am' ? 'አጠቃላይ እይታ' : 'Overview', tab: 'overview' },
    { href: '/admin?tab=users', label: lang === 'am' ? 'ተጠቃሚዎች' : 'Users', tab: 'users' },
    { href: '/admin?tab=products', label: lang === 'am' ? 'ምርቶች' : 'Products', tab: 'products' },
    { href: '/admin?tab=withdrawals', label: lang === 'am' ? 'ማውጣቶች' : 'Withdrawals', tab: 'withdrawals' },
    { href: '/admin?tab=referrals', label: lang === 'am' ? 'ሪፈራሎች' : 'Referrals', tab: 'referrals' },
    { href: '/admin?tab=settings', label: lang === 'am' ? 'ቅንብሮች' : 'Settings', tab: 'settings' },
    { href: '/admin?tab=logs', label: lang === 'am' ? 'ኦዲት ሎግ' : 'Audit Logs', tab: 'logs' },
  ];

  const navLinks = isAdmin ? adminNavLinks : userNavLinks;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-navy-800/80 bg-navy-950/85 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2">
          {/* Logo */}
          <div className="flex items-center gap-4 lg:gap-8 shrink-0">
            <Logo size="md" showTagline href={isAdmin ? '/admin' : '/'} />

            {/* Desktop Navigation Links */}
            {currentUser && (
              <nav className="hidden xl:flex items-center gap-1">
                {navLinks.map((link: any) => {
                  const isActive = isAdmin
                    ? pathname === '/admin' && (activeAdminTab || 'overview') === link.tab
                    : pathname === link.href;

                  if (isAdmin && onSelectAdminTab && pathname === '/admin') {
                    return (
                      <button
                        key={link.tab}
                        onClick={() => onSelectAdminTab(link.tab)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold'
                            : 'text-slate-300 hover:text-white hover:bg-navy-900/60'
                        }`}
                      >
                        {link.label}
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        isActive
                          ? isAdmin
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold'
                            : 'bg-navy-800 text-emerald-400 font-bold'
                          : 'text-slate-300 hover:text-white hover:bg-navy-900/60'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Language Switcher */}
            <LanguageToggle />

            {/* Telegram Support Button (for normal users & guests only; admin IS the support) */}
            {!isAdmin && (
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900/90 hover:bg-navy-800 border border-slate-700/50 text-slate-200 text-xs font-medium transition shadow-sm"
                title={t('navTelegramSupport')}
              >
                <Send className="w-3.5 h-3.5 text-sky-400" />
                <span>{t('navTelegramSupport')}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}

            {currentUser ? (
              <>
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setUserDropdownOpen(false);
                    }}
                    className="relative p-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-slate-300 hover:text-white border border-navy-800 transition"
                    aria-label="Notifications"
                  >
                    <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-slate-950 ring-2 ring-navy-950">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-navy-900 border border-navy-700/80 shadow-2xl z-50 p-3 animate-slide-up">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-navy-800">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-emerald-400" />
                          <span className="font-semibold text-white text-sm">{t('notifications')}</span>
                          {unreadCount > 0 && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllRead}
                            className="text-xs text-slate-400 hover:text-emerald-400 transition"
                          >
                            {t('markAllRead')}
                          </button>
                        )}
                      </div>

                      <div className="max-h-72 overflow-y-auto space-y-2">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-xs text-slate-400">
                            {t('noNotifications')}
                          </div>
                        ) : (
                          notifications.slice(0, 8).map((notif) => (
                            <div
                              key={notif.id}
                              className={`p-2.5 rounded-xl text-xs transition ${
                                notif.is_read
                                  ? 'bg-navy-950/40 text-slate-300'
                                  : 'bg-emerald-950/20 border border-emerald-500/20 text-slate-100 font-medium'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-semibold text-white">{notif.title}</span>
                                <span className="text-[10px] text-slate-400">
                                  {new Date(notif.created_at).toLocaleDateString([], {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                              <p className="text-slate-300 text-[11px] leading-relaxed">{notif.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setUserDropdownOpen(!userDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 border border-navy-800 text-left transition"
                  >
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-slate-950 font-bold text-xs uppercase shadow-sm ${
                      isAdmin
                        ? 'bg-gradient-to-tr from-amber-500 to-yellow-400'
                        : 'bg-gradient-to-tr from-emerald-600 to-teal-400'
                    }`}>
                      {isAdmin ? <Shield className="w-4 h-4" /> : currentUser.username.slice(0, 2)}
                    </div>
                    <div className="hidden sm:block">
                      <div className="text-xs font-bold text-white flex items-center gap-1">
                        <span className="truncate max-w-[90px]">@{currentUser.username}</span>
                        {isAdmin ? (
                          <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        ) : currentUser.status === 'FULLY_APPROVED' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                      </div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-navy-900 border border-navy-700/80 shadow-2xl z-50 p-2 animate-slide-up">
                      <div className="p-2.5 border-b border-navy-800">
                        <div className="text-xs font-semibold text-white">{currentUser.full_name}</div>
                        <div className="text-[11px] text-slate-400 truncate">@{currentUser.username}</div>
                        <div className="mt-2 flex items-center gap-1.5">
                          {isAdmin ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                              <Shield className="w-3 h-3" /> Super Admin
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                currentUser.status === 'FULLY_APPROVED'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {currentUser.status === 'FULLY_APPROVED' ? t('statusFullyApproved') : t('statusPartiallyApproved')}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="py-1">
                        {isAdmin ? (
                          <>
                            <Link
                              href="/admin"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-amber-500/10 transition"
                            >
                              <Shield className="w-4 h-4 text-amber-400" />
                              <span>{t('navAdmin')}</span>
                            </Link>
                            <Link
                              href="/admin?tab=settings"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-navy-800 transition"
                            >
                              <Settings className="w-4 h-4 text-slate-400" />
                              <span>{lang === 'am' ? 'የመድረክ ቅንብሮች' : 'Platform Settings'}</span>
                            </Link>
                          </>
                        ) : (
                          <>
                            <Link
                              href="/dashboard"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-navy-800 transition"
                            >
                              <User className="w-4 h-4 text-slate-400" />
                              <span>{t('navDashboard')}</span>
                            </Link>
                            <Link
                              href="/wallet"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-navy-800 transition"
                            >
                              <Sparkles className="w-4 h-4 text-emerald-400" />
                              <span>{t('navWallet')}</span>
                            </Link>
                          </>
                        )}
                      </div>

                      <div className="pt-1 border-t border-navy-800">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>{t('navSignOut')}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile menu toggle */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-xl bg-navy-900 xl:hidden text-slate-300 hover:text-white border border-navy-800"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            ) : (
              /* Guest Actions */
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-200 hover:text-white hover:bg-navy-800 transition"
                >
                  {t('navSignIn')}
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 transition-all"
                >
                  {t('navGetStarted')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && currentUser && (
        <div className="xl:hidden border-t border-navy-800 bg-navy-950/95 backdrop-blur-2xl px-4 py-4 space-y-2">
          {navLinks.map((link: any) => {
            const isActive = isAdmin
              ? pathname === '/admin' && (activeAdminTab || 'overview') === link.tab
              : pathname === link.href;

            if (isAdmin && onSelectAdminTab && pathname === '/admin') {
              return (
                <button
                  key={link.tab}
                  onClick={() => {
                    onSelectAdminTab(link.tab);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left block px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold'
                      : 'text-slate-300 hover:bg-navy-900'
                  }`}
                >
                  {link.label}
                </button>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? isAdmin
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold'
                      : 'bg-navy-800 text-emerald-400 font-bold'
                    : 'text-slate-300 hover:bg-navy-900'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-navy-800">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('navSignOut')}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
