import { Check, MessageCircle, X } from "lucide-react";
import { Connection } from "../types";
import { useAuth } from "../hooks/useAuth";

export default function ConnectionCard({
  connection,
  onAction,
  onMessage
}: {
  connection: Connection;
  onAction: (id: string, status: "accepted" | "rejected") => void;
  onMessage: (peerId: string) => void;
}) {
  const { user } = useAuth();
  const isReceiver = connection.receiver._id === (user?._id ?? user?.id);
  const peer = isReceiver ? connection.sender : connection.receiver;

  return (
    <div className="card-surface flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-4">
        <img
          src={
            peer.profileImage ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(peer.name)}&background=DBEAFE&color=1D4ED8`
          }
          alt={peer.name}
          className="h-14 w-14 rounded-2xl object-cover"
        />
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{peer.name}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {peer.currentRole || "Professional"} at {peer.company || "Alumni Network"}
          </p>
          <span
            className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              connection.status === "accepted"
                ? "bg-green-100 text-green-700"
                : connection.status === "rejected"
                  ? "bg-red-100 text-red-700"
                  : "bg-amber-100 text-amber-700"
            }`}
          >
            {connection.status}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        {connection.status === "pending" && isReceiver ? (
          <>
            <button
              type="button"
              onClick={() => onAction(connection._id, "accepted")}
              className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Check size={16} />
              Accept
            </button>
            <button
              type="button"
              onClick={() => onAction(connection._id, "rejected")}
              className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <X size={16} />
              Reject
            </button>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => onMessage(peer._id)}
          disabled={connection.status !== "accepted"}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
        >
          <MessageCircle size={16} />
          Message
        </button>
      </div>
    </div>
  );
}
