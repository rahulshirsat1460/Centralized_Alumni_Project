import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

const gmailPattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role: "student",
    name: "",
    email: "",
    graduationYear: "",
    password: ""
  });
  const [document, setDocument] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!gmailPattern.test(form.email)) {
      toast.error("Please use a valid Gmail address.");
      return;
    }

    const formData = new FormData();
    formData.append("role", form.role);
    formData.append("name", form.name);
    formData.append("email", form.email);
    if (form.graduationYear) {
      formData.append("graduationYear", form.graduationYear);
    }
    formData.append("password", form.password);
    if (document && form.role === "alumni") {
      formData.append("document", document);
    }

    try {
      setSubmitting(true);
      await api.post("/auth/register", formData);
      toast.success(
        form.role === "alumni"
          ? "Registration submitted for approval."
          : "Student account created successfully."
      );
      navigate("/login");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <form onSubmit={onSubmit} className="auth-card">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">
            Create Account
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">
            Join the alumni portal
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign up as a student or alumni using any valid Gmail address. Alumni accounts are
            approved by admin after certificate verification.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="form-field md:col-span-2">
            <span>Register as</span>
            <select
              value={form.role}
              onChange={(event) =>
                setForm({
                  ...form,
                  role: event.target.value,
                  graduationYear: event.target.value === "student" ? "" : form.graduationYear
                })
              }
            >
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
            </select>
          </label>
          <label className="form-field md:col-span-2">
            <span>Name</span>
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Enter your full name"
              required
            />
          </label>
          <label className="form-field md:col-span-2">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="example@gmail.com"
              required
            />
          </label>
          {form.role === "alumni" ? (
            <label className="form-field">
              <span>Graduation Year</span>
              <input
                type="number"
                value={form.graduationYear}
                onChange={(event) => setForm({ ...form, graduationYear: event.target.value })}
                placeholder="2020"
                required
              />
            </label>
          ) : null}
          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Create a secure password"
              required
            />
          </label>
          {form.role === "alumni" ? (
            <label className="form-field md:col-span-2">
              <span>Upload ID or Certificate</span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                required
                onChange={(event) => setDocument(event.target.files?.[0] ?? null)}
              />
            </label>
          ) : null}
        </div>

        <button type="submit" className="primary-button" disabled={submitting}>
          {submitting ? "Creating account..." : "Create Account"}
        </button>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-blue-600">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
