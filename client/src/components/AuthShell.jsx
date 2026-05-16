import { CheckCircle2 } from "lucide-react";
import TeamFlowLogo from "./TeamFlowLogo";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <main className="grid min-h-screen bg-white text-slate-950 lg:grid-cols-[1fr_1.05fr]">
      <section className="hidden border-r border-navy-800 bg-white p-12 text-slate-950 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-bold text-violet-hover shadow-sm">
            <TeamFlowLogo className="h-12 w-12" />
            TeamFlow
          </div>
          <h1 className="max-w-xl text-5xl font-extrabold leading-tight text-slate-950">
            Tasks, people, and deadlines in one <span className="text-violet-cta">calm workspace.</span>
          </h1>
        </div>
        <div className="grid gap-4">
          {["Project admins can invite teammates", "Members update their own work", "Dashboards track progress and overdue tasks"].map((item) => (
            <div key={item} className="flex items-center gap-3 text-slate-800">
              <CheckCircle2 className="text-violet-cta" size={20} />
              {item}
            </div>
          ))}
        </div>
      </section>
      <section className="flex items-center justify-center p-5">
        <div className="panel w-full max-w-md p-6 sm:p-8">
          <div className="mb-8">
            <p className="text-sm font-semibold text-violet-cta">Welcome</p>
            <h2 className="mt-2 text-3xl font-bold">{title}</h2>
            <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
