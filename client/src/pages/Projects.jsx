import { FolderKanban, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ title: "", description: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadProjects() {
    setLoading(true);
    const { data } = await api.get("/api/projects");
    setProjects(data.projects);
    setLoading(false);
  }

  useEffect(() => {
    loadProjects().catch(() => setLoading(false));
  }, []);

  async function createProject(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post("/api/projects", form);
      setForm({ title: "", description: "" });
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create project");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <section className="soft-band h-fit p-5">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-violet-cta/15 p-3 text-violet-cta"><Plus size={20} /></div>
          <div>
            <h2 className="text-xl font-bold">New Project</h2>
            <p className="text-sm text-slate-600">Creators are added as admins.</p>
          </div>
        </div>
        <form className="space-y-4" onSubmit={createProject}>
          <input className="field" placeholder="Project title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <textarea className="field min-h-28 resize-none" placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
          <button className="btn-primary w-full" disabled={saving}>{saving ? "Creating..." : "Create Project"}</button>
        </form>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Projects</h1>
            <p className="mt-2 text-sm text-slate-600">Only projects you belong to are shown.</p>
          </div>
        </div>
        {loading ? (
          <div className="panel p-6 text-slate-600">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="panel p-8 text-center text-slate-600">Create your first project to get started.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => {
              const myRole = project.members.find((member) => member.userId === user?.id)?.role;
              return (
                <Link key={project.id} to={`/projects/${project.id}`} className="creative-card block p-5 hover:border-violet-cta">
                  <div className="mb-5 flex items-start justify-between gap-4 pt-1">
                    <div className="rounded-xl bg-accent-blue/10 p-3 text-accent-blue"><FolderKanban size={22} /></div>
                    <span className="badge border-navy-800 bg-white text-slate-700">{myRole || "MEMBER"}</span>
                  </div>
                  <h2 className="text-xl font-bold">{project.title}</h2>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-600">{project.description || "No description yet."}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-navy-800 pt-4 text-sm text-slate-600">
                    <span>{project.members.length} members</span>
                    <span>{project._count.tasks} tasks</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
