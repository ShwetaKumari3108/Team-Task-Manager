import { Calendar, Plus, Search, Trash2, UserPlus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Modal from "../components/Modal";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";

const emptyTask = {
  title: "",
  description: "",
  dueDate: "",
  priority: "MEDIUM",
  status: "TODO",
  assignedTo: ""
};

function toDateInput(value) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

function toIsoDate(value) {
  return value ? new Date(`${value}T00:00:00.000Z`).toISOString() : null;
}

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [myRole, setMyRole] = useState("MEMBER");
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ status: "", priority: "", assignee: "", search: "" });
  const [memberEmail, setMemberEmail] = useState("");
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [selectedTask, setSelectedTask] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const isAdmin = myRole === "ADMIN";
  const members = project?.members || [];

  const overdueCount = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return tasks.filter((task) => task.status !== "DONE" && task.dueDate && new Date(task.dueDate) < now).length;
  }, [tasks]);

  async function loadProject() {
    const { data } = await api.get(`/api/projects/${id}`);
    setProject(data.project);
    setMyRole(data.myRole);
  }

  async function loadTasks() {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    const { data } = await api.get(`/api/projects/${id}/tasks`, { params });
    setTasks(data.tasks);
  }

  useEffect(() => {
    setLoading(true);
    Promise.all([loadProject(), loadTasks()]).catch((err) => setError(err.response?.data?.message || "Could not load project")).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    loadTasks().catch(() => {});
  }, [filters.status, filters.priority, filters.assignee]);

  async function addMember(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post(`/api/projects/${id}/members`, { email: memberEmail });
      setMemberEmail("");
      await loadProject();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add member");
    }
  }

  async function removeMember(userId) {
    setError("");
    try {
      await api.delete(`/api/projects/${id}/members/${userId}`);
      await Promise.all([loadProject(), loadTasks()]);
    } catch (err) {
      setError(err.response?.data?.message || "Could not remove member");
    }
  }

  async function createTask(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post(`/api/projects/${id}/tasks`, {
        ...taskForm,
        assignedTo: taskForm.assignedTo || null,
        dueDate: toIsoDate(taskForm.dueDate)
      });
      setTaskForm(emptyTask);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create task");
    }
  }

  async function updateTask(taskId, payload) {
    setError("");
    try {
      await api.patch(`/api/tasks/${taskId}`, payload);
      await loadTasks();
      setSelectedTask(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update task");
    }
  }

  async function deleteTask(taskId) {
    setError("");
    try {
      await api.delete(`/api/tasks/${taskId}`);
      await loadTasks();
      setSelectedTask(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task");
    }
  }

  function runSearch(event) {
    event.preventDefault();
    loadTasks().catch(() => {});
  }

  if (loading) {
    return <div className="panel p-6 text-slate-600">Loading project...</div>;
  }

  if (!project) {
    return <div className="panel p-6 text-red-300">{error || "Project not found"}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-extrabold tracking-tight">{project.title}</h1>
            <span className="badge border-violet-cta/40 bg-violet-cta/10 text-violet-200">{myRole}</span>
            {overdueCount > 0 && <span className="badge border-red-500/40 bg-red-500/10 text-red-300">{overdueCount} overdue</span>}
          </div>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">{project.description || "No project description yet."}</p>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <aside className="space-y-6">
          <section className="soft-band p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Members</h2>
              <span className="text-sm text-slate-600">{members.length}</span>
            </div>
            {isAdmin && (
              <form className="mb-4 flex gap-2" onSubmit={addMember}>
                <input className="field" type="email" placeholder="Invite by email" value={memberEmail} onChange={(event) => setMemberEmail(event.target.value)} required />
                <button className="icon-btn" aria-label="Add member"><UserPlus size={18} /></button>
              </form>
            )}
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between gap-3 rounded-xl border border-navy-800 bg-white p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{member.user.name}</p>
                    <p className="truncate text-xs text-slate-600">{member.user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600">{member.role}</span>
                    {isAdmin && member.userId !== project.createdBy && (
                      <button className="text-red-300 hover:text-red-200" onClick={() => removeMember(member.userId)} aria-label="Remove member">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {isAdmin && (
            <section className="soft-band p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-xl bg-violet-cta/15 p-3 text-violet-cta"><Plus size={18} /></div>
                <h2 className="text-lg font-bold">Create Task</h2>
              </div>
              <form className="space-y-3" onSubmit={createTask}>
                <input className="field" placeholder="Task title" value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} required />
                <textarea className="field min-h-24 resize-none" placeholder="Description" value={taskForm.description} onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })} />
                <input className="field" type="date" value={taskForm.dueDate} onChange={(event) => setTaskForm({ ...taskForm, dueDate: event.target.value })} />
                <select className="field" value={taskForm.priority} onChange={(event) => setTaskForm({ ...taskForm, priority: event.target.value })}>
                  <option value="LOW">Low priority</option>
                  <option value="MEDIUM">Medium priority</option>
                  <option value="HIGH">High priority</option>
                </select>
                <select className="field" value={taskForm.assignedTo} onChange={(event) => setTaskForm({ ...taskForm, assignedTo: event.target.value })}>
                  <option value="">Unassigned</option>
                  {members.map((member) => <option key={member.userId} value={member.userId}>{member.user.name}</option>)}
                </select>
                <button className="btn-primary w-full">Create Task</button>
              </form>
            </section>
          )}
        </aside>

        <section className="space-y-4">
          <div className="soft-band p-4">
            <form className="grid gap-3 md:grid-cols-[1fr_150px_150px_180px_auto]" onSubmit={runSearch}>
              <label className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                <input className="field pl-10" placeholder="Search tasks" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
              </label>
              <select className="field" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
                <option value="">All status</option>
                <option value="TODO">To do</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="DONE">Done</option>
              </select>
              <select className="field" value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}>
                <option value="">All priority</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
              <select className="field" value={filters.assignee} onChange={(event) => setFilters({ ...filters, assignee: event.target.value })}>
                <option value="">All assignees</option>
                {members.map((member) => <option key={member.userId} value={member.userId}>{member.user.name}</option>)}
              </select>
              <button className="btn-secondary">Search</button>
            </form>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {["TODO", "IN_PROGRESS", "DONE"].map((status) => (
              <div key={status} className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-navy-800 bg-white px-4 py-3 shadow-sm">
                  <StatusBadge status={status} />
                  <span className="text-sm font-semibold text-accent-teal">{tasks.filter((task) => task.status === status).length}</span>
                </div>
                {tasks.filter((task) => task.status === status).map((task) => {
                  const canEdit = isAdmin || task.assignedTo === user?.id;
                  return (
                    <article key={task.id} className="creative-card cursor-pointer p-4 hover:border-violet-cta" onClick={() => setSelectedTask(task)}>
                      <div className="mb-3 flex flex-wrap gap-2 pt-1">
                        <PriorityBadge priority={task.priority} />
                        {task.dueDate && (
                          <span className="badge border-navy-800 bg-white text-slate-700">
                            <Calendar size={13} className="mr-1" />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold">{task.title}</h3>
                      <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-600">{task.description || "No description."}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-navy-800 pt-3 text-xs text-slate-600">
                        <span>{task.assignee?.name || "Unassigned"}</span>
                        {canEdit && <span className="text-violet-cta">Editable</span>}
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      </div>

      {selectedTask && (
        <TaskModal
          task={selectedTask}
          members={members}
          isAdmin={isAdmin}
          canUpdateStatus={isAdmin || selectedTask.assignedTo === user?.id}
          onClose={() => setSelectedTask(null)}
          onUpdate={updateTask}
          onDelete={deleteTask}
        />
      )}
    </div>
  );
}

function TaskModal({ task, members, isAdmin, canUpdateStatus, onClose, onUpdate, onDelete }) {
  const [form, setForm] = useState({
    title: task.title,
    description: task.description || "",
    dueDate: toDateInput(task.dueDate),
    priority: task.priority,
    status: task.status,
    assignedTo: task.assignedTo || ""
  });

  function submit(event) {
    event.preventDefault();
    const payload = isAdmin
      ? { ...form, assignedTo: form.assignedTo || null, dueDate: toIsoDate(form.dueDate) }
      : { status: form.status };
    onUpdate(task.id, payload);
  }

  return (
    <Modal title="Task Detail" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <input className="field" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} disabled={!isAdmin} />
        <textarea className="field min-h-32 resize-none" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} disabled={!isAdmin} />
        <div className="grid gap-3 md:grid-cols-2">
          <input className="field" type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} disabled={!isAdmin} />
          <select className="field" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })} disabled={!isAdmin}>
            <option value="LOW">Low priority</option>
            <option value="MEDIUM">Medium priority</option>
            <option value="HIGH">High priority</option>
          </select>
          <select className="field" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} disabled={!canUpdateStatus}>
            <option value="TODO">To do</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="DONE">Done</option>
          </select>
          <select className="field" value={form.assignedTo} onChange={(event) => setForm({ ...form, assignedTo: event.target.value })} disabled={!isAdmin}>
            <option value="">Unassigned</option>
            {members.map((member) => <option key={member.userId} value={member.userId}>{member.user.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {isAdmin && (
            <button type="button" className="btn-secondary border-red-500/40 text-red-300 hover:border-red-400" onClick={() => onDelete(task.id)}>
              <Trash2 size={17} />
              Delete
            </button>
          )}
          <div className="flex gap-3 sm:ml-auto">
            <button type="button" className="btn-secondary flex-1 sm:flex-none" onClick={onClose}>Cancel</button>
            <button className="btn-primary flex-1 sm:flex-none" disabled={!canUpdateStatus}>Save</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
