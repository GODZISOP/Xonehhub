"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Download,
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  X,
} from "lucide-react";

interface PaymentRow {
  id: string;
  whop_payment_id: string | null;
  whop_checkout_id: string | null;
  whop_plan_id: string | null;
  event_type: string;
  status: string;
  amount_usd: number | null;
  currency: string;
  service_title: string;
  client_name: string | null;
  client_email: string | null;
  client_phone: string | null;
  notes: string | null;
  metadata?: Record<string, unknown> | null;
  raw_event?: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

function getPaymentMethodDisplay(p: PaymentRow): string {
  const metaMethod =
    p.metadata && typeof p.metadata.payment_method === "string"
      ? p.metadata.payment_method
      : "";
  if (metaMethod) return metaMethod;

  const raw = p.raw_event as Record<string, unknown> | null | undefined;
  const rawData =
    raw && raw.data && typeof raw.data === "object"
      ? (raw.data as Record<string, unknown>)
      : raw;
  const inst =
    rawData &&
    rawData.payment_instrument &&
    typeof rawData.payment_instrument === "object"
      ? (rawData.payment_instrument as Record<string, unknown>)
      : null;

  const pType =
    (inst && typeof inst.payment_method_type === "string"
      ? inst.payment_method_type
      : null) ||
    (rawData && typeof rawData.payment_method_type === "string"
      ? rawData.payment_method_type
      : null);
  const disp =
    inst && typeof inst.display_name === "string" ? inst.display_name : "";

  const lower = (pType || "").toLowerCase();
  if (lower.includes("apple")) return disp ? `Apple Pay (${disp})` : "Apple Pay";
  if (lower.includes("google")) return disp ? `Google Pay (${disp})` : "Google Pay";
  if (lower.includes("crypto")) return disp ? `Crypto (${disp})` : "Crypto";
  if (disp) return disp;
  if (pType) return pType.replace(/_/g, " ");
  return "—";
}

interface LeadRow {
  id: string;
  source: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string | null;
  services: string[] | null;
  budget: string | null;
  message: string | null;
  status: string;
  created_at: string;
}

const STATUS_META: Record<
  string,
  { label: string; dot: string; pill: string }
> = {
  succeeded: {
    label: "Paid",
    dot: "bg-emerald-500",
    pill: "bg-emerald-50/80 text-emerald-700 border-emerald-200",
  },
  active: {
    label: "Active",
    dot: "bg-emerald-500",
    pill: "bg-emerald-50/80 text-emerald-700 border-emerald-200",
  },
  initiated: {
    label: "Initiated",
    dot: "bg-amber-500",
    pill: "bg-amber-50/80 text-amber-700 border-amber-200",
  },
  pending: {
    label: "Pending",
    dot: "bg-amber-500",
    pill: "bg-amber-50/80 text-amber-700 border-amber-200",
  },
  failed: {
    label: "Failed",
    dot: "bg-rose-500",
    pill: "bg-rose-50/80 text-rose-700 border-rose-200",
  },
  refunded: {
    label: "Refunded",
    dot: "bg-slate-400",
    pill: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function AdminDashboardClient({
  initialAuthenticated,
  initialPayments = [],
  initialLeads = [],
}: {
  initialAuthenticated: boolean;
  initialPayments?: PaymentRow[];
  initialLeads?: LeadRow[];
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"payments" | "leads">("payments");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [leadStatusFilter, setLeadStatusFilter] = useState("all");
  const [datePreset, setDatePreset] = useState<
    "all" | "today" | "7d" | "30d" | "custom"
  >("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [payments, setPayments] = useState<PaymentRow[]>(initialPayments);
  const [leads, setLeads] = useState<LeadRow[]>(initialLeads);
  const [warning, setWarning] = useState<string | null>(null);
  const [tableError, setTableError] = useState<string | null>(null);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/data", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = await res.json();
      if (json.ok) {
        setPayments(json.payments || []);
        setLeads(json.leads || []);
        setWarning(json.warning || null);
        setTableError(json.tableError || null);
      }
    } catch {
      setWarning("Unable to refresh records. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated && !initialAuthenticated) {
      fetchDashboardData();
    }
  }, [authenticated, initialAuthenticated, fetchDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "Invalid password.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setPayments([]);
    setLeads([]);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword.trim().length < 6) {
      setPasswordMsg({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "Passwords do not match.",
      });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setPasswordMsg({
          type: "error",
          text: data.error || "Failed to update password.",
        });
        return;
      }
      setPasswordMsg({
        type: "success",
        text: "Password updated.",
      });
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordMsg({
        type: "error",
        text: "Network error while updating password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLeadStatusChange = async (id: string, status: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    );
    await fetch("/api/admin/data", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  };

  const exportCsv = (rows: Record<string, unknown>[], filename: string) => {
    if (!rows.length) return;
    const keys = Object.keys(rows[0]);
    const csv = [
      keys.join(","),
      ...rows.map((r) =>
        keys
          .map((k) => {
            const v = r[k] == null ? "" : String(r[k]);
            return `"${v.replace(/"/g, '""')}"`;
          })
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#faf8ff] flex items-center justify-center p-5 text-[#0f0f17]">
        <div className="w-full max-w-sm rounded-2xl bg-white border border-purple-200/80 shadow-sm p-7">
          <div className="flex items-center justify-between mb-6">
            <span className="font-display font-extrabold text-sm tracking-tight text-purple-700">
              X ONE HUB
            </span>
            <Link
              href="/"
              className="text-xs text-slate-500 hover:text-[#0f0f17] inline-flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to site</span>
            </Link>
          </div>

          <h1 className="font-display font-bold text-xl text-[#0f0f17]">
            Admin Sign In
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Access client payments and inquiries.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-200 focus:border-purple-600 focus:outline-none text-sm"
                />
              </div>
            </div>

            {authError && (
              <p className="text-xs text-rose-600 font-medium">{authError}</p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {loggingIn ? "Signing in..." : "Continue"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const succeededPayments = payments.filter(
    (p) => p.status === "succeeded" || p.status === "active"
  );
  const totalRevenue = succeededPayments.reduce(
    (sum, p) => sum + (Number(p.amount_usd) || 0),
    0
  );
  const initiatedCount = payments.filter((p) => p.status === "initiated").length;

  const q = search.trim().toLowerCase();

  const matchesDateRange = (isoDate: string) => {
    const itemMs = new Date(isoDate).getTime();
    if (!Number.isFinite(itemMs)) return true;

    if (dateFrom || dateTo) {
      if (dateFrom) {
        const fromMs = new Date(`${dateFrom}T00:00:00`).getTime();
        if (itemMs < fromMs) return false;
      }
      if (dateTo) {
        const toMs = new Date(`${dateTo}T23:59:59.999`).getTime();
        if (itemMs > toMs) return false;
      }
      return true;
    }

    if (datePreset === "all") return true;
    const now = new Date();
    if (datePreset === "today") {
      const startOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      ).getTime();
      return itemMs >= startOfDay;
    }
    if (datePreset === "7d") {
      return itemMs >= Date.now() - 7 * 24 * 60 * 60 * 1000;
    }
    if (datePreset === "30d") {
      return itemMs >= Date.now() - 30 * 24 * 60 * 60 * 1000;
    }
    return true;
  };

  const filteredPayments = payments.filter((p) => {
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const matchesSearch =
      !q ||
      (p.client_name || "").toLowerCase().includes(q) ||
      (p.client_email || "").toLowerCase().includes(q) ||
      (p.client_phone || "").toLowerCase().includes(q) ||
      p.service_title.toLowerCase().includes(q) ||
      (p.whop_payment_id || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch && matchesDateRange(p.created_at);
  });

  const filteredLeads = leads.filter((l) => {
    const matchesStatus =
      leadStatusFilter === "all" || l.status === leadStatusFilter;
    const matchesSearch =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      (l.company || "").toLowerCase().includes(q) ||
      (l.service || "").toLowerCase().includes(q) ||
      (l.message || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch && matchesDateRange(l.created_at);
  });

  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#0f0f17]">
      {/* Top Bar */}
      <header className="bg-white/95 backdrop-blur-xs border-b border-purple-100 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs text-slate-500 hover:text-purple-700 inline-flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Website</span>
            </Link>
            <span className="text-purple-200">/</span>
            <span className="font-display font-bold text-sm sm:text-base text-[#0f0f17]">
              <span className="text-purple-700">X ONE HUB</span> Billing &amp; Leads
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => {
                setPasswordMsg(null);
                setPasswordModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Password</span>
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {(warning || tableError) && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              {warning && <p>{warning}</p>}
              {tableError && <p className="font-mono mt-0.5">{tableError}</p>}
            </div>
          </div>
        )}

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 sm:p-5 rounded-xl bg-white border border-purple-200/80">
            <div className="text-xs text-purple-700/80 font-medium">Revenue</div>
            <div className="mt-1 font-display font-bold text-2xl text-purple-700 tabular-nums">
              ${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-white border border-purple-100">
            <div className="text-xs text-slate-500">Paid Orders</div>
            <div className="mt-1 font-display font-bold text-2xl text-[#0f0f17] tabular-nums">
              {succeededPayments.length}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-white border border-purple-100">
            <div className="text-xs text-slate-500">Pending Checkouts</div>
            <div className="mt-1 font-display font-bold text-2xl text-[#0f0f17] tabular-nums">
              {initiatedCount}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-white border border-purple-100">
            <div className="text-xs text-slate-500">Client Leads</div>
            <div className="mt-1 font-display font-bold text-2xl text-[#0f0f17] tabular-nums">
              {leads.length}
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-lg bg-purple-100/70 self-start">
            <button
              onClick={() => setTab("payments")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                tab === "payments"
                  ? "bg-white text-purple-700 shadow-xs"
                  : "text-slate-600 hover:text-purple-700"
              }`}
            >
              Payments ({payments.length})
            </button>
            <button
              onClick={() => setTab("leads")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                tab === "leads"
                  ? "bg-white text-purple-700 shadow-xs"
                  : "text-slate-600 hover:text-purple-700"
              }`}
            >
              Leads ({leads.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search client, email, service..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs focus:outline-none focus:border-purple-500 w-52"
              />
            </div>

            <select
              value={datePreset}
              onChange={(e) => {
                setDatePreset(
                  e.target.value as "all" | "today" | "7d" | "30d" | "custom"
                );
                setDateFrom("");
                setDateTo("");
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs focus:outline-none"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>

            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
              <span className="text-[11px] text-slate-400">From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setDatePreset("custom");
                }}
                aria-label="From date"
                className="text-xs focus:outline-none bg-transparent"
              />
              <span className="text-[11px] text-slate-400">To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setDatePreset("custom");
                }}
                aria-label="To date"
                className="text-xs focus:outline-none bg-transparent"
              />
              {(dateFrom || dateTo) && (
                <button
                  type="button"
                  onClick={() => {
                    setDateFrom("");
                    setDateTo("");
                    setDatePreset("all");
                  }}
                  className="text-xs text-slate-500 hover:text-[#0f0f17] px-1 cursor-pointer"
                  title="Clear date filter"
                >
                  ×
                </button>
              )}
            </div>

            {tab === "payments" ? (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="succeeded">Paid</option>
                <option value="initiated">Initiated</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            ) : (
              <select
                value={leadStatusFilter}
                onChange={(e) => setLeadStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="converted">Converted</option>
                <option value="archived">Archived</option>
              </select>
            )}

            <button
              onClick={() =>
                tab === "payments"
                  ? exportCsv(
                      filteredPayments as unknown as Record<string, unknown>[],
                      "xonehub-payments.csv"
                    )
                  : exportCsv(
                      filteredLeads as unknown as Record<string, unknown>[],
                      "xonehub-leads.csv"
                    )
              }
              disabled={
                tab === "payments"
                  ? filteredPayments.length === 0
                  : filteredLeads.length === 0
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Payments Table */}
        {tab === "payments" && (
          <div className="rounded-xl bg-white border border-purple-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-purple-50/50 border-b border-purple-100 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-12 text-center text-xs text-slate-500"
                      >
                        No payment records match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((p) => {
                      const st = STATUS_META[p.status] || {
                        label: p.status,
                        dot: "bg-slate-400",
                        pill: "bg-slate-100 text-slate-600 border-slate-200",
                      };
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-[#0f0f17]">
                              {p.client_name || "Guest Client"}
                            </div>
                            <div className="text-xs text-slate-500">
                              {p.client_email || "—"}
                            </div>
                            {p.client_phone && (
                              <div className="text-[11px] font-mono text-slate-400">
                                {p.client_phone}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="text-slate-800 font-medium">
                              {p.service_title}
                            </div>
                            {p.notes && (
                              <div className="text-xs text-slate-500 max-w-xs truncate">
                                {p.notes}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-[#0f0f17] tabular-nums whitespace-nowrap">
                            {p.amount_usd != null
                              ? `$${Number(p.amount_usd).toFixed(2)} ${p.currency}`
                              : "—"}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                            {getPaymentMethodDisplay(p)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${st.pill}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${st.dot}`}
                              />
                              <span>{st.label}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500">
                            <div>{p.whop_payment_id || "—"}</div>
                            {p.whop_checkout_id && (
                              <div className="text-slate-400">
                                {p.whop_checkout_id}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                            {formatDate(p.created_at)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Leads Table */}
        {tab === "leads" && (
          <div className="rounded-xl bg-white border border-purple-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-purple-50/50 border-b border-purple-100 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Service &amp; Budget</th>
                    <th className="px-4 py-3">Message</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-12 text-center text-xs text-slate-500"
                      >
                        {leads.length === 0
                          ? "No client leads yet. Submissions from Contact, Get Quote, and Home inquiry forms will appear here automatically."
                          : "No leads match the selected filters."}
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-[#0f0f17]">
                            {l.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {l.email}
                          </div>
                          {l.phone && (
                            <div className="text-[11px] font-mono text-slate-400">
                              {l.phone}
                            </div>
                          )}
                          {l.company && (
                            <div className="text-[11px] text-slate-500">
                              {l.company}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-slate-800">
                            {l.service ||
                              (l.services && l.services.length > 0
                                ? l.services.join(", ")
                                : "General Inquiry")}
                          </div>
                          {l.budget && (
                            <div className="text-xs text-slate-500">
                              {l.budget}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 max-w-xs">
                          <p className="line-clamp-3">{l.message || "—"}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={l.status}
                            onChange={(e) =>
                              handleLeadStatusChange(l.id, e.target.value)
                            }
                            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="converted">Converted</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                          {formatDate(l.created_at)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Change Password Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-xl p-6 relative">
            <button
              onClick={() => setPasswordModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="font-display font-bold text-lg text-[#0f0f17]">
              Change Password
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Update your admin dashboard password.
            </p>

            <form onSubmit={handleChangePassword} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-purple-600"
                />
              </div>

              {passwordMsg && (
                <p
                  className={`text-xs font-medium ${
                    passwordMsg.type === "error"
                      ? "text-rose-600"
                      : "text-emerald-600"
                  }`}
                >
                  {passwordMsg.text}
                </p>
              )}

              <button
                type="submit"
                disabled={savingPassword}
                className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                {savingPassword ? "Updating..." : "Save Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
