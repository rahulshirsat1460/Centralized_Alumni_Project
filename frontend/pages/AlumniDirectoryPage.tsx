import { FormEvent, useEffect, useState } from "react";
import { Users } from "lucide-react";
import toast from "react-hot-toast";
import AlumniCard from "../components/AlumniCard";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import { Connection, User } from "../types";

interface AlumniResponse {
  alumni: User[];
  pagination: {
    page: number;
    pages: number;
    total: number;
  };
}

export default function AlumniDirectoryPage() {
  const { user } = useAuth();
  const [alumni, setAlumni] = useState<User[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    batch: "",
    company: "",
    location: "",
    skills: ""
  });

  const fetchAlumni = async (nextPage = page) => {
    try {
      setLoading(true);
      const [alumniResponse, connectionResponse] = await Promise.all([
        api.get<AlumniResponse>("/alumni", {
          params: {
            ...filters,
            page: nextPage
          }
        }),
        api.get("/connections")
      ]);
      const data = alumniResponse.data;
      setAlumni(data.alumni);
      setPages(data.pagination.pages || 1);
      setConnections(connectionResponse.data.connections);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to load alumni.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAlumni();
  }, [page]);

  const onFilterSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    await fetchAlumni(1);
  };

  const onConnect = async (receiver: string) => {
    try {
      await api.post("/connections", { receiver });
      toast.success("Connection request sent");
      await fetchAlumni(page);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to send request.");
    }
  };

  const getConnectionLabel = (alumniId: string) => {
    const match = connections.find(
      (connection) =>
        connection.sender._id === alumniId || connection.receiver._id === alumniId
    );

    if (!match) {
      return "Connect";
    }

    if (match.status === "accepted") {
      return "Connected";
    }

    if (match.status === "pending") {
      return "Request Pending";
    }

    return "Request Rejected";
  };

  return (
    <div>
      <PageHeader
        title="Alumni Directory"
        description="Search and filter verified alumni profiles by batch, company, location, and skills."
      />

      <form onSubmit={onFilterSubmit} className="card-surface mb-6 grid gap-4 p-5 md:grid-cols-5">
        <input
          className="input-field md:col-span-2"
          placeholder="Search by name, role, or company"
          value={filters.search}
          onChange={(event) => setFilters({ ...filters, search: event.target.value })}
        />
        <input
          className="input-field"
          placeholder="Batch"
          value={filters.batch}
          onChange={(event) => setFilters({ ...filters, batch: event.target.value })}
        />
        <input
          className="input-field"
          placeholder="Company"
          value={filters.company}
          onChange={(event) => setFilters({ ...filters, company: event.target.value })}
        />
        <input
          className="input-field"
          placeholder="Location"
          value={filters.location}
          onChange={(event) => setFilters({ ...filters, location: event.target.value })}
        />
        <input
          className="input-field"
          placeholder="Skills"
          value={filters.skills}
          onChange={(event) => setFilters({ ...filters, skills: event.target.value })}
        />
        <button type="submit" className="primary-button md:col-span-5 md:w-fit">
          Apply Filters
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading alumni directory..." />
      ) : alumni.length === 0 ? (
        <EmptyState
          title="No alumni found"
          description="Try broadening your filters to see more approved alumni profiles."
          icon={<Users size={28} />}
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {alumni.map((item) => (
              <AlumniCard
                key={item._id ?? item.id}
                alumni={item}
                onConnect={onConnect}
                canConnect={user?.role === "student"}
                connectionLabel={getConnectionLabel(item._id ?? item.id ?? "")}
                disabled={getConnectionLabel(item._id ?? item.id ?? "") !== "Connect"}
              />
            ))}
          </div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((value) => value - 1)}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-slate-700"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Page {page} of {pages}
            </span>
            <button
              type="button"
              disabled={page === pages}
              onClick={() => setPage((value) => value + 1)}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-slate-700"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
