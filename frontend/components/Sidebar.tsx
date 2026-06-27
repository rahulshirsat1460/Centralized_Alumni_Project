import {
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  MessageCircleMore,
  Network,
  Search,
  ShieldCheck,
  UserRound
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const baseLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/dashboard/alumni", label: "Alumni Directory", icon: Search },
  { to: "/dashboard/jobs", label: "Job Board", icon: BriefcaseBusiness },
  { to: "/dashboard/connections", label: "Connections", icon: Network },
  { to: "/dashboard/messages", label: "Messages", icon: MessageCircleMore },
  { to: "/dashboard/profile", label: "Profile", icon: UserRound }
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  const links =
    user?.role === "admin"
      ? [...baseLinks, { to: "/dashboard/admin", label: "Admin", icon: ShieldCheck }]
      : baseLinks;

  return (
    <aside className="flex h-full w-full flex-col rounded-[28px] border border-blue-100 bg-white/90 p-5 shadow-lg shadow-blue-100/60 dark:border-slate-800 dark:bg-slate-950/80 dark:shadow-none">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-blue-600">Alumni Portal</p>
        <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.name}</p>
      </div>
      <nav className="flex flex-1 flex-col gap-2">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                  : "text-slate-600 hover:bg-blue-50 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-900"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <button
        type="button"
        onClick={logout}
        className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-red-950/40"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}
