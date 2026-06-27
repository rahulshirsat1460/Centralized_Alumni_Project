import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.18),_transparent_35%),linear-gradient(180deg,_#f8fbff_0%,_#eef4ff_100%)] px-4 py-4 dark:bg-[linear-gradient(180deg,_#020617_0%,_#0f172a_100%)]">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[280px_1fr]">
        <div className="lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
          <Sidebar />
        </div>
        <main className="min-h-[calc(100vh-2rem)] rounded-[32px] border border-white/50 bg-white/40 p-4 backdrop-blur md:p-6 dark:border-slate-800 dark:bg-slate-950/40">
          <Topbar />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
