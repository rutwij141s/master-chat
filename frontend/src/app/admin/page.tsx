"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  Lock,
  DollarSign,
  Activity,
  Cpu,
  Users,
  Search,
  Filter,
  ArrowUpDown,
  FileText,
  MessageSquare,
  ChevronRight,
  TrendingUp,
  X,
  UserCheck,
  UserMinus,
  AlertCircle,
  Palette,
} from "lucide-react";
import { ThemeSelectorModal } from "@/components/ui/ThemeSelectorModal";
import { getStoredTheme, applyTheme } from "@/lib/theme";
import { api } from "@/lib/api";
import {
  AdminOverview,
  AdminUsersResponse,
  UserAnalyticsItem,
  UserDetailAnalytics,
  User,
} from "@/lib/types";
import { GlassCard } from "@/components/ui/GlassCard";
import { GlassButton } from "@/components/ui/GlassButton";
import { GlassModal } from "@/components/ui/GlassModal";
import { cn } from "@/lib/utils";

export default function AdminDashboardPage() {
  const router = useRouter();

  // Authentication & Role verification
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Analytics data
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [usersData, setUsersData] = useState<AdminUsersResponse | null>(null);
  const [selectedUserDetail, setSelectedUserDetail] = useState<UserDetailAnalytics | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  // Filters & State
  const [timeframeDays, setTimeframeDays] = useState<number | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("cost");
  const [isLoadingOverview, setIsLoadingOverview] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [roleUpdatingId, setRoleUpdatingId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Check auth and admin permissions on mount
  useEffect(() => {
    applyTheme(getStoredTheme());

    const handleThemeChange = (e: any) => {
      if (e.detail?.themeId) {
        applyTheme(e.detail.themeId);
      }
    };
    window.addEventListener("themechange", handleThemeChange);
    return () => window.removeEventListener("themechange", handleThemeChange);
  }, []);

  useEffect(() => {
    const rawUser = localStorage.getItem("masterchat_user");
    const token = localStorage.getItem("masterchat_access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (rawUser) {
      try {
        const u: User = JSON.parse(rawUser);
        setCurrentUser(u);
        const isAdmin =
          u.role === "admin" ||
          u.email === "demo@masterchat.ai" ||
          u.email.startsWith("admin@");
        if (!isAdmin) {
          router.push("/");
          return;
        }
      } catch {
        router.push("/login");
        return;
      }
    }
    setIsAuthLoading(false);
  }, [router]);

  // Load Overview Data
  const loadOverview = async () => {
    setIsLoadingOverview(true);
    try {
      const data = await api.getAdminOverview(timeframeDays);
      setOverview(data);
    } catch (err: any) {
      console.error("Failed to load admin overview:", err);
      setFeedbackMessage("Failed to fetch platform metrics: " + (err.message || "Unknown error"));
    } finally {
      setIsLoadingOverview(false);
    }
  };

  // Load Users Data
  const loadUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const data = await api.getAdminUsers({
        search: searchQuery || undefined,
        role: roleFilter !== "all" ? roleFilter : undefined,
        sort_by: sortBy,
        page: 1,
        limit: 100,
      });
      setUsersData(data);
    } catch (err: any) {
      console.error("Failed to load admin users:", err);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (!isAuthLoading) {
      loadOverview();
    }
  }, [isAuthLoading, timeframeDays]);

  useEffect(() => {
    if (!isAuthLoading) {
      const timer = setTimeout(() => {
        loadUsers();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [isAuthLoading, searchQuery, roleFilter, sortBy]);

  // Load Single User Detail
  const handleOpenUserDetail = async (userId: string) => {
    setIsLoadingDetail(true);
    setIsDetailModalOpen(true);
    try {
      const detail = await api.getAdminUserDetail(userId);
      setSelectedUserDetail(detail);
    } catch (err: any) {
      console.error("Failed to load user detail:", err);
      setFeedbackMessage("Failed to load user details: " + err.message);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  // Handle Role Toggle (Promote/Demote)
  const handleToggleRole = async (userId: string, currentRole: string) => {
    const nextRole = currentRole === "admin" ? "user" : "admin";
    setRoleUpdatingId(userId);
    try {
      await api.updateUserRole(userId, nextRole);
      setFeedbackMessage(`User role successfully updated to ${nextRole.toUpperCase()}`);
      if (selectedUserDetail && selectedUserDetail.user.id === userId) {
        setSelectedUserDetail({
          ...selectedUserDetail,
          user: { ...selectedUserDetail.user, role: nextRole },
        });
      }
      loadUsers();
      loadOverview();
    } catch (err: any) {
      setFeedbackMessage("Failed to update role: " + err.message);
    } finally {
      setRoleUpdatingId(null);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="relative min-h-screen bg-background flex items-center justify-center p-4">
        <div className="brutal-grid-bg" />
        <div className="relative z-10 rounded-3xl border border-white/60 bg-neu-base p-8 shadow-neu-lg flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-neu-accent" />
          <span className="text-xs font-semibold tracking-wide text-slate-600">
            Authenticating Admin Access...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background text-slate-800 font-sans overflow-y-auto">
      {/* Soft Ambient Backdrop */}
      <div className="brutal-grid-bg" />

      <div className="relative z-10 flex flex-col p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Top Header Navigation */}
      <header className="rounded-3xl border border-white/60 bg-neu-base p-4 sm:p-5 shadow-neu-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            className="p-2.5 rounded-xl border border-white/60 bg-neu-base text-slate-600 hover:text-slate-900 transition-all shadow-neu-sm active:shadow-neu-inset-sm cursor-pointer"
            title="Return to Chat"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl border border-white/60 bg-neu-base p-1.5 shadow-neu-sm flex items-center justify-center">
              <img
                src="/logo.png"
                alt="MasterChat"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-800">
                  MasterChat Admin Suite
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-neu-accent/15 text-neu-accent">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Telemetry</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Financial audit, token volume, model distribution & user analytics • Rutwij Sudke
              </p>
            </div>
          </div>
        </div>

        {/* Global Action & Filter Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Timeframe Filter Pills */}
          <div className="flex items-center rounded-xl bg-neu-base p-1 shadow-neu-inset-sm text-xs font-semibold">
            <button
              onClick={() => setTimeframeDays(1)}
              className={cn(
                "px-3 py-1 rounded-lg transition-all cursor-pointer",
                timeframeDays === 1 ? "bg-neu-base shadow-neu-sm text-neu-accent" : "text-slate-500 hover:text-slate-800"
              )}
            >
              24h
            </button>
            <button
              onClick={() => setTimeframeDays(7)}
              className={cn(
                "px-3 py-1 rounded-lg transition-all cursor-pointer",
                timeframeDays === 7 ? "bg-neu-base shadow-neu-sm text-neu-accent" : "text-slate-500 hover:text-slate-800"
              )}
            >
              7d
            </button>
            <button
              onClick={() => setTimeframeDays(30)}
              className={cn(
                "px-3 py-1 rounded-lg transition-all cursor-pointer",
                timeframeDays === 30 ? "bg-neu-base shadow-neu-sm text-neu-accent" : "text-slate-500 hover:text-slate-800"
              )}
            >
              30d
            </button>
            <button
              onClick={() => setTimeframeDays(undefined)}
              className={cn(
                "px-3 py-1 rounded-lg transition-all cursor-pointer",
                timeframeDays === undefined ? "bg-neu-base shadow-neu-sm text-neu-accent" : "text-slate-500 hover:text-slate-800"
              )}
            >
              All Time
            </button>
          </div>

          {/* Theme Palette Button */}
          <button
            onClick={() => setIsThemeModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/60 bg-neu-base text-slate-700 hover:text-neu-accent text-xs font-semibold shadow-neu-sm active:shadow-neu-inset-sm transition-all cursor-pointer"
            title="Choose Soft UI Theme"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Themes</span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={() => {
              loadOverview();
              loadUsers();
            }}
            disabled={isLoadingOverview || isLoadingUsers}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neu-accent text-white hover:opacity-95 disabled:opacity-50 text-xs font-semibold shadow-neu-sm transition-all cursor-pointer"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", (isLoadingOverview || isLoadingUsers) && "animate-spin")} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      {/* User Privacy Guarantee Alert */}
      <div className="rounded-2xl border border-white/60 bg-neu-base p-4 shadow-neu-sm flex items-start gap-3 text-xs leading-relaxed">
        <div className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
          <Lock className="w-3.5 h-3.5" />
        </div>
        <div className="text-slate-600">
          <strong className="font-bold text-slate-800 mr-1.5">
            Privacy Shield Active:
          </strong>
          Administrators can monitor aggregate financial expenses, model token distributions, and user-level consumption statistics.
          <span className="font-semibold text-slate-700 ml-1">
            Users&apos; private chat messages, conversation contents, and document texts remain strictly isolated and non-accessible.
          </span>
        </div>
      </div>

      {/* Feedback banner */}
      {feedbackMessage && (
        <div className="flex items-center justify-between p-3.5 rounded-2xl border border-white/60 bg-neu-base shadow-neu-sm text-xs font-semibold text-neu-accent">
          <span>{feedbackMessage}</span>
          <button onClick={() => setFeedbackMessage(null)} className="p-1 rounded-lg hover:bg-slate-200/50 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 Executive KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Estimated Dollar Cost */}
        <div className="rounded-2xl border border-white/60 bg-neu-base p-5 shadow-neu relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Platform Spend</span>
            <div className="w-9 h-9 rounded-xl bg-neu-base shadow-neu-inset-sm text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800">
              ${overview ? overview.total_cost.toFixed(4) : "0.0000"}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <span>Avg per query:</span>
              <span className="font-semibold text-slate-700">
                ${overview && overview.total_requests > 0 ? (overview.total_cost / overview.total_requests).toFixed(4) : "0.0000"}
              </span>
            </div>
          </div>
        </div>

        {/* KPI 2: Total Tokens Processed */}
        <div className="rounded-2xl border border-white/60 bg-neu-base p-5 shadow-neu relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Tokens Processed</span>
            <div className="w-9 h-9 rounded-xl bg-neu-base shadow-neu-inset-sm text-sky-600 flex items-center justify-center">
              <Cpu className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800">
              {overview ? overview.total_tokens.toLocaleString() : "0"}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span>{overview ? overview.prompt_tokens.toLocaleString() : "0"} p</span>
              <span>/</span>
              <span>{overview ? overview.completion_tokens.toLocaleString() : "0"} c</span>
            </div>
          </div>
        </div>

        {/* KPI 3: Total API Invocations */}
        <div className="rounded-2xl border border-white/60 bg-neu-base p-5 shadow-neu relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Invocations</span>
            <div className="w-9 h-9 rounded-xl bg-neu-base shadow-neu-inset-sm text-neu-accent flex items-center justify-center">
              <Activity className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800">
              {overview ? overview.total_requests.toLocaleString() : "0"}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <span>Active engines:</span>
              <span className="font-semibold text-slate-700">{overview ? overview.model_breakdown.length : 0} models</span>
            </div>
          </div>
        </div>

        {/* KPI 4: User Accounts & Engagement */}
        <div className="rounded-2xl border border-white/60 bg-neu-base p-5 shadow-neu relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Platform Accounts</span>
            <div className="w-9 h-9 rounded-xl bg-neu-base shadow-neu-inset-sm text-rose-500 flex items-center justify-center">
              <Users className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800">
              {overview ? overview.total_users.toLocaleString() : "0"}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span className="font-semibold text-slate-700">{overview ? overview.active_users_30d : 0} active (30d)</span>
              <span>•</span>
              <span>{overview ? overview.total_documents : 0} docs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Model Distribution & Daily Telemetry Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Model Breakdown (2 Cols) */}
        <div className="rounded-3xl border border-white/60 bg-neu-base p-5 shadow-neu-lg lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-300/40">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                AI Model Expense & Token Distribution
              </h2>
              <p className="text-[11px] text-slate-500">Volume breakdown by underlying LLM inference provider</p>
            </div>
            <span className="rounded-full bg-neu-base shadow-neu-inset-sm text-slate-700 text-[11px] font-semibold px-3 py-1">
              {overview ? overview.model_breakdown.length : 0} Models Active
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {overview && overview.model_breakdown.length > 0 ? (
              overview.model_breakdown.map((m) => {
                const isDebate = m.model.toLowerCase().includes("debate");
                const isXai = m.model.toLowerCase().includes("grok");
                const isGemini = m.model.toLowerCase().includes("gemini");
                const isPerplexity = m.model.toLowerCase().includes("sonar") || m.model.toLowerCase().includes("perplexity");
                
                let providerBadge = "OpenAI";
                let badgeColor = "bg-indigo-500/15 text-indigo-700";
                if (isDebate) {
                  providerBadge = "Council";
                  badgeColor = "bg-neu-accent/15 text-neu-accent";
                } else if (isXai) {
                  providerBadge = "xAI";
                  badgeColor = "bg-slate-800 text-white";
                } else if (isGemini) {
                  providerBadge = "Gemini";
                  badgeColor = "bg-sky-500/15 text-sky-700";
                } else if (isPerplexity) {
                  providerBadge = "Perplexity";
                  badgeColor = "bg-emerald-500/15 text-emerald-700";
                }

                return (
                  <div key={m.model} className="p-3.5 rounded-2xl border border-white/60 bg-neu-base shadow-neu-sm space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{m.model}</span>
                        <span className={cn("rounded-full text-[10px] px-2 py-0.5 font-semibold", badgeColor)}>
                          {providerBadge}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500">{m.requests} calls</span>
                        <span className="font-bold text-slate-800">${m.estimated_cost.toFixed(4)}</span>
                        <span className="text-[11px] font-medium text-slate-400">({m.cost_percentage || 0}%)</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2.5 rounded-full bg-neu-base shadow-neu-inset-sm p-0.5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-neu-accent transition-all duration-300"
                        style={{ width: `${Math.max(m.cost_percentage || 0, 3)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Tokens: {m.total_tokens.toLocaleString()} ({m.prompt_tokens.toLocaleString()} p / {m.completion_tokens.toLocaleString()} c)</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 rounded-2xl shadow-neu-inset-sm">
                No model usage recorded for this timeframe.
              </div>
            )}
          </div>
        </div>

        {/* Daily Velocity & Trends (1 Col) */}
        <div className="rounded-3xl border border-white/60 bg-neu-base p-5 shadow-neu-lg flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-300/40">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Daily Velocity</h2>
              <p className="text-[11px] text-slate-500">Platform daily throughput</p>
            </div>
            <TrendingUp className="w-4 h-4 text-neu-accent" />
          </div>

          <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 p-1 max-h-[340px]">
            {overview && overview.daily_trends.length > 0 ? (
              overview.daily_trends.map((t) => (
                <div key={t.date} className="flex items-center justify-between p-3 rounded-2xl border border-white/60 bg-neu-base shadow-neu-sm text-xs">
                  <div>
                    <span className="font-bold text-slate-800">{t.date}</span>
                    <div className="text-[11px] text-slate-500">{t.requests} requests • {t.tokens.toLocaleString()} tokens</div>
                  </div>
                  <span className="font-bold text-slate-800">
                    ${t.cost.toFixed(4)}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 rounded-2xl shadow-neu-inset-sm">
                No daily telemetry records found.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User-Level Detailed Analytics Table */}
      <div className="rounded-3xl border border-white/60 bg-neu-base p-5 shadow-neu-lg space-y-4">
        {/* Table Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-300/40">
          <div>
            <h2 className="text-sm font-bold text-slate-800">
              User Account Analytics & Consumption Audit
            </h2>
            <p className="text-xs text-slate-500">
              Per-user financial spend and token throughput. Conversations and messages remain encrypted.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search email or name..."
                className="pl-9 pr-3 py-2 rounded-xl border border-white/40 bg-neu-base text-xs shadow-neu-inset-sm focus:outline-none w-48 sm:w-60 text-slate-800 placeholder:text-slate-400"
              />
            </div>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="py-2 px-3 rounded-xl border border-white/60 bg-neu-base text-xs font-semibold shadow-neu-sm focus:outline-none cursor-pointer text-slate-700"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admins Only</option>
              <option value="user">Standard Users</option>
            </select>

            {/* Sort Filter */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="py-2 px-3 rounded-xl border border-white/60 bg-neu-base text-xs font-semibold shadow-neu-sm focus:outline-none cursor-pointer text-slate-700"
            >
              <option value="cost">Highest Spend ($)</option>
              <option value="tokens">Most Tokens</option>
              <option value="requests">Most Invocations</option>
              <option value="recent">Recently Active</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto rounded-2xl shadow-neu-inset-sm max-h-[600px] overflow-y-auto p-1">
          <table className="w-full text-left text-xs min-w-[850px]">
            <thead className="sticky top-0 z-10">
              <tr className="bg-neu-base border-b border-slate-300/50 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-3">User Account</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Invocations</th>
                <th className="py-3 px-3">Tokens Processed</th>
                <th className="py-3 px-3">Estimated Spend</th>
                <th className="py-3 px-3">Top Model</th>
                <th className="py-3 px-3">Chats / Docs</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/30">
              {usersData && usersData.users.length > 0 ? (
                usersData.users.map((u) => {
                  const isAdmin = u.role === "admin";
                  return (
                    <tr key={u.id} className="hover:bg-white/30 transition-colors">
                      {/* User Account */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-neu-base shadow-neu-sm text-neu-accent flex items-center justify-center font-bold text-xs uppercase">
                            {u.email.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{u.full_name || "MasterChat User"}</div>
                            <div className="text-[11px] text-slate-500">{u.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-3 px-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase",
                            isAdmin
                              ? "bg-neu-accent/15 text-neu-accent"
                              : "bg-slate-200/70 text-slate-600"
                          )}
                        >
                          {isAdmin ? <ShieldCheck className="w-2.5 h-2.5" /> : null}
                          <span>{u.role.toUpperCase()}</span>
                        </span>
                      </td>

                      {/* Invocations */}
                      <td className="py-3 px-3 font-semibold text-slate-700">{u.total_requests.toLocaleString()}</td>

                      {/* Tokens */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-800">{u.total_tokens.toLocaleString()}</div>
                        <div className="text-[10px] text-slate-400">
                          {u.prompt_tokens.toLocaleString()}p / {u.completion_tokens.toLocaleString()}c
                        </div>
                      </td>

                      {/* Estimated Cost */}
                      <td className="py-3 px-3 font-bold text-slate-800">
                        ${u.total_estimated_cost.toFixed(4)}
                      </td>

                      {/* Top Model */}
                      <td className="py-3 px-3 text-[11px] text-slate-600">
                        {u.top_model || "—"}
                      </td>

                      {/* Activity Counts */}
                      <td className="py-3 px-3 text-slate-600">
                        <span className="font-semibold text-slate-800">{u.total_conversations}</span> chats •{" "}
                        <span className="font-semibold text-slate-800">{u.total_documents}</span> docs
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleOpenUserDetail(u.id)}
                          className="px-3 py-1.5 rounded-xl border border-white/60 bg-neu-base text-slate-700 hover:text-neu-accent text-[11px] font-semibold shadow-neu-sm active:shadow-neu-inset-sm transition-all cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-slate-400">
                    {isLoadingUsers ? "Loading user telemetry..." : "No user accounts match current search/filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Detail & Audit Modal */}
      <GlassModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="User Telemetry & Usage Audit"
        maxWidth="max-w-2xl"
      >
        {isLoadingDetail || !selectedUserDetail ? (
          <div className="p-8 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-neu-accent" />
            <span className="text-xs font-semibold text-slate-500">
              Retrieving user telemetry audit...
            </span>
          </div>
        ) : (
          <div className="space-y-4">
            {/* User Profile Bar */}
            <div className="flex items-center justify-between p-4 rounded-2xl border border-white/60 bg-neu-base shadow-neu-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-neu-base shadow-neu-inset-sm text-neu-accent flex items-center justify-center font-bold text-sm uppercase">
                  {selectedUserDetail.user.email.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-800">{selectedUserDetail.user.full_name || "MasterChat User"}</div>
                  <div className="text-xs text-slate-500">{selectedUserDetail.user.email}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">ID: {selectedUserDetail.user.id}</div>
                </div>
              </div>

              {/* Role Toggle Button */}
              <button
                onClick={() => handleToggleRole(selectedUserDetail.user.id, selectedUserDetail.user.role)}
                disabled={roleUpdatingId === selectedUserDetail.user.id}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-neu-sm cursor-pointer",
                  selectedUserDetail.user.role === "admin"
                    ? "bg-neu-base text-rose-600 hover:bg-rose-500 hover:text-white"
                    : "bg-neu-accent text-white hover:opacity-95"
                )}
                title="Toggle administrator privileges"
              >
                {selectedUserDetail.user.role === "admin" ? (
                  <>
                    <UserMinus className="w-3.5 h-3.5" />
                    <span>Demote to User</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Promote to Admin</span>
                  </>
                )}
              </button>
            </div>

            {/* Privacy Shield Notice in Modal */}
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-xs text-slate-700 flex items-start gap-2.5 shadow-neu-inset-sm">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>
                <strong className="text-slate-900">Privacy Shield:</strong> User conversations, message contents, and ingested document text are strictly confidential and excluded from administrator inspection.
              </span>
            </div>

            {/* Usage Summary Metric Badges */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl border border-white/60 bg-neu-base shadow-neu-sm">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Total Spend</div>
                <div className="text-base font-bold text-slate-800 mt-0.5">
                  ${selectedUserDetail.user.total_estimated_cost.toFixed(4)}
                </div>
              </div>
              <div className="p-3 rounded-2xl border border-white/60 bg-neu-base shadow-neu-sm">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Total Tokens</div>
                <div className="text-base font-bold text-slate-800 mt-0.5">
                  {selectedUserDetail.user.total_tokens.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-2xl border border-white/60 bg-neu-base shadow-neu-sm">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Invocations</div>
                <div className="text-base font-bold text-slate-800 mt-0.5">
                  {selectedUserDetail.user.total_requests.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Per-Model Breakdown */}
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-600 tracking-wider mb-2 border-b border-slate-300/40 pb-1">
                Model Consumption
              </h3>
              <div className="space-y-2">
                {selectedUserDetail.model_breakdown.map((mb) => (
                  <div key={mb.model} className="flex items-center justify-between p-2.5 rounded-xl border border-white/60 bg-neu-base shadow-neu-sm text-xs">
                    <span className="font-bold text-slate-800">{mb.model}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500">{mb.requests} calls ({mb.total_tokens.toLocaleString()} tokens)</span>
                      <span className="font-bold text-slate-800">${mb.estimated_cost.toFixed(4)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent API Invocations Log (Excludes message texts) */}
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-600 tracking-wider mb-2 border-b border-slate-300/40 pb-1">
                Recent API Invocations
              </h3>
              <div className="max-h-48 overflow-y-auto space-y-2 p-1">
                {selectedUserDetail.recent_logs.length > 0 ? (
                  selectedUserDetail.recent_logs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-2.5 rounded-xl bg-neu-base text-[11px] shadow-neu-inset-sm">
                      <div>
                        <span className="font-bold text-slate-800">{log.model}</span>
                        <span className="text-slate-400 ml-2">{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">{log.total_tokens.toLocaleString()} tok</span>
                        <span className="font-bold text-slate-800">${log.estimated_cost.toFixed(4)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400 rounded-xl shadow-neu-inset-sm">
                    No usage logs available.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </GlassModal>

      {/* Theme Selector Modal */}
      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
      />
      </div>
    </div>
  );
}
