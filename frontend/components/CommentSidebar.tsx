"use client";

import { useState } from "react";
import {
  CheckCircle,
  Circle,
  MessageCircle,
  Send,
  X,
  AlertTriangle,
  Minus,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import type { Pin, Comment } from "@/types";
import { formatTime, generateId } from "@/lib/utils";

interface Props {
  pins: Pin[];
  selectedPinId: string | null;
  onSelectPin: (id: string | null) => void;
  onAddComment: (pinId: string, comment: Comment) => void;
  onResolvePin: (pinId: string) => void;
  onReopenPin?: (pinId: string) => void;
  authorName: string;
}

type ListFilter = "all" | "open" | "resolved";

const PRIORITY_CONFIG = {
  critical: {
    label: "Critical",
    color: "text-red-600 bg-red-50 border-red-200",
    dot: "bg-red-500",
    icon: <AlertTriangle className="w-3 h-3" />,
  },
  major: {
    label: "Major",
    color: "text-amber-600 bg-amber-50 border-amber-200",
    dot: "bg-amber-500",
    icon: <ChevronRight className="w-3 h-3" />,
  },
  minor: {
    label: "Minor",
    color: "text-sky-600 bg-sky-50 border-sky-200",
    dot: "bg-sky-400",
    icon: <Minus className="w-3 h-3" />,
  },
} as const;

const REACTIONS = ["👍", "❤️", "🔥"];

function PriorityBadge({ priority }: { priority?: "critical" | "major" | "minor" }) {
  if (!priority) return null;
  const cfg = PRIORITY_CONFIG[priority];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded border ${cfg.color}`}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

function ReactionBar({
  reactions,
  onReact,
}: {
  reactions?: Record<string, number>;
  onReact: (emoji: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 mt-1.5">
      {REACTIONS.map((emoji) => {
        const count = reactions?.[emoji] ?? 0;
        return (
          <button
            key={emoji}
            onClick={() => onReact(emoji)}
            className={`flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full border transition-all hover:scale-110 active:scale-95 ${
              count > 0
                ? "bg-indigo-50 border-indigo-200 text-slate-700"
                : "bg-transparent border-slate-100 text-slate-400 hover:border-slate-200 hover:text-slate-600"
            }`}
          >
            <span>{emoji}</span>
            {count > 0 && <span className="font-semibold text-slate-600">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export default function CommentSidebar({
  pins,
  selectedPinId,
  onSelectPin,
  onAddComment,
  onResolvePin,
  onReopenPin,
  authorName,
}: Props) {
  const [draft, setDraft] = useState("");
  const [listFilter, setListFilter] = useState<ListFilter>("all");
  const [reactions, setReactions] = useState<Record<string, Record<string, number>>>(() => {
    const init: Record<string, Record<string, number>> = {};
    pins.forEach((p) =>
      p.comments.forEach((c) => {
        if (c.reactions) init[c.id] = { ...c.reactions };
      })
    );
    return init;
  });

  const selectedPin = pins.find((p) => p.id === selectedPinId);

  function submitComment() {
    if (!draft.trim() || !selectedPinId) return;
    onAddComment(selectedPinId, {
      id: generateId(),
      author: authorName,
      text: draft.trim(),
      createdAt: new Date().toISOString(),
    });
    setDraft("");
  }

  function handleReaction(commentId: string, emoji: string) {
    setReactions((prev) => {
      const existing = prev[commentId] ?? {};
      const current = existing[emoji] ?? 0;
      return {
        ...prev,
        [commentId]: { ...existing, [emoji]: current > 0 ? 0 : current + 1 },
      };
    });
  }

  function handleReopen(pinId: string) {
    if (!onReopenPin) return;
    onReopenPin(pinId);
    // Add a system event comment
    onAddComment(pinId, {
      id: generateId(),
      author: "System",
      text: `↩ Reopened by ${authorName} — this issue needs another look.`,
      createdAt: new Date().toISOString(),
    });
  }

  const filteredPins = pins.filter((p) => {
    if (listFilter === "open") return !p.resolved;
    if (listFilter === "resolved") return p.resolved;
    return true;
  });

  return (
    <div className="w-80 flex-shrink-0 bg-white border-l border-slate-200 flex flex-col h-full">
      {selectedPin ? (
        /* ── Thread view ─────────────────────── */
        <>
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center ${selectedPin.resolved ? "bg-emerald-500" : "bg-indigo-600"}`}>
                {selectedPin.number}
              </span>
              <span className="font-semibold text-sm text-slate-900">Pin #{selectedPin.number}</span>
              {selectedPin.resolved ? (
                <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Resolved
                </span>
              ) : (
                <PriorityBadge priority={selectedPin.priority} />
              )}
            </div>

            <div className="flex items-center gap-1">
              {/* Resolve button — shown when open */}
              {!selectedPin.resolved && (
                <button
                  onClick={() => onResolvePin(selectedPin.id)}
                  className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                  title="Mark resolved"
                >
                  <CheckCircle className="w-4 h-4" />
                </button>
              )}

              {/* Reopen button — shown when resolved */}
              {selectedPin.resolved && onReopenPin && (
                <button
                  onClick={() => handleReopen(selectedPin.id)}
                  className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-md transition-all hover:scale-105 active:scale-95"
                  title="This issue came back — reopen it"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reopen
                </button>
              )}

              <button
                onClick={() => onSelectPin(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Comments */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {selectedPin.comments.length === 0 && (
              <p className="text-sm text-slate-400 text-center mt-10">
                No comments yet. Be the first!
              </p>
            )}
            {selectedPin.comments.map((comment, i) => {
              const isSystem = comment.author === "System";
              return (
                <div key={comment.id} className="space-y-1 animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                  {isSystem ? (
                    /* System event — subtle horizontal rule style */
                    <div className="flex items-center gap-2 py-1">
                      <div className="h-px flex-1 bg-amber-100" />
                      <span className="text-xs text-amber-500 font-medium flex items-center gap-1 flex-shrink-0">
                        <RotateCcw className="w-3 h-3" />
                        {comment.text.replace("↩ ", "")}
                      </span>
                      <div className="h-px flex-1 bg-amber-100" />
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-[9px] font-bold text-indigo-600">
                              {comment.author.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-slate-700">{comment.author}</span>
                        </div>
                        <span className="text-xs text-slate-400 flex-shrink-0">{formatTime(comment.createdAt)}</span>
                      </div>
                      <p className="text-sm text-slate-600 bg-slate-50 rounded-xl px-3 py-2.5 leading-relaxed">
                        {comment.text}
                      </p>
                      <ReactionBar
                        reactions={reactions[comment.id] ?? comment.reactions}
                        onReact={(emoji) => handleReaction(comment.id, emoji)}
                      />
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Comment input — shown when open OR reopened */}
          {!selectedPin.resolved && (
            <div className="p-3 border-t border-slate-200">
              <div className="flex gap-2">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      submitComment();
                    }
                  }}
                  placeholder="Add a comment..."
                  rows={2}
                  className="flex-1 text-sm border border-slate-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-slate-50 placeholder:text-slate-400"
                />
                <button
                  onClick={submitComment}
                  disabled={!draft.trim()}
                  className="self-end p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-35 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-1.5">Enter to send · Shift+Enter for newline</p>
            </div>
          )}
        </>
      ) : (
        /* ── Pin list view ───────────────────── */
        <>
          <div className="px-4 pt-3 pb-0 border-b border-slate-200">
            <h2 className="font-semibold text-sm text-slate-900 flex items-center gap-2 mb-3">
              <MessageCircle className="w-4 h-4 text-indigo-600" />
              Feedback
              <span className="ml-auto text-xs font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">
                {pins.length}
              </span>
            </h2>
            <div className="flex gap-0.5 -mx-1 pb-0">
              {(["all", "open", "resolved"] as ListFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setListFilter(f)}
                  className={`flex-1 text-xs font-semibold py-1.5 rounded-md transition-colors capitalize ${
                    listFilter === f
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredPins.length === 0 && (
              <div className="p-6 text-center">
                <MessageCircle className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">
                  {listFilter === "all"
                    ? "Click anywhere on the image to add feedback."
                    : `No ${listFilter} feedback.`}
                </p>
              </div>
            )}
            {filteredPins.map((pin, i) => (
              <button
                key={pin.id}
                onClick={() => onSelectPin(pin.id)}
                className="w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-100 transition-colors group animate-fade-up"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${
                      pin.resolved ? "bg-emerald-500" : "bg-indigo-600"
                    }`}
                  >
                    {pin.number}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {pin.resolved ? (
                        <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Resolved
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-indigo-600 flex items-center gap-1">
                          <Circle className="w-3.5 h-3.5" />
                          Open
                        </span>
                      )}
                      {!pin.resolved && pin.priority && (
                        <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded border ${PRIORITY_CONFIG[pin.priority].color}`}>
                          {PRIORITY_CONFIG[pin.priority].icon}
                          {PRIORITY_CONFIG[pin.priority].label}
                        </span>
                      )}
                      <span className="text-xs text-slate-400 ml-auto">
                        {pin.comments.length} comment{pin.comments.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    {pin.comments[0] && (
                      <p className="text-xs text-slate-500 truncate mt-1 leading-relaxed">
                        {pin.comments[pin.comments.length - 1].text}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
