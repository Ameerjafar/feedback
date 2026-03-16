"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus, Search, FolderOpen, LayoutGrid, List,
  Clock, MessageCircle, CheckCircle2, Eye,
  TrendingUp, Zap, ArrowRight,
} from "lucide-react";
import Header from "@/components/Header";
import ProjectCard from "@/components/ProjectCard";
import { MOCK_PROJECTS } from "@/lib/mock-data";
import { formatDate, formatTime } from "@/lib/utils";
import type { Project } from "@/types";

type StatusFilter = "all" | "pending" | "in-review" | "approved";
type ViewMode = "grid" | "list";

// Reviewer color map — same palette used in canvas
const REVIEWER_COLORS = ["#4f46e5", "#f43f5e", "#f59e0b", "#8b5cf6", "#0284c7"];
function reviewerColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return REVIEWER_COLORS[Math.abs(h) % REVIEWER_COLORS.length];
}

export default function DashboardPage() {
  const [projects] = useState<Project[]>(MOCK_PROJECTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  function copyLink(token: string) {
    const url = `${window.location.origin}/review/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  }

  const filtered = useMemo(() =>
    projects.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    }),
    [projects, search, statusFilter]
  );

  const stats = useMemo(() => ({
    total: projects.length,
    pending: projects.filter((p) => p.status === "pending").length,
    inReview: projects.filter((p) => p.status === "in-review").length,
    approved: projects.filter((p) => p.status === "approved").length,
    totalPins: projects.reduce((acc, p) => acc + p.pins.length, 0),
    openPins: projects.reduce((acc, p) => acc + p.pins.filter((pin) => !pin.resolved).length, 0),
    totalViews: projects.reduce((acc, p) => acc + p.viewCount, 0),
  }), [projects]);

  const recentActivity = useMemo(() => {
    return projects
      .flatMap((p) =>
        p.pins.flatMap((pin) =>
          pin.comments
            .filter((c) => c.author !== "System")
            .map((c) => ({
              id: c.id,
              projectName: p.name,
              projectToken: p.token,
              author: c.author,
              text: c.text,
              time: c.createdAt,
              resolved: pin.resolved,
              pinNum: pin.number,
            }))
        )
      )
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 7);
  }, [projects]);

  const needsAttention = projects.filter(
    (p) => p.status === "in-review" && p.pins.some((pin) => !pin.resolved)
  );

  const STATUS_TABS: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All Projects", count: stats.total },
    { key: "pending", label: "Awaiting", count: stats.pending },
    { key: "in-review", label: "In Review", count: stats.inReview },
    { key: "approved", label: "Approved", count: stats.approved },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8">

        {/* ── Welcome banner ── */}
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 mb-7 text-white relative overflow-hidden animate-fade-up shadow-xl shadow-indigo-200">
          {/* Background decoration */}
          <div className="absolute right-0 top-0 w-64 h-full opacity-10 pointer-events-none">
            <div className="absolute right-8 top-4 w-32 h-32 rounded-full bg-white blur-2xl" />
            <div className="absolute right-0 bottom-0 w-20 h-20 rounded-full bg-white blur-xl" />
          </div>
          <div className="relative flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-bold mb-1">
                {needsAttention.length > 0
                  ? `You have ${needsAttention.length} project${needsAttention.length > 1 ? "s" : ""} waiting for your attention`
                  : "Everything looks good! 🎉"}
              </h1>
              <p className="text-indigo-100 text-sm">
                {stats.openPins > 0
                  ? `${stats.openPins} open feedback pin${stats.openPins !== 1 ? "s" : ""} across ${stats.inReview} active review${stats.inReview !== 1 ? "s" : ""}`
                  : "All feedback resolved. Ready to start a new project?"}
              </p>
              {needsAttention.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {needsAttention.map((p) => (
                    <Link
                      key={p.id}
                      href={`/review/${p.token}`}
                      className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                      {p.name.length > 28 ? p.name.slice(0, 28) + "…" : p.name}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link
              href="/dashboard/new"
              className="flex items-center gap-2 bg-white text-indigo-700 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-all shadow-lg flex-shrink-0 hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              New Project
            </Link>
          </div>
        </div>

        {/* ── Stats row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
          {[
            {
              label: "Total Projects",
              value: stats.total,
              sub: `${stats.inReview} active`,
              icon: <FolderOpen className="w-4 h-4" />,
              iconBg: "bg-slate-100 text-slate-500",
              bar: stats.total > 0 ? 100 : 0,
              barColor: "bg-slate-400",
            },
            {
              label: "Open Feedback",
              value: stats.openPins,
              sub: `${stats.totalPins} total pins`,
              icon: <MessageCircle className="w-4 h-4" />,
              iconBg: "bg-amber-50 text-amber-600",
              bar: stats.totalPins > 0 ? Math.round((stats.openPins / stats.totalPins) * 100) : 0,
              barColor: "bg-amber-400",
            },
            {
              label: "Resolved",
              value: stats.totalPins - stats.openPins,
              sub: stats.totalPins > 0 ? `${Math.round(((stats.totalPins - stats.openPins) / stats.totalPins) * 100)}% resolved` : "0%",
              icon: <CheckCircle2 className="w-4 h-4" />,
              iconBg: "bg-emerald-50 text-emerald-600",
              bar: stats.totalPins > 0 ? Math.round(((stats.totalPins - stats.openPins) / stats.totalPins) * 100) : 0,
              barColor: "bg-emerald-400",
            },
            {
              label: "Client Views",
              value: stats.totalViews,
              sub: "across all projects",
              icon: <Eye className="w-4 h-4" />,
              iconBg: "bg-indigo-50 text-indigo-600",
              bar: Math.min(stats.totalViews * 2, 100),
              barColor: "bg-indigo-400",
            },
          ].map((s, i) => (
            <div
              key={s.label}
              className="bg-white rounded-2xl border border-slate-200 px-4 py-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 animate-fade-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className={`w-8 h-8 ${s.iconBg} rounded-xl flex items-center justify-center mb-3`}>
                {s.icon}
              </div>
              <div className="text-2xl font-black text-slate-900">{s.value}</div>
              <div className="text-xs text-slate-500 mt-0.5 mb-2">{s.label}</div>
              {/* Mini progress bar */}
              <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${s.barColor} rounded-full transition-all duration-700`}
                  style={{ width: `${s.bar}%` }}
                />
              </div>
              <div className="text-xs text-slate-400 mt-1">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* ── Main content ── */}
        <div className="flex gap-6">
          {/* Projects section */}
          <div className="flex-1 min-w-0">

            {/* Search + filter bar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
                />
              </div>
              {/* View toggle */}
              <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 gap-0.5 flex-shrink-0 shadow-sm">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg transition-colors ${viewMode === "grid" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded-lg transition-colors ${viewMode === "list" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Status tabs */}
            <div className="flex gap-1 mb-5 bg-white border border-slate-200 rounded-xl p-1 w-fit shadow-sm">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    statusFilter === tab.key
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                  <span className={`text-xs rounded-full w-5 h-5 flex items-center justify-center font-black ${statusFilter === tab.key ? "bg-white/25 text-white" : "bg-slate-100 text-slate-400"}`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Project grid or list */}
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 border-dashed">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FolderOpen className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-slate-600 font-semibold">No projects found</p>
                <p className="text-sm text-slate-400 mt-1 mb-5">
                  {search || statusFilter !== "all" ? "Try adjusting your filters." : "Create your first project to start collecting feedback."}
                </p>
                {!search && statusFilter === "all" && (
                  <Link
                    href="/dashboard/new"
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                  >
                    <Plus className="w-4 h-4" />
                    Create First Project
                  </Link>
                )}
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {filtered.map((project, i) => (
                  <div key={project.id} className="animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
                    <ProjectCard project={project} onCopyLink={copyLink} copiedToken={copiedToken} viewMode="grid" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {filtered.map((project, i) => (
                  <div key={project.id} className="animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                    <ProjectCard project={project} onCopyLink={copyLink} copiedToken={copiedToken} viewMode="list" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Activity sidebar ── */}
          <aside className="w-72 flex-shrink-0 hidden lg:block">
            <div className="space-y-4 sticky top-20">

              {/* Recent activity */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-indigo-50 rounded-lg flex items-center justify-center">
                      <Zap className="w-3.5 h-3.5 text-indigo-600" />
                    </div>
                    <h2 className="font-bold text-sm text-slate-900">Recent Activity</h2>
                  </div>
                  <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                    {recentActivity.length}
                  </span>
                </div>

                <div className="divide-y divide-slate-50">
                  {recentActivity.length === 0 ? (
                    <div className="p-5 text-center text-sm text-slate-400">No activity yet.</div>
                  ) : (
                    recentActivity.map((a, i) => (
                      <Link
                        key={a.id}
                        href={`/review/${a.projectToken}`}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors group animate-fade-up"
                        style={{ animationDelay: `${i * 40}ms` }}
                      >
                        {/* Color-coded avatar */}
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs font-bold"
                          style={{ backgroundColor: reviewerColor(a.author) }}
                        >
                          {a.author.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-slate-700 leading-snug">
                            <span className="font-semibold">{a.author}</span>
                            {" commented · pin #{a.pinNum}"}
                          </p>
                          <p className="text-xs text-slate-400 truncate mt-0.5 italic">&ldquo;{a.text}&rdquo;</p>
                          <p className="text-xs text-slate-400 mt-1 font-medium group-hover:text-indigo-600 transition-colors">
                            {a.projectName.length > 22 ? a.projectName.slice(0, 22) + "…" : a.projectName}
                          </p>
                        </div>
                        {a.resolved && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        )}
                      </Link>
                    ))
                  )}
                </div>
              </div>

              {/* Quick stats summary */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 bg-indigo-50 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">Overview</h3>
                </div>
                <div className="space-y-2.5">
                  {[
                    { label: "Client views", value: stats.totalViews, icon: <Eye className="w-3 h-3" />, color: "text-indigo-600" },
                    { label: "Feedback pins", value: stats.totalPins, icon: <MessageCircle className="w-3 h-3" />, color: "text-amber-600" },
                    { label: "Approved projects", value: stats.approved, icon: <CheckCircle2 className="w-3 h-3" />, color: "text-emerald-600" },
                  ].map((s) => (
                    <div key={s.label} className="flex items-center justify-between">
                      <span className={`flex items-center gap-1.5 text-xs text-slate-500 ${s.color}`}>
                        {s.icon}
                        {s.label}
                      </span>
                      <span className="text-xs font-bold text-slate-700">{s.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Avg. views per project</span>
                    <span className="font-bold text-slate-700">
                      {stats.total > 0 ? Math.round(stats.totalViews / stats.total) : 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Latest project quick-link */}
              {projects.length > 0 && (
                <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-2xl border border-indigo-200 p-4">
                  <p className="text-xs font-semibold text-indigo-700 mb-1">Latest project</p>
                  <p className="text-sm font-bold text-slate-900 truncate mb-3">
                    {projects[projects.length - 1].name}
                  </p>
                  <div className="flex gap-2">
                    <Link
                      href={`/review/${projects[projects.length - 1].token}`}
                      className="flex-1 text-center text-xs font-semibold bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      Open Review
                    </Link>
                    <button
                      onClick={() => copyLink(projects[projects.length - 1].token)}
                      className="flex-1 text-center text-xs font-semibold border border-indigo-300 text-indigo-700 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
                    >
                      {copiedToken === projects[projects.length - 1].token ? "Copied!" : "Share Link"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
