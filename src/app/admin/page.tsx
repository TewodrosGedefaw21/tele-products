'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Logo from '@/components/Logo';
import {
  Shield,
  Users,
  ShoppingBag,
  ArrowDownCircle,
  Settings,
  Activity,
  Play,
  CheckCircle2,
  AlertTriangle,
  Search,
  Plus,
  Edit,
  Trash2,
  Lock,
  Pause,
  RefreshCw,
  Send,
  Loader2,
  FileText,
  DollarSign,
  TrendingUp,
} from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'products' | 'withdrawals' | 'referrals' | 'settings' | 'logs'>('overview');
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<any>(null);

  // Users tab
  const [usersList, setUsersList] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('all');

  // Withdrawals tab
  const [withdrawalsList, setWithdrawalsList] = useState<any[]>([]);

  // Products tab
  const [productsList, setProductsList] = useState<any[]>([]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);

  // Referrals tab
  const [referralsList, setReferralsList] = useState<any[]>([]);

  // Settings tab
  const [settingsData, setSettingsData] = useState<any>({});
  const [savingSettings, setSavingSettings] = useState(false);

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Simulation execution
  const [simulating, setSimulating] = useState(false);
  const [simMessage, setSimMessage] = useState<string | null>(null);

  // Modals for User management
  const [selectedUserForModal, setSelectedUserForModal] = useState<any | null>(null);
  const [modalType, setModalType] = useState<'status' | 'suspend' | 'adjust' | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [adjustmentAmount, setAdjustmentAmount] = useState('');
  const [newStatusChoice, setNewStatusChoice] = useState('FULLY_APPROVED');
  const [actionLoading, setActionLoading] = useState(false);

  // Withdrawal action modal
  const [selectedWdForModal, setSelectedWdForModal] = useState<any | null>(null);
  const [wdActionStatus, setWdActionStatus] = useState<'Approved' | 'Completed' | 'Rejected'>('Approved');
  const [wdAdminNotes, setWdAdminNotes] = useState('');
  const [wdRejectionReason, setWdRejectionReason] = useState('');

  const loadAllAdminData = async () => {
    try {
      const [mRes, uRes, pRes, wRes, rRes, sRes, lRes] = await Promise.all([
        fetch('/api/admin/metrics').then((r) => r.json()),
        fetch('/api/admin/users').then((r) => r.json()),
        fetch('/api/admin/products').then((r) => r.json()),
        fetch('/api/admin/withdrawals').then((r) => r.json()),
        fetch('/api/admin/referrals').then((r) => r.json()),
        fetch('/api/admin/settings').then((r) => r.json()),
        fetch('/api/admin/actions').then((r) => r.json()),
      ]);

      if (mRes.success) setMetrics(mRes.metrics);
      if (uRes.success) setUsersList(uRes.users);
      if (pRes.success) setProductsList(pRes.products);
      if (wRes.success) setWithdrawalsList(wRes.withdrawals);
      if (rRes.success) setReferralsList(rRes.referrals);
      if (sRes.success) setSettingsData(sRes.settings);
      if (lRes.success) setAuditLogs(lRes.actions);
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Server-side middleware already blocks non-admins, but verify client-side too
    // as a defence-in-depth measure against any edge-case bypass.
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!data?.user || data.user.role !== 'admin') {
          router.replace('/login');
          return;
        }
        setAuthChecked(true);
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab');
        const validTabs = ['overview', 'users', 'products', 'withdrawals', 'referrals', 'settings', 'logs'];
        if (tabParam && validTabs.includes(tabParam)) {
          setActiveTab(tabParam as any);
        }
        loadAllAdminData();
      })
      .catch(() => router.replace('/login'));
  }, []);

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId as any);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/admin?tab=${tabId}`);
    }
  };

  const handleRunSimulation = async () => {
    setSimulating(true);
    setSimMessage(null);
    try {
      const res = await fetch('/api/simulation/run', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setSimMessage(`✅ ${data.message} Total simulated return: ${data.totalSimulatedAmount} ETB.`);
        loadAllAdminData();
      } else {
        setSimMessage(`⚠️ ${data.message}`);
      }
    } catch (err: any) {
      setSimMessage(`❌ Error: ${err.message}`);
    } finally {
      setSimulating(false);
    }
  };

  const handleUserActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForModal) return;
    setActionLoading(true);

    try {
      let payload: any = { user_id: selectedUserForModal.id };

      if (modalType === 'status') {
        payload.action = 'CHANGE_STATUS';
        payload.status = newStatusChoice;
        payload.reason = actionReason;
      } else if (modalType === 'suspend') {
        payload.action = 'SUSPEND';
        payload.reason = actionReason;
      } else if (modalType === 'adjust') {
        payload.action = 'ADJUST_PROMOTIONAL_BALANCE';
        payload.promotional_adjustment = parseFloat(adjustmentAmount);
        payload.reason = actionReason;
      }

      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setModalType(null);
      setSelectedUserForModal(null);
      setActionReason('');
      setAdjustmentAmount('');
      loadAllAdminData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdrawalActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWdForModal) return;
    setActionLoading(true);

    try {
      const res = await fetch('/api/admin/withdrawals', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          withdrawal_id: selectedWdForModal.id,
          new_status: wdActionStatus,
          admin_notes: wdAdminNotes,
          rejection_reason: wdRejectionReason,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSelectedWdForModal(null);
      setWdAdminNotes('');
      setWdRejectionReason('');
      loadAllAdminData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: settingsData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      alert('Settings saved successfully!');
      loadAllAdminData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authChecked || loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold">Loading Admin Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100">
      <Navbar activeAdminTab={activeTab} onSelectAdminTab={handleSelectTab} />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Admin Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-navy-900 border border-amber-500/30 shadow-2xl">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">Tele Products Admin Console</h1>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-400">Role-based controls, compliance verification, and ledger audits.</p>
            </div>
          </div>

          {/* Quick Simulation Trigger */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRunSimulation}
              disabled={simulating}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-2 transition disabled:opacity-50"
            >
              {simulating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-slate-950" />}
              <span>Run Daily Simulation Engine</span>
            </button>
            <button
              onClick={loadAllAdminData}
              className="p-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 transition"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {simMessage && (
          <div className="p-4 rounded-2xl bg-navy-900 border border-emerald-500/40 text-xs font-semibold text-emerald-300 animate-fade-in flex items-center justify-between">
            <span>{simMessage}</span>
            <button onClick={() => setSimMessage(null)} className="text-slate-400 hover:text-white text-xs">
              Dismiss
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-navy-800 pb-2">
          {[
            { id: 'overview', label: 'Overview Metrics', icon: Activity },
            { id: 'users', label: 'User Compliance', icon: Users },
            { id: 'products', label: 'Product Catalog', icon: ShoppingBag },
            { id: 'withdrawals', label: 'Withdrawal Approvals', icon: ArrowDownCircle },
            { id: 'referrals', label: 'Referral Audits', icon: Users },
            { id: 'settings', label: 'Platform Settings', icon: Settings },
            { id: 'logs', label: 'Audit Trail', icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleSelectTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-navy-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW METRICS */}
        {activeTab === 'overview' && metrics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="glass-card rounded-2xl p-5 border border-navy-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Users</span>
                <div className="text-3xl font-black text-white mt-1">{metrics.users.total_users}</div>
                <div className="text-[11px] text-emerald-400 mt-1">
                  {metrics.users.fully_approved_users} Fully Approved ({metrics.users.partially_approved_users} Partial)
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-navy-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Withdrawals</span>
                <div className="text-3xl font-black text-amber-400 mt-1">
                  {metrics.withdrawals.pending_withdrawals}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {parseFloat(metrics.withdrawals.pending_withdrawal_amount).toLocaleString()} ETB pending
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-navy-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Product Sales</span>
                <div className="text-3xl font-black text-emerald-400 mt-1">
                  {parseFloat(metrics.products.total_product_sales).toLocaleString()} <span className="text-xs font-bold">ETB</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {metrics.products.active_purchases} active node allocations
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-navy-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Simulated Earnings</span>
                <div className="text-3xl font-black text-teal-300 mt-1">
                  {parseFloat(metrics.products.total_simulated_earnings).toLocaleString()} <span className="text-xs font-bold">ETB</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Across {metrics.products.total_purchases} total product purchases
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-card rounded-3xl p-6 border border-navy-800">
                <h3 className="text-sm font-bold text-white mb-3">Referral Metrics</h3>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Referrals:</span>
                    <span className="font-bold text-white">{metrics.referrals.total_referrals}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Approved:</span>
                    <span className="font-bold text-emerald-400">{metrics.referrals.approved_referrals}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Pending Review:</span>
                    <span className="font-bold text-amber-400">{metrics.referrals.pending_referrals}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-navy-800">
                    <span className="text-slate-400">Referral Rewards Dispatched:</span>
                    <span className="font-extrabold text-teal-300">
                      {parseFloat(metrics.referrals.total_referral_rewards).toLocaleString()} ETB
                    </span>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-3xl p-6 border border-navy-800">
                <h3 className="text-sm font-bold text-white mb-3">Promotional Bonus Capital</h3>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Bonuses Issued:</span>
                    <span className="font-extrabold text-sky-400">
                      {parseFloat(metrics.bonuses.total_promotional_bonuses).toLocaleString()} ETB
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Completed Payouts:</span>
                    <span className="font-extrabold text-emerald-400">
                      {parseFloat(metrics.withdrawals.completed_withdrawal_amount).toLocaleString()} ETB
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-navy-800">
                    <span className="text-slate-400">Ledger Transactions:</span>
                    <span className="font-bold text-white">{metrics.transactions_count} rows</span>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-3xl p-6 border border-navy-800">
                <h3 className="text-sm font-bold text-white mb-3">System Health & Daemon</h3>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">PostgreSQL Relational DB:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Active
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Simulation Engine:</span>
                    <span className="text-emerald-400 font-bold">Enabled</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Fraud Prevention Rules:</span>
                    <span className="text-emerald-400 font-bold">Enforced</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-navy-800">
                    <span className="text-slate-400">Telegram Admin Username:</span>
                    <span className="font-mono text-sky-400">@{settingsData.telegram_admin_username}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: USER COMPLIANCE */}
        {activeTab === 'users' && (
          <div className="glass-card rounded-3xl p-6 border border-navy-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">User Accounts & Compliance</h2>
                <p className="text-xs text-slate-400">Manage account verification, suspensions, and promotional balances.</p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-navy-900 border border-navy-700 text-xs text-slate-200"
                >
                  <option value="all">All Statuses</option>
                  <option value="PARTIALLY_APPROVED">Partially Approved</option>
                  <option value="FULLY_APPROVED">Fully Approved</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">User & Contact</th>
                    <th className="pb-3">Approval Status</th>
                    <th className="pb-3">Promo Balance</th>
                    <th className="pb-3">Available Balance</th>
                    <th className="pb-3">Portfolio</th>
                    <th className="pb-3">Referrals</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {usersList
                    .filter((u) => userStatusFilter === 'all' || u.status === userStatusFilter)
                    .map((usr) => (
                      <tr key={usr.id} className="hover:bg-navy-900/40 transition">
                        <td className="py-3 pr-2">
                          <div className="font-bold text-white">@{usr.username}</div>
                          <div className="text-[11px] text-slate-400">{usr.full_name}</div>
                          <div className="text-[10px] text-slate-500">{usr.email || usr.phone}</div>
                        </td>
                        <td className="py-3 pr-2">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              usr.status === 'FULLY_APPROVED'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : usr.status === 'PARTIALLY_APPROVED'
                                ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {usr.status}
                          </span>
                          {usr.suspension_reason && (
                            <div className="text-[10px] text-rose-400 truncate max-w-[120px]" title={usr.suspension_reason}>
                              Reason: {usr.suspension_reason}
                            </div>
                          )}
                        </td>
                        <td className="py-3 pr-2 font-mono font-bold text-sky-400">
                          {usr.promotional_balance.toFixed(2)} ETB
                        </td>
                        <td className="py-3 pr-2 font-mono font-bold text-white">
                          {usr.available_balance.toFixed(2)} ETB
                        </td>
                        <td className="py-3 pr-2 text-slate-300">
                          {usr.purchases_count} nodes ({usr.active_products_invested.toLocaleString()} ETB)
                        </td>
                        <td className="py-3 pr-2 text-slate-300">
                          {usr.referrals_count} invited (Code: {usr.referral_code})
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Toggle Approval Status */}
                            <button
                              onClick={() => {
                                setSelectedUserForModal(usr);
                                setNewStatusChoice(usr.status === 'FULLY_APPROVED' ? 'PARTIALLY_APPROVED' : 'FULLY_APPROVED');
                                setModalType('status');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-[11px] font-bold text-slate-200 transition"
                            >
                              {usr.status === 'FULLY_APPROVED' ? 'Mark Partial' : 'Approve'}
                            </button>

                            {/* Adjust Promo Balance */}
                            <button
                              onClick={() => {
                                setSelectedUserForModal(usr);
                                setModalType('adjust');
                              }}
                              className="px-2 py-1 rounded-lg bg-sky-950 hover:bg-sky-900 text-sky-300 border border-sky-500/30 text-[11px] font-bold transition"
                            >
                              Adjust Promo
                            </button>

                            {/* Suspend Account */}
                            <button
                              onClick={() => {
                                setSelectedUserForModal(usr);
                                setModalType('suspend');
                              }}
                              className="px-2 py-1 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-500/30 text-[11px] font-bold transition"
                            >
                              Suspend
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PRODUCT CATALOG MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="glass-card rounded-3xl p-6 border border-navy-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Product Catalog Management</h2>
                <p className="text-xs text-slate-400">Configure prices, operational durations, and projected daily demo rates.</p>
              </div>

              <button
                onClick={() => {
                  setEditingProduct({
                    name: '',
                    slug: '',
                    category: 'Edge Network',
                    description: '',
                    price: 1000,
                    duration_days: 30,
                    projected_daily_rate: 1.5,
                    risk_level: 'Moderate',
                    badge: 'New',
                    features: ['Daily simulation', 'Grid telemetry'],
                  });
                  setShowProductModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Product</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">Product Name</th>
                    <th className="pb-3">Price</th>
                    <th className="pb-3">Duration</th>
                    <th className="pb-3">Projected Daily %</th>
                    <th className="pb-3">Projected Total Return</th>
                    <th className="pb-3">Purchases</th>
                    <th className="pb-3">State</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {productsList.map((prod) => (
                    <tr key={prod.id} className="hover:bg-navy-900/40 transition">
                      <td className="py-3 pr-2">
                        <div className="font-bold text-white">{prod.name}</div>
                        <div className="text-[10px] text-slate-400">{prod.category}</div>
                      </td>
                      <td className="py-3 pr-2 font-mono font-extrabold text-white">
                        {prod.price.toLocaleString()} ETB
                      </td>
                      <td className="py-3 pr-2 text-slate-300">{prod.duration_days} Days</td>
                      <td className="py-3 pr-2 font-bold text-emerald-400">+{prod.projected_daily_rate}%</td>
                      <td className="py-3 pr-2 font-extrabold text-teal-300">
                        +{prod.projected_total_return.toLocaleString()} ETB
                      </td>
                      <td className="py-3 pr-2 text-slate-300">{prod.total_purchases} sold</td>
                      <td className="py-3 pr-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            !prod.is_active
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                              : prod.is_paused
                              ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {!prod.is_active ? 'Disabled' : prod.is_paused ? 'Paused' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => {
                            setEditingProduct(prod);
                            setShowProductModal(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-xs font-semibold text-slate-200"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: WITHDRAWAL APPROVALS */}
        {activeTab === 'withdrawals' && (
          <div className="glass-card rounded-3xl p-6 border border-navy-800 space-y-4">
            <h2 className="text-lg font-bold text-white">Withdrawal Requests & Verification</h2>
            <p className="text-xs text-slate-400">Review pending withdrawals, approve payouts, or reject requests with refunds.</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">User & Contact</th>
                    <th className="pb-3">Amount Requested</th>
                    <th className="pb-3">Channel & Details</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3 text-right">Review Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {withdrawalsList.map((wd) => (
                    <tr key={wd.id} className="hover:bg-navy-900/40 transition">
                      <td className="py-3 pr-2">
                        <div className="font-bold text-white">@{wd.username}</div>
                        <div className="text-[11px] text-slate-400">{wd.full_name}</div>
                      </td>
                      <td className="py-3 pr-2 font-mono font-black text-emerald-400">
                        {wd.amount.toLocaleString()} ETB
                        <div className="text-[10px] text-slate-500 font-normal">
                          Net: {wd.net_amount.toLocaleString()} ETB
                        </div>
                      </td>
                      <td className="py-3 pr-2">
                        <div className="font-semibold text-white">{wd.payment_method}</div>
                        <div className="font-mono text-[11px] text-slate-300">{wd.account_details?.account_number}</div>
                        <div className="text-[10px] text-slate-500">{wd.account_details?.account_name}</div>
                      </td>
                      <td className="py-3 pr-2">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            wd.status === 'Completed'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : wd.status === 'Pending'
                              ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                              : wd.status === 'Approved'
                              ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {wd.status}
                        </span>
                      </td>
                      <td className="py-3 pr-2 text-slate-400">
                        {new Date(wd.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedWdForModal(wd);
                            setWdActionStatus('Approved');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-xs font-bold text-white transition"
                        >
                          Review & Action
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: REFERRALS AUDIT */}
        {activeTab === 'referrals' && (
          <div className="glass-card rounded-3xl p-6 border border-navy-800 space-y-4">
            <h2 className="text-lg font-bold text-white">Platform Referral Network & Anti-Fraud</h2>
            <p className="text-xs text-slate-400">Inspect inviter-invitee trees, promotional rewards, and status transitions.</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">Inviter (Referrer)</th>
                    <th className="pb-3">Invited User</th>
                    <th className="pb-3">Code Used</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Reward Credited</th>
                    <th className="pb-3">Created Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {referralsList.map((r) => (
                    <tr key={r.id} className="hover:bg-navy-900/40 transition">
                      <td className="py-3 pr-2 font-bold text-emerald-400">@{r.referrer_username}</td>
                      <td className="py-3 pr-2 font-bold text-white">@{r.referred_username}</td>
                      <td className="py-3 pr-2 font-mono text-slate-300">{r.referral_code_used}</td>
                      <td className="py-3 pr-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy-900 border border-slate-700">
                          {r.status}
                        </span>
                      </td>
                      <td className="py-3 pr-2 font-bold text-teal-300">
                        {r.reward_credited ? `+${r.reward_amount.toFixed(2)} ETB` : 'No'}
                      </td>
                      <td className="py-3 text-slate-400">{new Date(r.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-navy-800 space-y-6 max-w-2xl">
            <div>
              <h2 className="text-lg font-bold text-white">Platform Configuration Settings</h2>
              <p className="text-xs text-slate-400">All changes update immediately and dynamically across the client.</p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Telegram Admin Username</label>
                <input
                  type="text"
                  required
                  value={settingsData.telegram_admin_username || ''}
                  onChange={(e) => setSettingsData({ ...settingsData, telegram_admin_username: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-white text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Signup Bonus (ETB)</label>
                  <input
                    type="number"
                    required
                    value={settingsData.signup_bonus_amount || ''}
                    onChange={(e) => setSettingsData({ ...settingsData, signup_bonus_amount: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Referral Bonus (ETB)</label>
                  <input
                    type="number"
                    required
                    value={settingsData.referral_bonus_amount || ''}
                    onChange={(e) => setSettingsData({ ...settingsData, referral_bonus_amount: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum Withdrawal (ETB)</label>
                  <input
                    type="number"
                    required
                    value={settingsData.min_withdrawal_amount || ''}
                    onChange={(e) => setSettingsData({ ...settingsData, min_withdrawal_amount: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Withdrawal Fee (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={settingsData.withdrawal_fee_percent || ''}
                    onChange={(e) => setSettingsData({ ...settingsData, withdrawal_fee_percent: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Simulation Master Switch</label>
                <select
                  value={settingsData.simulation_enabled || 'true'}
                  onChange={(e) => setSettingsData({ ...settingsData, simulation_enabled: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-white text-xs"
                >
                  <option value="true">Enabled (Daily simulation active)</option>
                  <option value="false">Paused (No new simulated daily yields)</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  {savingSettings ? 'Saving Settings...' : 'Save Configuration Settings'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 7: AUDIT LOGS */}
        {activeTab === 'logs' && (
          <div className="glass-card rounded-3xl p-6 border border-navy-800 space-y-4">
            <h2 className="text-lg font-bold text-white">Immutable Administrative Audit Log</h2>
            <p className="text-xs text-slate-400">All admin approvals, suspensions, and manual adjustments are permanently recorded.</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-800 text-slate-400 text-[10px] uppercase tracking-wider">
                    <th className="pb-3">Admin</th>
                    <th className="pb-3">Action Type</th>
                    <th className="pb-3">Target</th>
                    <th className="pb-3">Reason / Details</th>
                    <th className="pb-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-navy-900/40 transition">
                      <td className="py-3 pr-2 font-bold text-white">@{log.admin_username}</td>
                      <td className="py-3 pr-2 font-semibold text-amber-300">{log.action_type}</td>
                      <td className="py-3 pr-2 font-mono text-slate-300">
                        {log.target_type} #{log.target_id || ''}
                      </td>
                      <td className="py-3 pr-2 text-slate-300 max-w-xs truncate">
                        {log.reason || JSON.stringify(log.details)}
                      </td>
                      <td className="py-3 text-right text-slate-400">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* User Action Modal */}
      {selectedUserForModal && modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl bg-navy-900 border border-navy-700 p-6 sm:p-8 shadow-2xl text-slate-200">
            <h3 className="text-lg font-bold text-white mb-2">
              {modalType === 'status'
                ? `Change Status for @${selectedUserForModal.username}`
                : modalType === 'suspend'
                ? `Suspend Account @${selectedUserForModal.username}`
                : `Adjust Promotional Balance for @${selectedUserForModal.username}`}
            </h3>

            <form onSubmit={handleUserActionSubmit} className="space-y-4 mt-4">
              {modalType === 'status' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">New Approval Status</label>
                  <select
                    value={newStatusChoice}
                    onChange={(e) => setNewStatusChoice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white text-xs"
                  >
                    <option value="FULLY_APPROVED">FULLY APPROVED</option>
                    <option value="PARTIALLY_APPROVED">PARTIALLY APPROVED</option>
                  </select>
                </div>
              )}

              {modalType === 'adjust' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Adjustment Amount (ETB, use + or -)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={adjustmentAmount}
                    onChange={(e) => setAdjustmentAmount(e.target.value)}
                    placeholder="e.g. +50 or -50"
                    className="w-full px-4 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white text-xs font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Documented Reason (Audit Required)
                </label>
                <textarea
                  required
                  rows={3}
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder="Enter detailed administrative explanation..."
                  className="w-full px-4 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUserForModal(null);
                    setModalType(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-navy-800 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  {actionLoading ? 'Saving...' : 'Apply Admin Action'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdrawal Review Modal */}
      {selectedWdForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl bg-navy-900 border border-navy-700 p-6 sm:p-8 shadow-2xl text-slate-200">
            <h3 className="text-lg font-bold text-white mb-2">Review Withdrawal #{selectedWdForModal.id}</h3>
            <p className="text-xs text-slate-400 mb-4">
              User: @{selectedWdForModal.username} ({selectedWdForModal.amount.toLocaleString()} ETB via{' '}
              {selectedWdForModal.payment_method})
            </p>

            <form onSubmit={handleWithdrawalActionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Action Status</label>
                <select
                  value={wdActionStatus}
                  onChange={(e) => setWdActionStatus(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white text-xs"
                >
                  <option value="Approved">Approve Request</option>
                  <option value="Completed">Mark as Completed (Funds Dispatched)</option>
                  <option value="Rejected">Reject & Refund Balance</option>
                </select>
              </div>

              {wdActionStatus === 'Rejected' && (
                <div>
                  <label className="block text-xs font-semibold text-rose-300 mb-1">
                    Rejection Reason (Required, refunded to user)
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={wdRejectionReason}
                    onChange={(e) => setWdRejectionReason(e.target.value)}
                    placeholder="Enter reason for rejecting withdrawal..."
                    className="w-full px-4 py-2.5 rounded-xl bg-navy-950 border border-rose-500/40 text-white text-xs"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Admin Processing Notes (Optional)</label>
                <input
                  type="text"
                  value={wdAdminNotes}
                  onChange={(e) => setWdAdminNotes(e.target.value)}
                  placeholder="e.g. Dispatched via Telebirr ref #..."
                  className="w-full px-4 py-2.5 rounded-xl bg-navy-950 border border-navy-700 text-white text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedWdForModal(null)}
                  className="px-4 py-2 rounded-xl bg-navy-800 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                >
                  {actionLoading ? 'Updating...' : 'Update Withdrawal Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Edit / Create Modal */}
      {showProductModal && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl bg-navy-900 border border-navy-700 p-6 sm:p-8 shadow-2xl text-slate-200 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-white mb-4">
              {editingProduct.id ? `Edit ${editingProduct.name}` : 'Create New Product Module'}
            </h3>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const isEdit = Boolean(editingProduct.id);
                const url = '/api/admin/products';
                const method = isEdit ? 'PUT' : 'POST';

                try {
                  const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(editingProduct),
                  });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error);

                  setShowProductModal(false);
                  setEditingProduct(null);
                  loadAllAdminData();
                } catch (err: any) {
                  alert(err.message);
                }
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Badge</label>
                  <input
                    type="text"
                    value={editingProduct.badge || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Price (ETB)</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.duration_days}
                    onChange={(e) => setEditingProduct({ ...editingProduct, duration_days: parseInt(e.target.value, 10) })}
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Daily Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingProduct.projected_daily_rate}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, projected_daily_rate: parseFloat(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-navy-700 text-white"
                />
              </div>

              {editingProduct.id && (
                <div className="flex items-center gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.is_paused}
                      onChange={(e) => setEditingProduct({ ...editingProduct, is_paused: e.target.checked })}
                      className="w-4 h-4 rounded bg-navy-950 border-navy-700 text-amber-500"
                    />
                    <span>Pause Product (Temporarily hold allocations)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.is_active}
                      onChange={(e) => setEditingProduct({ ...editingProduct, is_active: e.target.checked })}
                      className="w-4 h-4 rounded bg-navy-950 border-navy-700 text-emerald-500"
                    />
                    <span>Active in Catalog</span>
                  </label>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 rounded-xl bg-navy-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
