import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  MessageCircleMore,
  Network,
  Search
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState([
    { title: "Active Alumni", value: "0", icon: <Search size={18} /> },
    { title: "Open Jobs", value: "0", icon: <BriefcaseBusiness size={18} /> },
    { title: "Connections", value: "0", icon: <Network size={18} /> },
    { title: "Messages Ready", value: "0", icon: <MessageCircleMore size={18} /> }
  ]);

  useEffect(() => {
    async function loadDashboard() {
      const [alumniResponse, jobResponse, connectionResponse] = await Promise.all([
        api.get("/alumni", { params: { page: 1, limit: 100 } }),
        api.get("/jobs"),
        api.get("/connections")
      ]);

      const acceptedConnections = connectionResponse.data.connections.filter(
        (connection: { status: string }) => connection.status === "accepted"
      );

      setStats([
        {
          title: "Active Alumni",
          value: String(alumniResponse.data.pagination.total ?? alumniResponse.data.alumni.length),
          icon: <Search size={18} />
        },
        {
          title: "Open Jobs",
          value: String(jobResponse.data.jobs.length),
          icon: <BriefcaseBusiness size={18} />
        },
        {
          title: "Connections",
          value: String(connectionResponse.data.connections.length),
          icon: <Network size={18} />
        },
        {
          title: "Messages Ready",
          value: String(acceptedConnections.length),
          icon: <MessageCircleMore size={18} />
        }
      ]);
    }

    void loadDashboard();
  }, []);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Track your community activity, outreach, and professional opportunities in one place."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.title} className="card-surface p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-2xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/10">
                {stat.icon}
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                Live
              </span>
            </div>
            <p className="mt-5 text-3xl font-semibold text-slate-900 dark:text-white">
              {stat.value}
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{stat.title}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card-surface p-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Welcome, {user?.name}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Use the Alumni Directory to discover mentors, browse the Job Board for
            referrals, and build your professional network through connection requests.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {["Find alumni", "Explore jobs", "Grow connections", "Start conversations"].map((item) => (
              <div
                key={item}
                className="rounded-3xl bg-slate-50 p-4 text-sm font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="card-surface p-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Portal Sections
          </h2>
          <div className="mt-5 rounded-3xl bg-blue-600 p-5 text-white">
            <p className="text-sm text-blue-100">Role</p>
            <p className="mt-2 text-2xl font-semibold capitalize">{user?.role}</p>
          </div>
          {["Connections", "Messages", "Jobs", "Profiles"].map((section) => (
            <div key={section} className="mt-4 rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">{section}</p>
              <p className="mt-2 font-medium text-slate-900 dark:text-white">
                Ready from the left navigation
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
