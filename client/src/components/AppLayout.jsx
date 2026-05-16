import { CheckSquare, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import TeamFlowLogo from "./TeamFlowLogo";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: CheckSquare }
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-navy-800 bg-white p-5 text-slate-950 transition lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TeamFlowLogo className="h-14 w-14 shrink-0 drop-shadow-md" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-cta">TeamFlow</p>
              <h1 className="mt-1 text-xl font-bold">Task Manager</h1>
            </div>
          </div>
          <button className="icon-btn lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    isActive ? "bg-violet-cta text-white" : "text-slate-700 hover:bg-orange-50 hover:text-violet-hover"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-navy-800 bg-white p-4">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-slate-600">{user?.email}</p>
          <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-navy-800 px-3 py-2 text-sm text-slate-700 transition hover:border-red-500 hover:text-red-500" onClick={logout}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {open && <button className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} aria-label="Close overlay" />}

      <main className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-navy-800 bg-white/80 px-4 backdrop-blur-xl lg:px-8">
          <button className="icon-btn lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={18} />
          </button>
          <div className="hidden text-sm font-medium text-slate-600 lg:block">Collaborative project planning with focused task ownership.</div>
          <div className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-violet-hover">{user?.name}</div>
        </header>
        <div className="mx-auto max-w-7xl p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
