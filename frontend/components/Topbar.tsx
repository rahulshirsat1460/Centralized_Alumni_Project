import { Bell, Search, UserCircle2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function Topbar() {
  const { user } = useAuth();

  return (
    <div className="mb-6 flex flex-col gap-4 rounded-[28px] border border-white/60 bg-white/80 p-4 shadow-md shadow-blue-100/60 md:flex-row md:items-center md:justify-between dark:border-slate-800 dark:bg-slate-950/80 dark:shadow-none">
      <label className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 md:max-w-md dark:border-slate-700 dark:bg-slate-900">
        <Search size={18} className="text-slate-400" />
        <input
          type="text"
          placeholder="Search alumni, jobs, skills..."
          className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-100"
        />
      </label>
      <div className="flex items-center gap-4 self-end md:self-auto">
        <button
          type="button"
          className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Bell size={18} />
        </button>
        <div className="flex items-center gap-3 rounded-2xl bg-blue-50 px-4 py-2.5 dark:bg-slate-900">
          <UserCircle2 size={22} className="text-blue-600" />
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user?.role?.toUpperCase()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
