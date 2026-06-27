import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import api from "../services/api";
import { User } from "../types";

export default function AdminDashboardPage() {
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/admin/pending-registrations");
      setPendingUsers(data.pendingUsers);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to load registrations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchPendingUsers();
  }, []);

  const onAction = async (userId: string, action: "approve" | "reject") => {
    try {
      await api.patch(`/admin/registrations/${userId}`, { action });
      toast.success(`Registration ${action}d`);
      await fetchPendingUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to update registration.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        description="Review alumni registration requests, verify uploaded certificates, and approve or reject alumni access."
      />

      {loading ? (
        <LoadingSpinner label="Loading pending registrations..." />
      ) : (
        <div className="card-surface overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-300">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Batch</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingUsers.map((user) => (
                  <tr key={user._id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                      {user.name}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {user.graduationYear}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                        Pending
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        {user.documents?.[0] ? (
                          <a
                            href={user.documents[0]}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-2xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                          >
                            View Certificate
                          </a>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onAction(user._id || "", "approve")}
                          className="rounded-2xl bg-green-600 px-3 py-2 text-xs font-semibold text-white"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => onAction(user._id || "", "reject")}
                          className="rounded-2xl bg-red-600 px-3 py-2 text-xs font-semibold text-white"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pendingUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-slate-500 dark:text-slate-400"
                    >
                      No pending alumni registrations.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
