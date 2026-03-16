import Link from "next/link";
import { MessageCircle, Copy, CheckCircle, Clock, ExternalLink, Eye, AlertTriangle, GitBranch } from "lucide-react";
import type { Project } from "@/types";
import { formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";

interface Props {
  project: Project;
  onCopyLink: (token: string) => void;
  copiedToken: string | null;
  viewMode?: "grid" | "list";
}

// Get unique reviewers who have left feedback
function getReviewers(project: Project) {
  const seen = new Set<string>();
  const reviewers: string[] = [];
  project.pins.forEach((pin) =>
    pin.comments.forEach((c) => {
      if (!seen.has(c.author) && c.author !== "You" && c.author !== "System") {
        seen.add(c.author);
        reviewers.push(c.author);
      }
    })
  );
  return reviewers.slice(0, 3);
}

const AVATAR_COLORS = [
  "bg-indigo-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-purple-500",
  "bg-sky-500",
];

export default function ProjectCard({ project, onCopyLink, copiedToken, viewMode = "grid" }: Props) {
  const openPins = project.pins.filter((p) => !p.resolved);
  const criticalCount = openPins.filter((p) => p.priority === "critical").length;
  const reviewUrl = `/review/${project.token}`;
  const isCopied = copiedToken === project.token;
  const reviewers = getReviewers(project);

  if (viewMode === "list") {
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-indigo-300 hover:shadow-md transition-all group flex items-center gap-4 px-4 py-3">
        <div className="w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
          <img src={project.imageUrl} alt={project.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-slate-900 truncate text-sm">{project.name}</h3>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${getStatusColor(project.status)}`}>
              {getStatusLabel(project.status)}
            </span>
            {criticalCount > 0 && (
              <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full flex-shrink-0">
                <AlertTriangle className="w-3 h-3" />
                {criticalCount} critical
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(project.createdAt)}</span>
            {project.pins.length > 0 && (
              <span className="flex items-center gap-1">
                <MessageCircle className="w-3 h-3" />
                {openPins.length} open · {project.pins.length} total
              </span>
            )}
            <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{project.viewCount} views</span>
            <span className="flex items-center gap-1"><GitBranch className="w-3 h-3" />v{project.version}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link href={reviewUrl} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
            <ExternalLink className="w-3 h-3" />Open
          </Link>
          <button
            onClick={() => onCopyLink(project.token)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-all ${isCopied ? "border-emerald-300 text-emerald-600 bg-emerald-50" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
          >
            {isCopied ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {isCopied ? "Copied!" : "Copy Link"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-50 transition-all duration-300 group">
      {/* Thumbnail */}
      <div className="relative h-44 bg-slate-100 overflow-hidden">
        <img
          src={project.imageUrl}
          alt={project.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Status + version badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm ${getStatusColor(project.status)}`}>
            {getStatusLabel(project.status)}
          </span>
          <div className="flex items-center gap-1.5">
            {project.versions.length > 1 && (
              <span className="text-xs font-bold bg-black/50 text-white px-2 py-0.5 rounded-full backdrop-blur-sm flex items-center gap-1">
                <GitBranch className="w-2.5 h-2.5" />v{project.version}
              </span>
            )}
            {project.viewCount > 0 && (
              <span className="flex items-center gap-1 text-xs font-medium bg-black/50 text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
                <Eye className="w-3 h-3" />{project.viewCount}
              </span>
            )}
          </div>
        </div>

        {/* Approved overlay */}
        {project.status === "approved" && (
          <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center">
            <div className="bg-white/90 backdrop-blur rounded-full p-3 shadow-xl animate-scale-in-spring">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
          </div>
        )}

        {/* Critical badge */}
        {criticalCount > 0 && (
          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-lg">
            <AlertTriangle className="w-3 h-3" />{criticalCount} critical
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-slate-900 truncate">{project.name}</h3>
        </div>
        {project.description && (
          <p className="text-xs text-slate-400 truncate">{project.description}</p>
        )}

        {/* Reviewer avatars */}
        {reviewers.length > 0 && (
          <div className="flex items-center gap-2 mt-3">
            <div className="flex -space-x-1.5">
              {reviewers.map((r, i) => (
                <div
                  key={r}
                  title={r}
                  className={`w-6 h-6 rounded-full ${AVATAR_COLORS[i % AVATAR_COLORS.length]} border-2 border-white flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0`}
                >
                  {r.charAt(0).toUpperCase()}
                </div>
              ))}
            </div>
            <span className="text-xs text-slate-400">
              {reviewers.length} reviewer{reviewers.length !== 1 ? "s" : ""}
              {openPins.length > 0 && ` · ${openPins.length} open`}
            </span>
          </div>
        )}

        {/* Meta */}
        <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />{formatDate(project.createdAt)}
          </span>
          {project.dueDate && project.status !== "approved" && (
            <span className="flex items-center gap-1 text-amber-600 font-medium">
              <Clock className="w-3.5 h-3.5" />Due {formatDate(project.dueDate)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-4">
          <Link
            href={reviewUrl}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all hover:-translate-y-0.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />Open
          </Link>
          <button
            onClick={() => onCopyLink(project.token)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-xl border transition-all ${
              isCopied
                ? "border-emerald-300 text-emerald-600 bg-emerald-50"
                : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
            }`}
          >
            {isCopied ? <CheckCircle className="w-3.5 h-3.5 animate-pop" /> : <Copy className="w-3.5 h-3.5" />}
            {isCopied ? "Copied!" : "Share"}
          </button>
        </div>
      </div>
    </div>
  );
}
