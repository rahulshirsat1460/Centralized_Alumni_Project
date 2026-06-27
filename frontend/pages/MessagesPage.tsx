import { FormEvent, useEffect, useMemo, useState } from "react";
import { MessageCircleMore } from "lucide-react";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import { ChatMessage, Connection } from "../types";

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  const acceptedConnections = useMemo(
    () => connections.filter((connection) => connection.status === "accepted"),
    [connections]
  );

  const activePeerId =
    searchParams.get("peerId") ||
    (acceptedConnections[0]
      ? acceptedConnections[0].sender._id === (user?._id ?? user?.id)
        ? acceptedConnections[0].receiver._id
        : acceptedConnections[0].sender._id
      : "");

  const activeConnection = acceptedConnections.find((connection) => {
    const peerId =
      connection.sender._id === (user?._id ?? user?.id)
        ? connection.receiver._id
        : connection.sender._id;

    return peerId === activePeerId;
  });

  const activePeer = activeConnection
    ? activeConnection.sender._id === (user?._id ?? user?.id)
      ? activeConnection.receiver
      : activeConnection.sender
    : undefined;

  const loadConnections = async () => {
    const { data } = await api.get("/connections");
    setConnections(data.connections);
  };

  const loadMessages = async (peerId: string) => {
    if (!peerId) {
      setMessages([]);
      return;
    }

    const { data } = await api.get(`/messages/${peerId}`);
    setMessages(data.messages);
  };

  useEffect(() => {
    async function hydrateMessages() {
      try {
        setLoading(true);
        await loadConnections();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Unable to load your connections.");
      } finally {
        setLoading(false);
      }
    }

    void hydrateMessages();
  }, []);

  useEffect(() => {
    if (!activePeerId) {
      return;
    }

    void loadMessages(activePeerId).catch((error: any) => {
      toast.error(error.response?.data?.message || "Unable to load message history.");
    });
  }, [activePeerId]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!activePeerId || !message.trim()) {
      return;
    }

    try {
      setSending(true);
      await api.post(`/messages/${activePeerId}`, { content: message });
      setMessage("");
      await loadMessages(activePeerId);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to send message.");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading messages..." />;
  }

  if (!acceptedConnections.length) {
    return (
      <div>
        <PageHeader
          title="Messages"
          description="Chat becomes available as soon as a connection request is accepted."
        />
        <EmptyState
          title="No accepted connections yet"
          description="Accept or receive an accepted connection to start a one-to-one chat."
          icon={<MessageCircleMore size={28} />}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Messages"
        description="Chat one-to-one with your accepted student or alumni connections."
      />

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <div className="card-surface p-4">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Connected People
          </h2>
          <div className="space-y-3">
            {acceptedConnections.map((connection) => {
              const peer =
                connection.sender._id === (user?._id ?? user?.id)
                  ? connection.receiver
                  : connection.sender;

              return (
                <button
                  key={connection._id}
                  type="button"
                  onClick={() => setSearchParams({ peerId: peer._id })}
                  className={`flex w-full items-center gap-3 rounded-3xl px-4 py-3 text-left transition ${
                    activePeerId === peer._id
                      ? "bg-blue-600 text-white"
                      : "bg-slate-50 text-slate-700 hover:bg-blue-50 dark:bg-slate-900 dark:text-slate-200"
                  }`}
                >
                  <img
                    src={
                      peer.profileImage ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(peer.name)}&background=DBEAFE&color=1D4ED8`
                    }
                    alt={peer.name}
                    className="h-11 w-11 rounded-2xl object-cover"
                  />
                  <div>
                    <p className="font-semibold">{peer.name}</p>
                    <p className="text-xs opacity-80">{peer.currentRole || "Connection"}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card-surface flex min-h-[520px] flex-col p-4">
          <div className="border-b border-slate-200 px-2 pb-4 dark:border-slate-800">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              {activePeer?.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {activePeer?.currentRole || "Connection"}
              {activePeer?.company ? ` at ${activePeer.company}` : ""}
            </p>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-2 py-4">
            {messages.length ? (
              messages.map((chatMessage) => {
                const isOwnMessage = chatMessage.sender._id === (user?._id ?? user?.id);

                return (
                  <div
                    key={chatMessage._id}
                    className={`max-w-[78%] rounded-3xl px-4 py-3 text-sm leading-6 ${
                      isOwnMessage
                        ? "ml-auto bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    }`}
                  >
                    <p>{chatMessage.content}</p>
                    <p className={`mt-2 text-[11px] ${isOwnMessage ? "text-blue-100" : "text-slate-400"}`}>
                      {new Date(chatMessage.createdAt).toLocaleString()}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="flex h-full items-center justify-center">
                <EmptyState
                  title="No messages yet"
                  description="Start the conversation with a quick introduction."
                  icon={<MessageCircleMore size={24} />}
                />
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="mt-4 flex gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <input
              className="input-field flex-1"
              placeholder="Write your message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
            <button type="submit" className="primary-button" disabled={sending}>
              {sending ? "Sending..." : "Send"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
