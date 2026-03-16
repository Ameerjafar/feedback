export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function generateToken(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

export function getStatusColor(status: string) {
  switch (status) {
    case "approved":
      return "bg-emerald-100 text-emerald-700";
    case "in-review":
      return "bg-amber-100 text-amber-700";
    case "pending":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

export function getStatusLabel(status: string) {
  switch (status) {
    case "approved":
      return "Approved";
    case "in-review":
      return "In Review";
    case "pending":
      return "Awaiting Review";
    default:
      return status;
  }
}
