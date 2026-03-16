"use client";

import { use, useState, useCallback, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  MessageSquare,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  ThumbsUp,
  X,
  User,
  Sparkles,
  Flag,
  GitBranch,
  Upload,
  Eye,
  EyeOff,
  ChevronRight,
  Clock,
  Bell,
  Copy,
  Check,
  Users,
  AlertTriangle,
  Minus,
} from "lucide-react";
import CommentSidebar from "@/components/CommentSidebar";
import { MOCK_PROJECTS } from "@/lib/mock-data";
import { formatDate, generateId } from "@/lib/utils";
import type { Pin, Comment, ProjectVersion } from "@/types";

const FeedbackCanvas = dynamic(() => import("@/components/FeedbackCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 bg-slate-100 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  ),
});

interface Props {
  params: Promise<{ token: string }>;
}

type ApprovalState = "idle" | "confirming" | "approved";

// Reviewer palette — visually distinct
const REVIEWER_HEX_COLORS = [
  "#4f46e5", // indigo-600
  "#ec4899", // pink-500
  "#f59e0b", // amber-500
  "#8b5cf6", // violet-500
  "#3b82f6", // blue-500
  "#ef4444", // red-500
  "#10b981", // emerald-500
  "#f97316", // orange-500
];

/* ── Name capture modal ──────────────────────── */
function NameModal({ onConfirm, onDismiss }: { onConfirm: (name: string) => void; onDismiss: () => void }) {
  const [name, setName] = useState("");
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl p-7 max-w-sm w-full animate-scale-in-spring">
        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
          <User className="w-6 h-6 text-indigo-600" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 mb-1">Before you pin feedback</h2>
        <p className="text-sm text-slate-500 mb-5">So the designer knows who left the comment.</p>
        <input
          type="text"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && name.trim()) onConfirm(name.trim()); }}
          placeholder="Your name (e.g. Sarah)"
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent mb-4 bg-slate-50"
        />
        <div className="flex gap-2">
          <button onClick={onDismiss} className="flex-1 py-2.5 text-sm text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
            Skip
          </button>
          <button
            onClick={() => onConfirm(name.trim() || "Client")}
            className="flex-1 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
          >
            Start Reviewing
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Merge & Plan new version modal ──────────── */
function MergeModal({
  currentVersion,
  openPins,
  reviewerColors,
  onConfirm,
  onCancel,
}: {
  currentVersion: number;
  openPins: Pin[];
  reviewerColors: Record<string, string>;
  onConfirm: (imageUrl: string, changeNote: string, selectedPinIds: string[]) => void;
  onCancel: () => void;
}) {
  // Group open pins by reviewer (first comment author)
  const byReviewer: Record<string, { pins: Pin[]; color: string }> = {};
  openPins.forEach((pin) => {
    const author = pin.comments[0]?.author || "Unattributed";
    if (!byReviewer[author]) {
      byReviewer[author] = {
        pins: [],
        color: reviewerColors[author] || REVIEWER_HEX_COLORS[0],
      };
    }
    byReviewer[author].pins.push(pin);
  });

  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(openPins.map((p) => p.id))
  );
  const [changeNote, setChangeNote] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function togglePin(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleReviewer(author: string) {
    const ids = byReviewer[author].pins.map((p) => p.id);
    const allSelected = ids.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  }

  function handleFile() {
    const demoUrls = [
      "https://images.unsplash.com/photo-1558655146-d09347e92766?w=1200&q=80",
      "https://images.unsplash.com/photo-1541462608143-22ab12438c5c?w=1200&q=80",
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=1200&q=80",
    ];
    setImageUrl(demoUrls[currentVersion % demoUrls.length]);
  }

  const selectedCount = selectedIds.size;
  const reviewerEntries = Object.entries(byReviewer);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-scale-in-spring">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
              <GitBranch className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Plan v{currentVersion + 1}</h2>
              <p className="text-xs text-slate-400">Choose which feedback you&apos;ll address</p>
            </div>
          </div>
          <button onClick={onCancel} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Reviewer feedback groups */}
          {openPins.length === 0 ? (
            <div className="text-center py-6">
              <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">All feedback is resolved!</p>
              <p className="text-xs text-slate-400 mt-1">You can still upload a new design version.</p>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Reviewer Feedback</p>
                </div>
                <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{selectedCount} of {openPins.length} to fix</span>
              </div>

              <div className="space-y-2">
                {reviewerEntries.map(([author, { pins: rPins, color }]) => {
                  const allSelected = rPins.every((p) => selectedIds.has(p.id));
                  const someSelected = rPins.some((p) => selectedIds.has(p.id));
                  return (
                    <div key={author} className="border border-slate-100 rounded-xl overflow-hidden">
                      {/* Reviewer row */}
                      <button
                        onClick={() => toggleReviewer(author)}
                        className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ backgroundColor: color }}
                        >
                          {author.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <span className="text-sm font-semibold text-slate-800">{author}</span>
                          <span className="text-xs text-slate-400 ml-2">{rPins.length} pin{rPins.length !== 1 ? "s" : ""}</span>
                        </div>
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          allSelected ? "bg-indigo-500 border-indigo-500" : someSelected ? "bg-indigo-100 border-indigo-400" : "border-slate-300"
                        }`}>
                          {allSelected && <Check className="w-3 h-3 text-white" />}
                          {!allSelected && someSelected && <div className="w-2 h-0.5 bg-indigo-500 rounded" />}
                        </div>
                      </button>

                      {/* Pin list */}
                      <div className="divide-y divide-slate-50">
                        {rPins.map((pin) => (
                          <button
                            key={pin.id}
                            onClick={() => togglePin(pin.id)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors text-left"
                          >
                            <div
                              className="w-5 h-5 rounded border-2 flex items-center justify-center transition-all flex-shrink-0"
                              style={{
                                borderColor: selectedIds.has(pin.id) ? color : "#cbd5e1",
                                backgroundColor: selectedIds.has(pin.id) ? color : "transparent",
                              }}
                            >
                              {selectedIds.has(pin.id) && <Check className="w-3 h-3 text-white" />}
                            </div>
                            <div
                              className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0"
                              style={{ backgroundColor: color }}
                            >
                              {pin.number}
                            </div>
                            <span className="flex-1 text-xs text-slate-600 truncate">
                              {pin.comments[pin.comments.length - 1]?.text || "No comments yet"}
                            </span>
                            {pin.priority && (
                              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0 ${
                                pin.priority === "critical" ? "bg-red-50 text-red-600" :
                                pin.priority === "major" ? "bg-amber-50 text-amber-600" :
                                "bg-sky-50 text-sky-600"
                              }`}>
                                {pin.priority === "critical" ? <AlertTriangle className="w-2.5 h-2.5 inline" /> : pin.priority === "minor" ? <Minus className="w-2.5 h-2.5 inline" /> : null}
                                {" "}{pin.priority}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedCount > 0 && (
                <p className="text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2 mt-3">
                  ✓ {selectedCount} issue{selectedCount !== 1 ? "s" : ""} will be marked resolved when v{currentVersion + 1} is created.
                </p>
              )}
            </div>
          )}

          {/* Upload new design */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">New Design</p>
            <div
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                imageUrl ? "border-emerald-400 bg-emerald-50" : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
              }`}
            >
              <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={handleFile} />
              {imageUrl ? (
                <div className="flex items-center justify-center gap-2 text-emerald-600">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-semibold">Design uploaded ✓</span>
                </div>
              ) : (
                <>
                  <Upload className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                  <p className="text-sm font-medium text-slate-500">Upload updated design</p>
                  <p className="text-xs text-slate-400 mt-0.5">PNG, JPG, WebP · click to browse</p>
                </>
              )}
            </div>
          </div>

          {/* Change note */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              What changed? <span className="font-normal text-slate-400 normal-case">(optional)</span>
            </label>
            <input
              type="text"
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              placeholder="e.g. Fixed logo size, adjusted headline type"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button onClick={onCancel} className="flex-1 py-2.5 text-sm text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button
              onClick={() => {
                const url = imageUrl || "https://images.unsplash.com/photo-1558655146-d09347e92766?w=1200&q=80";
                const note = changeNote || (selectedCount > 0 ? `Fixed ${selectedCount} issue${selectedCount !== 1 ? "s" : ""}` : `Version ${currentVersion + 1}`);
                onConfirm(url, note, Array.from(selectedIds));
              }}
              className="flex-1 py-2.5 text-sm font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
              Create v{currentVersion + 1} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Notify client modal (shown after new version created) ── */
function NotifyClientModal({
  projectName,
  newVersionNum,
  reviewUrl,
  clientEmail,
  onClose,
}: {
  projectName: string;
  newVersionNum: number;
  reviewUrl: string;
  clientEmail?: string;
  onClose: () => void;
}) {
  const prevNum = newVersionNum - 1;
  const greeting = clientEmail ? `Hi ${clientEmail.split("@")[0]},` : "Hi there,";
  const defaultMessage = `${greeting}\n\nI've uploaded v${newVersionNum} of "${projectName}" — I've addressed the feedback from v${prevNum}.\n\nPlease review the updated design here:\n${reviewUrl}\n\nLet me know if this looks good or if there's anything else to tweak!`;

  const [message, setMessage] = useState(defaultMessage);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  function copyText(text: string, setCopied: (v: boolean) => void) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl p-7 max-w-md w-full animate-scale-in-spring">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              v{newVersionNum} created! Notify your client.
            </h2>
            <p className="text-xs text-slate-400">
              Send this message so they know to review the update.
            </p>
          </div>
        </div>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={8}
          className="w-full text-sm border border-slate-200 rounded-xl px-3 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 font-mono leading-relaxed mb-4"
        />

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => copyText(message, setCopiedMsg)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold rounded-xl border transition-all ${
              copiedMsg
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50"
            }`}
          >
            {copiedMsg ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedMsg ? "Message Copied!" : "Copy Message"}
          </button>
          <button
            onClick={() => copyText(reviewUrl, setCopiedLink)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold rounded-xl border transition-all ${
              copiedLink
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50"
            }`}
          >
            {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedLink ? "Link Copied!" : "Copy Review Link"}
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 text-sm font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
        >
          Done — Go to v{newVersionNum}
        </button>
      </div>
    </div>
  );
}

/* ── Approval modals ─────────────────────────── */
function ApprovalModal({ projectName, onConfirm, onCancel }: { projectName: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl p-7 max-w-sm w-full animate-scale-in-spring text-center">
        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4 mx-auto">
          <ThumbsUp className="w-7 h-7 text-emerald-600" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 mb-2">Approve this design?</h2>
        <p className="text-sm text-slate-500 mb-6">
          You&apos;re confirming that <strong className="text-slate-700">{projectName}</strong> is approved and ready to move forward.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 text-sm text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-2.5 text-sm font-bold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200">
            Yes, Approve!
          </button>
        </div>
      </div>
    </div>
  );
}

function ApprovalSuccess({ projectName, authorName }: { projectName: string; authorName: string }) {
  return (
    <div className="fixed inset-0 z-50 bg-emerald-600/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(22)].map((_, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 rounded-full animate-confetti-drop"
            style={{
              left: `${5 + (i * 5) % 90}%`,
              top: `${-10 + (i * 13) % 20}%`,
              background: ["#fff", "#fde68a", "#a5f3fc", "#c4b5fd", "#6ee7b7"][i % 5],
              animationDelay: `${i * 0.07}s`,
              animationDuration: `${0.8 + (i % 4) * 0.3}s`,
            }}
          />
        ))}
      </div>
      <div className="text-center animate-scale-in-spring relative">
        <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mb-6 mx-auto">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-4xl font-black text-white mb-3">Approved!</h2>
        <p className="text-emerald-100 text-lg mb-1">
          <strong className="text-white">{authorName}</strong> approved{" "}
          <strong className="text-white">{projectName}</strong>
        </p>
        <p className="text-emerald-200 text-sm">The designer has been notified.</p>
        <Link href="/" className="inline-flex items-center gap-2 mt-8 bg-white text-emerald-700 px-6 py-3 rounded-xl font-semibold hover:bg-emerald-50 transition-colors">
          <CheckCircle className="w-4 h-4" />
          Done
        </Link>
      </div>
    </div>
  );
}

/* ── Version timeline ────────────────────────── */
interface VersionStat {
  id: string;
  resolvedCount: number;
  openCount: number;
}

function VersionTimeline({
  versions,
  versionStats,
  activeId,
  onSelect,
  compareMode,
  onToggleCompare,
}: {
  versions: ProjectVersion[];
  versionStats: VersionStat[];
  activeId: string;
  onSelect: (id: string) => void;
  compareMode: boolean;
  onToggleCompare: () => void;
}) {
  const activeIdx = versions.findIndex((v) => v.id === activeId);
  const hasPrev = activeIdx > 0;
  const latestId = versions[versions.length - 1]?.id;

  return (
    <div className="flex-shrink-0 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-4 overflow-x-auto">

      {/* Timeline dots + connectors */}
      <div className="flex items-center flex-shrink-0">
        {versions.map((v, i) => {
          const isActive = v.id === activeId;
          const isCurrent = v.id === latestId;
          const stat = versionStats[i];

          return (
            <div key={v.id} className="flex items-center">
              {/* Connector + "+X fixed" badge */}
              {i > 0 && (
                <div className="relative flex items-center">
                  <div className={`w-10 h-px transition-colors ${i <= activeIdx ? "bg-indigo-300" : "bg-slate-200"}`} />
                  {stat && stat.resolvedCount > 0 && (
                    <div className="absolute left-1/2 -translate-x-1/2 -translate-y-3.5">
                      <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full whitespace-nowrap shadow-sm">
                        +{stat.resolvedCount} fixed
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Version dot */}
              <button
                onClick={() => onSelect(v.id)}
                title={v.changeNote ?? `Version ${v.number}`}
                className="flex flex-col items-center group relative"
              >
                <div
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all group-hover:scale-110 ${
                    isActive
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-200"
                      : isCurrent
                      ? "border-indigo-400 bg-indigo-50 text-indigo-600"
                      : "border-slate-300 bg-white text-slate-500 hover:border-indigo-300"
                  }`}
                >
                  {v.number}
                </div>
                {stat && stat.openCount > 0 && !isActive && (
                  <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full flex items-center justify-center">
                    <span className="text-[8px] font-black text-white leading-none">{stat.openCount}</span>
                  </div>
                )}
                <div className={`mt-1 text-[10px] font-semibold whitespace-nowrap ${isActive ? "text-indigo-600" : "text-slate-400"}`}>
                  v{v.number}{isCurrent ? " · current" : ""}
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Active version note */}
      <div className="min-w-0 flex-1 pl-1">
        {(() => {
          const active = versions.find((v) => v.id === activeId);
          return active ? (
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-700 truncate">{active.changeNote ?? `Version ${active.number}`}</span>
              <span className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3" />
                {formatDate(active.createdAt)}
              </span>
            </div>
          ) : null;
        })()}
      </div>

      {/* Compare toggle */}
      {hasPrev && (
        <button
          onClick={onToggleCompare}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex-shrink-0 ${
            compareMode
              ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200"
              : "border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600"
          }`}
        >
          {compareMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          Compare v{versions[activeIdx - 1]?.number}
        </button>
      )}

      {/* Jump to latest when viewing old version */}
      {activeId !== latestId && (
        <button
          onClick={() => onSelect(latestId!)}
          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline flex-shrink-0"
        >
          Latest v{versions[versions.length - 1]?.number}
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/* ── New version available banner ────────────── */
function NewVersionBanner({ latestNum, onJump }: { latestNum: number; onJump: () => void }) {
  return (
    <div className="flex-shrink-0 bg-indigo-600 px-4 py-2 flex items-center justify-between gap-3 animate-fade-down">
      <div className="flex items-center gap-2 text-white text-xs font-medium">
        <Bell className="w-3.5 h-3.5 animate-float" />
        <span>
          Version <strong>{latestNum}</strong> is now available with updates from the designer.
        </span>
      </div>
      <button
        onClick={onJump}
        className="flex-shrink-0 flex items-center gap-1 bg-white text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
      >
        Review v{latestNum}
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

/* ── Reviewer legend pill ─────────────────────── */
function ReviewerLegend({ reviewerColors }: { reviewerColors: Record<string, string> }) {
  const entries = Object.entries(reviewerColors);
  if (entries.length === 0) return null;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {entries.map(([author, color]) => (
        <div key={author} className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-2.5 py-1 shadow-sm">
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
          <span className="text-xs font-medium text-slate-600">{author}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Main page ───────────────────────────────── */
export default function ReviewPage({ params }: Props) {
  const { token } = use(params);
  const project = MOCK_PROJECTS.find((p) => p.token === token);

  const [versions, setVersions] = useState<ProjectVersion[]>(project?.versions ?? []);
  const latestVersion = versions[versions.length - 1];

  const [activeVersionId, setActiveVersionId] = useState<string>(latestVersion?.id ?? "");
  const [compareMode, setCompareMode] = useState(false);

  const activeVersion = versions.find((v) => v.id === activeVersionId) ?? latestVersion;
  const activeVersionIdx = versions.findIndex((v) => v.id === activeVersionId);
  const prevVersion = activeVersionIdx > 0 ? versions[activeVersionIdx - 1] : null;
  const isCurrentVersion = activeVersionId === versions[versions.length - 1]?.id;

  // Per-version pin state
  const [versionPins, setVersionPins] = useState<Record<string, Pin[]>>(() => {
    const init: Record<string, Pin[]> = {};
    (project?.versions ?? []).forEach((v) => { init[v.id] = v.pins; });
    return init;
  });

  const activePins = versionPins[activeVersionId] ?? [];
  const ghostPins = compareMode && prevVersion ? (versionPins[prevVersion.id] ?? []) : undefined;

  // Per-version stats for timeline badges
  const versionStats = useMemo<VersionStat[]>(() =>
    versions.map((v) => {
      const pins = versionPins[v.id] ?? v.pins;
      return {
        id: v.id,
        resolvedCount: pins.filter((p) => p.resolved).length,
        openCount: pins.filter((p) => !p.resolved).length,
      };
    }),
    [versions, versionPins]
  );

  // Compute reviewer color map from all pins across all versions
  const reviewerColors = useMemo<Record<string, string>>(() => {
    const seen: Record<string, string> = {};
    let idx = 0;
    versions.forEach((v) => {
      const pins = versionPins[v.id] ?? v.pins;
      pins.forEach((pin) => {
        pin.comments.forEach((c) => {
          if (c.author && c.author !== "You" && c.author !== "System" && !seen[c.author]) {
            seen[c.author] = REVIEWER_HEX_COLORS[idx % REVIEWER_HEX_COLORS.length];
            idx++;
          }
        });
      });
    });
    return seen;
  }, [versions, versionPins]);

  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState("Client");
  const [showNameModal, setShowNameModal] = useState(false);
  const [pendingPin, setPendingPin] = useState<Pin | null>(null);
  const [approvalState, setApprovalState] = useState<ApprovalState>("idle");
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [notifyInfo, setNotifyInfo] = useState<{ newVersionNum: number; reviewUrl: string } | null>(null);

  /* ── Handlers ── */
  const handlePinAdd = useCallback((pin: Pin) => {
    if (authorName === "Client") {
      setPendingPin(pin);
      setShowNameModal(true);
    } else {
      setVersionPins((prev) => ({
        ...prev,
        [activeVersionId]: [...(prev[activeVersionId] ?? []), pin],
      }));
      setSelectedPinId(pin.id);
    }
  }, [authorName, activeVersionId]);

  function handleNameConfirm(name: string) {
    setAuthorName(name);
    setShowNameModal(false);
    if (pendingPin) {
      setVersionPins((prev) => ({
        ...prev,
        [activeVersionId]: [...(prev[activeVersionId] ?? []), pendingPin],
      }));
      setSelectedPinId(pendingPin.id);
      setPendingPin(null);
    }
  }

  function handleNameDismiss() {
    setShowNameModal(false);
    if (pendingPin) {
      setVersionPins((prev) => ({
        ...prev,
        [activeVersionId]: [...(prev[activeVersionId] ?? []), pendingPin],
      }));
      setSelectedPinId(pendingPin.id);
      setPendingPin(null);
    }
  }

  const handlePinSelect = useCallback((id: string) => setSelectedPinId(id), []);
  const handleSelectSidebarPin = useCallback((id: string | null) => setSelectedPinId(id), []);

  const handleAddComment = useCallback((pinId: string, comment: Comment) => {
    setVersionPins((prev) => ({
      ...prev,
      [activeVersionId]: (prev[activeVersionId] ?? []).map((p) =>
        p.id === pinId ? { ...p, comments: [...p.comments, comment] } : p
      ),
    }));
  }, [activeVersionId]);

  const handleResolvePin = useCallback((pinId: string) => {
    setVersionPins((prev) => ({
      ...prev,
      [activeVersionId]: (prev[activeVersionId] ?? []).map((p) =>
        p.id === pinId ? { ...p, resolved: true } : p
      ),
    }));
    setSelectedPinId(null);
  }, [activeVersionId]);

  const handleReopenPin = useCallback((pinId: string) => {
    setVersionPins((prev) => ({
      ...prev,
      [activeVersionId]: (prev[activeVersionId] ?? []).map((p) =>
        p.id === pinId ? { ...p, resolved: false } : p
      ),
    }));
  }, [activeVersionId]);

  function handleVersionSwitch(id: string) {
    setActiveVersionId(id);
    setSelectedPinId(null);
    setCompareMode(false);
  }

  function handleCreateVersion(imageUrl: string, changeNote: string, selectedPinIds: string[]) {
    // Auto-resolve the selected (to-be-fixed) pins in current version
    if (selectedPinIds.length > 0) {
      setVersionPins((prev) => ({
        ...prev,
        [activeVersionId]: (prev[activeVersionId] ?? []).map((p) =>
          selectedPinIds.includes(p.id) ? { ...p, resolved: true } : p
        ),
      }));
    }

    const newVersion: ProjectVersion = {
      id: generateId(),
      number: versions.length + 1,
      imageUrl,
      pins: [],
      createdAt: new Date().toISOString(),
      changeNote,
    };
    setVersions((prev) => [...prev, newVersion]);
    setVersionPins((prev) => ({ ...prev, [newVersion.id]: [] }));
    setShowMergeModal(false);
    setSelectedPinId(null);
    setCompareMode(false);

    const reviewUrl = typeof window !== "undefined"
      ? `${window.location.origin}/review/${token}`
      : `/review/${token}`;
    setNotifyInfo({ newVersionNum: newVersion.number, reviewUrl });
  }

  function handleNotifyClose() {
    if (notifyInfo) {
      setVersions((prev) => {
        const last = prev[prev.length - 1];
        if (last) setActiveVersionId(last.id);
        return prev;
      });
    }
    setNotifyInfo(null);
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-7 h-7 text-red-500" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">Link not found</h1>
        <p className="text-slate-500 text-sm mb-6">This review link doesn&apos;t exist or has expired.</p>
        <Link href="/" className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          <ArrowLeft className="w-4 h-4" />
          Go to FeedbackFlow
        </Link>
      </div>
    );
  }

  const openCount = activePins.filter((p) => !p.resolved).length;
  const resolvedCount = activePins.filter((p) => p.resolved).length;
  const criticalCount = activePins.filter((p) => !p.resolved && p.priority === "critical").length;
  const latestVersionNum = versions[versions.length - 1]?.number ?? 1;

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">

      {/* Modals */}
      {showNameModal && <NameModal onConfirm={handleNameConfirm} onDismiss={handleNameDismiss} />}
      {showMergeModal && (
        <MergeModal
          currentVersion={versions.length}
          openPins={activePins.filter((p) => !p.resolved)}
          reviewerColors={reviewerColors}
          onConfirm={handleCreateVersion}
          onCancel={() => setShowMergeModal(false)}
        />
      )}
      {notifyInfo && (
        <NotifyClientModal
          projectName={project.name}
          newVersionNum={notifyInfo.newVersionNum}
          reviewUrl={notifyInfo.reviewUrl}
          clientEmail={project.clientEmail}
          onClose={handleNotifyClose}
        />
      )}
      {approvalState === "confirming" && (
        <ApprovalModal
          projectName={project.name}
          onConfirm={() => setApprovalState("approved")}
          onCancel={() => setApprovalState("idle")}
        />
      )}
      {approvalState === "approved" && (
        <ApprovalSuccess projectName={project.name} authorName={authorName} />
      )}

      {/* ── Toolbar ── */}
      <header className="flex-shrink-0 bg-white border-b border-slate-200 px-4 h-14 flex items-center gap-3">
        <div className="flex items-center gap-2 font-semibold text-slate-900 flex-shrink-0">
          <div className="w-6 h-6 bg-indigo-600 rounded-md flex items-center justify-center">
            <MessageSquare className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="hidden sm:inline text-sm">FeedbackFlow</span>
        </div>
        <div className="w-px h-5 bg-slate-200 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold text-slate-900 truncate">{project.name}</h1>
          {project.description && (
            <p className="text-xs text-slate-400 truncate hidden sm:block">{project.description}</p>
          )}
        </div>

        {/* Reviewer legend */}
        <div className="hidden md:flex flex-shrink-0">
          <ReviewerLegend reviewerColors={reviewerColors} />
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {criticalCount > 0 && (
            <span className="hidden sm:flex items-center gap-1 text-xs font-semibold bg-red-100 text-red-700 px-2 py-1 rounded-full">
              <Flag className="w-3 h-3" />
              {criticalCount} critical
            </span>
          )}
          {openCount > 0 && (
            <span className="flex items-center gap-1 text-xs font-medium bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              {openCount} open
            </span>
          )}
          {resolvedCount > 0 && (
            <span className="hidden sm:flex items-center gap-1 text-xs font-medium bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
              <CheckCircle className="w-3 h-3" />
              {resolvedCount} resolved
            </span>
          )}
          {isCurrentVersion && (
            <button
              onClick={() => setShowMergeModal(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 text-slate-600 rounded-lg hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
            >
              <GitBranch className="w-3.5 h-3.5" />
              Plan v{versions.length + 1}
            </button>
          )}
          {approvalState === "idle" && isCurrentVersion && (
            <button
              onClick={() => setApprovalState("confirming")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all shadow-md shadow-emerald-200 hover:scale-105 active:scale-95"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              Approve
            </button>
          )}
        </div>
      </header>

      {/* ── Version timeline ── */}
      {versions.length > 0 && (
        <VersionTimeline
          versions={versions}
          versionStats={versionStats}
          activeId={activeVersionId}
          onSelect={handleVersionSwitch}
          compareMode={compareMode}
          onToggleCompare={() => setCompareMode((m) => !m)}
        />
      )}

      {/* New version banner when client is on old version */}
      {!isCurrentVersion && (
        <NewVersionBanner
          latestNum={latestVersionNum}
          onJump={() => handleVersionSwitch(versions[versions.length - 1]!.id)}
        />
      )}

      {/* ── Canvas + sidebar ── */}
      <div className="flex-1 flex overflow-hidden">
        <FeedbackCanvas
          imageUrl={activeVersion?.imageUrl ?? project.imageUrl}
          pins={activePins}
          selectedPinId={selectedPinId}
          onPinAdd={handlePinAdd}
          onPinSelect={handlePinSelect}
          readOnly={!isCurrentVersion}
          reviewerColors={reviewerColors}
          ghostPins={ghostPins}
        />
        <CommentSidebar
          pins={activePins}
          selectedPinId={selectedPinId}
          onSelectPin={handleSelectSidebarPin}
          onAddComment={handleAddComment}
          onResolvePin={handleResolvePin}
          onReopenPin={handleReopenPin}
          authorName={authorName}
        />
      </div>
    </div>
  );
}
