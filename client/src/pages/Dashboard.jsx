import { AlertTriangle, CheckCircle2, ClipboardList, Clock3, ListTodo, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../lib/api";

const cards = [
  { key: "totalTasks", label: "Total Tasks", icon: ClipboardList, color: "text-accent-blue" },
  { key: "done", label: "Done", icon: CheckCircle2, color: "text-emerald-400" },
  { key: "inProgress", label: "In Progress", icon: Clock3, color: "text-amber-400" },
  { key: "todo", label: "To Do", icon: ListTodo, color: "text-accent-teal" },
  { key: "overdue", label: "Overdue", icon: AlertTriangle, color: "text-red-400" }
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/projects").then(({ data }) => setProjects(data.projects)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get("/api/dashboard/stats", { params: projectId ? { projectId } : {} })
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, [projectId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-bold text-violet-hover">
            <TrendingUp size={14} />
            Live workspace pulse
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Progress across your assigned project memberships.</p>
        </div>
        <select className="field max-w-xs" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
          <option value="">All projects</option>
          {projects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
        </select>
      </div>

      {loading || !stats ? (
        <div className="panel p-6 text-slate-600">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.key} className="creative-card p-5">
                  <div className="flex items-center justify-between pt-1">
                    <p className="text-sm font-semibold text-slate-600">{card.label}</p>
                    <div className="rounded-xl bg-slate-50 p-2">
                      <Icon className={card.color} size={20} />
                    </div>
                  </div>
                  <p className="mt-4 text-4xl font-extrabold">{stats[card.key]}</p>
                </div>
              );
            })}
          </div>

          <section className="soft-band p-5">
            <div className="mb-5">
              <h2 className="text-xl font-bold">Tasks Per User</h2>
              <p className="text-sm text-slate-600">Assigned task volume grouped by teammate.</p>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.tasksPerUser}>
                  <CartesianGrid stroke="#2D2D44" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="#475569" />
                  <YAxis stroke="#475569" allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "12px", color: "#111827" }} />
                  <Bar dataKey="count" fill="#F97316" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
