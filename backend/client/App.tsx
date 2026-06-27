import { FormEvent, useEffect, useState } from "react";
import { createTask, getOverview, getSession, getTasks, login } from "./api";
import { CreateTaskInput, MonitoringTask, OverviewResponse } from "./types";

const initialForm: CreateTaskInput = {
  name: "",
  chainId: 11155111,
  contractAddress: "",
  expectedEvent: "",
  eventSignature: "",
  checkWindowBlocks: 120
};

const authStorageKey = "chainpulse-admin-token";

const formatDate = (value: string | null) => {
  if (!value) {
    return "Never checked";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
};

const statusTone = (health: MonitoringTask["health"]) => {
  if (health === "critical") {
    return "critical";
  }

  if (health === "attention") {
    return "attention";
  }

  return "healthy";
};

export default function App() {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [tasks, setTasks] = useState<MonitoringTask[]>([]);
  const [form, setForm] = useState<CreateTaskInput>(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState("admin");
  const [adminPassword, setAdminPassword] = useState("");
  const [token, setToken] = useState<string>(() => localStorage.getItem(authStorageKey) ?? "");
  const [authLoading, setAuthLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);

    try {
      const [overviewData, taskData] = await Promise.all([getOverview(), getTasks()]);
      setOverview(overviewData);
      setTasks(taskData.items);
      setError(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData().catch(() => undefined);

    const timer = window.setInterval(() => {
      loadData().catch(() => undefined);
    }, 10000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    getSession(token)
      .then((session) => {
        if (!session.authenticated) {
          localStorage.removeItem(authStorageKey);
          setToken("");
        }
      })
      .catch(() => {
        localStorage.removeItem(authStorageKey);
        setToken("");
      });
  }, [token]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      await createTask(
        {
          ...form,
          chainId: Number(form.chainId),
          checkWindowBlocks: Number(form.checkWindowBlocks),
          eventSignature: form.eventSignature || undefined
        },
        token
      );

      setForm(initialForm);
      await loadData();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Failed to create task");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthLoading(true);

    try {
      const response = await login(adminUsername, adminPassword);
      localStorage.setItem(authStorageKey, response.token);
      setToken(response.token);
      setAdminPassword("");
      setError(null);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Login failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(authStorageKey);
    setToken("");
  };

  return (
    <main className="page-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">ChainPulse Monitor</p>
          <h1>blockchain task monitoring system</h1>
          <p className="hero-copy">
            Track contract-linked workflows, inspect task health, and register new watchers from a
            single dashboard.
          </p>
        </div>

        <div className="hero-panel">
          <p className="panel-label">Monitoring cadence</p>
          <strong>Every 10 seconds</strong>
          <p className="panel-copy">
            The dashboard refreshes automatically and highlights aging task activity.
          </p>
        </div>
      </section>

      {error ? <div className="alert">{error}</div> : null}

      <section className="grid-section">
        <div className="metrics-grid">
          <article className="metric-card">
            <span>Total Tasks</span>
            <strong>{overview?.totals.all ?? 0}</strong>
          </article>
          <article className="metric-card">
            <span>Healthy</span>
            <strong>{overview?.totals.healthy ?? 0}</strong>
          </article>
          <article className="metric-card">
            <span>Attention</span>
            <strong>{overview?.totals.attention ?? 0}</strong>
          </article>
          <article className="metric-card">
            <span>Critical</span>
            <strong>{overview?.totals.critical ?? 0}</strong>
          </article>
        </div>

        <aside className="chain-card">
          <p className="panel-label">Observed chains</p>
          <div className="chain-list">
            {(overview?.chains ?? []).map((chain) => (
              <div className="chain-pill" key={chain.chainId}>
                <span>Chain {chain.chainId}</span>
                <strong>{chain.tasks} tasks</strong>
              </div>
            ))}
          </div>
          <p className="timestamp">
            Last synced {overview ? formatDate(overview.lastUpdatedAt) : "Loading..."}
          </p>
        </aside>
      </section>

      <section className="content-grid">
        <section className="card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Registry</p>
              <h2>Monitored tasks</h2>
            </div>
            <button className="ghost-button" onClick={() => loadData().catch(() => undefined)} type="button">
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="empty-state">Loading task activity...</p>
          ) : tasks.length === 0 ? (
            <p className="empty-state">No tasks registered yet.</p>
          ) : (
            <div className="task-table">
              {tasks.map((task) => (
                <article className="task-row" key={task.id}>
                  <div className="task-main">
                    <div className="task-title-row">
                      <h3>{task.name}</h3>
                      <span className={`badge ${statusTone(task.health)}`}>{task.health}</span>
                    </div>
                    <p className="task-meta">
                      {task.expectedEvent} on chain {task.chainId}
                    </p>
                    <code>{task.contractAddress}</code>
                    <p className="task-note">Signature: {task.eventSignature}</p>
                  </div>

                  <div className="task-stats">
                    <span>Status: {task.status}</span>
                    <span>Checked block: {task.lastCheckedBlock ?? "-"}</span>
                    <span>Event block: {task.lastEventBlock ?? "-"}</span>
                    <span>Updated: {formatDate(task.lastCheckedAt)}</span>
                  </div>

                  <p className="task-note">{task.notes[0]}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="card form-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Admin access</p>
              <h2>{token ? "Create a monitoring task" : "Admin login required"}</h2>
            </div>
          </div>

          {token ? (
            <>
              <div className="session-bar">
                <span>Authenticated as admin</span>
                <button className="ghost-button" onClick={handleLogout} type="button">
                  Logout
                </button>
              </div>

              <form className="task-form" onSubmit={handleSubmit}>
                <label>
                  <span>Task name</span>
                  <input
                    required
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    placeholder="Bridge Settlement Watcher"
                  />
                </label>

                <label>
                  <span>Chain ID</span>
                  <input
                    required
                    type="number"
                    value={form.chainId}
                    onChange={(event) => setForm({ ...form, chainId: Number(event.target.value) })}
                  />
                </label>

                <label>
                  <span>Contract address</span>
                  <input
                    required
                    value={form.contractAddress}
                    onChange={(event) => setForm({ ...form, contractAddress: event.target.value })}
                    placeholder="0x..."
                  />
                </label>

                <label>
                  <span>Expected event name</span>
                  <input
                    required
                    value={form.expectedEvent}
                    onChange={(event) => setForm({ ...form, expectedEvent: event.target.value })}
                    placeholder="TransferFinalized"
                  />
                </label>

                <label>
                  <span>Event signature</span>
                  <input
                    value={form.eventSignature}
                    onChange={(event) => setForm({ ...form, eventSignature: event.target.value })}
                    placeholder="TransferFinalized(address,uint256)"
                  />
                </label>

                <label>
                  <span>Check window blocks</span>
                  <input
                    required
                    type="number"
                    value={form.checkWindowBlocks}
                    onChange={(event) => setForm({ ...form, checkWindowBlocks: Number(event.target.value) })}
                  />
                </label>

                <button className="primary-button" disabled={submitting} type="submit">
                  {submitting ? "Creating..." : "Create task"}
                </button>
              </form>
            </>
          ) : (
            <form className="task-form" onSubmit={handleLogin}>
              <label>
                <span>Admin username</span>
                <input
                  required
                  value={adminUsername}
                  onChange={(event) => setAdminUsername(event.target.value)}
                  placeholder="Enter ADMIN_USERNAME"
                />
              </label>

              <label>
                <span>Admin password</span>
                <input
                  required
                  type="password"
                  value={adminPassword}
                  onChange={(event) => setAdminPassword(event.target.value)}
                  placeholder="Enter ADMIN_PASSWORD"
                />
              </label>

              <button className="primary-button" disabled={authLoading} type="submit">
                {authLoading ? "Signing in..." : "Login"}
              </button>
            </form>
          )}
        </section>
      </section>
    </main>
  );
}
