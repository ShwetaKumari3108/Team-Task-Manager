const statusStyles = {
  TODO: "border-slate-500/40 bg-slate-500/10 text-slate-200",
  IN_PROGRESS: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  DONE: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
};

const priorityStyles = {
  LOW: "border-slate-500/40 bg-slate-500/10 text-slate-700",
  MEDIUM: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  HIGH: "border-red-500/40 bg-red-500/10 text-red-300"
};

export function StatusBadge({ status }) {
  return <span className={`badge ${statusStyles[status]}`}>{status.replace("_", " ")}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge ${priorityStyles[priority]}`}>{priority}</span>;
}
