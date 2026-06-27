import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";

const gmailPattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "student"
  });
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (form.role !== "admin" && !gmailPattern.test(form.email)) {
      toast.error("Please use a valid Gmail address.");
      return;
    }

    try {
      setSubmitting(true);
      await login(form);
      navigate((location.state as { from?: string } | null)?.from || "/dashboard");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to login.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <form onSubmit={onSubmit} className="auth-card">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">
            Welcome Back
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">
            Login to your portal
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Access alumni mentoring, job referrals, and community connections.
          </p>
        </div>

        <div className="space-y-5">
          <label className="form-field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="example@gmail.com"
              required
            />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Enter your password"
              required
            />
          </label>
          <label className="form-field">
            <span>Role</span>
            <select
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
            >
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>

        <button type="submit" className="primary-button" disabled={submitting}>
          {submitting ? "Signing in..." : "Login"}
        </button>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Need a new student or alumni account?{" "}
          <Link to="/register" className="font-semibold text-blue-600">
            Register here
          </Link>
        </p>
      </form>
    </div>
  );
}
