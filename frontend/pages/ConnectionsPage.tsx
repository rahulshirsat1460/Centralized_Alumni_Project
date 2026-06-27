import { useEffect, useState } from "react";
import { Network } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ConnectionCard from "../components/ConnectionCard";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import api from "../services/api";
import { Connection } from "../types";

export default function ConnectionsPage() {
  const navigate = useNavigate();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConnections = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/connections");
      setConnections(data.connections);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to load connections.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchConnections();
  }, []);

  const onAction = async (id: string, status: "accepted" | "rejected") => {
    try {
      await api.patch(`/connections/${id}`, { status });
      toast.success(`Request ${status}`);
      await fetchConnections();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to update connection.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Connections"
        description="Review your network, incoming requests, and connection activity."
      />

      {loading ? (
        <LoadingSpinner label="Loading connections..." />
      ) : connections.length === 0 ? (
        <EmptyState
          title="No connections yet"
          description="Send connection requests from the alumni directory to start networking."
          icon={<Network size={28} />}
        />
      ) : (
        <div className="grid gap-4">
          {connections.map((connection) => (
            <ConnectionCard
              key={connection._id}
              connection={connection}
              onAction={onAction}
              onMessage={(peerId) => navigate(`/dashboard/messages?peerId=${peerId}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
