import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    graduationYear: "",
    company: "",
    currentRole: "",
    experience: "",
    location: "",
    education: "",
    bio: "",
    skills: ""
  });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data } = await api.get("/profile");
        setUser(data.user);
        setForm({
          name: data.user.name || "",
          graduationYear: String(data.user.graduationYear || ""),
          company: data.user.company || "",
          currentRole: data.user.currentRole || "",
          experience: data.user.experience || "",
          location: data.user.location || "",
          education: data.user.education || "",
          bio: data.user.bio || "",
          skills: (data.user.skills || []).join(", ")
        });
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      setSaving(true);
      const { data } = await api.put("/profile", form);
      setUser(data.user);
      toast.success("Profile updated successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const onImageUpload = async (file: File | null) => {
    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      const { data } = await api.post("/profile/image", formData);
      setUser(data.user);
      toast.success("Profile image updated");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to upload image.");
    }
  };

  const onPasswordSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    try {
      setChangingPassword(true);
      await api.put("/profile/password", {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      toast.success("Password changed successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to change password.");
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading profile..." />;
  }

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Manage your personal details, education, company details, and uploaded files."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="card-surface p-6">
          <div className="flex flex-col items-center text-center">
            <img
              src={
                user?.profileImage ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "User")}&background=DBEAFE&color=1D4ED8`
              }
              alt={user?.name}
              className="h-28 w-28 rounded-[28px] object-cover"
            />
            <h2 className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white">
              {user?.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <label className="mt-5 cursor-pointer rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
              Upload profile picture
              <input
                type="file"
                accept=".png,.jpg,.jpeg"
                className="hidden"
                onChange={(event) => void onImageUpload(event.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div className="mt-8 space-y-4">
            <div className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Skills</p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                {user?.skills?.join(", ") || "Add your skills to help students discover you."}
              </p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Documents</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {user?.documents?.length ? (
                  user.documents.map((doc) => (
                    <a
                      key={doc}
                      href={doc}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                    >
                      View Document
                    </a>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No documents uploaded.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <form onSubmit={onSubmit} className="card-surface grid gap-4 p-6">
            <div className="grid gap-4 md:grid-cols-2">
              <input
                className="input-field"
                placeholder="Name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
              <input
                className="input-field"
                placeholder="Graduation year"
                value={form.graduationYear}
                onChange={(event) => setForm({ ...form, graduationYear: event.target.value })}
              />
              <input
                className="input-field"
                placeholder="Company"
                value={form.company}
                onChange={(event) => setForm({ ...form, company: event.target.value })}
              />
              <input
                className="input-field"
                placeholder="Current role"
                value={form.currentRole}
                onChange={(event) => setForm({ ...form, currentRole: event.target.value })}
              />
              <input
                className="input-field"
                placeholder="Experience"
                value={form.experience}
                onChange={(event) => setForm({ ...form, experience: event.target.value })}
              />
              <input
                className="input-field"
                placeholder="Location"
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
              />
              <input
                className="input-field"
                placeholder="Education"
                value={form.education}
                onChange={(event) => setForm({ ...form, education: event.target.value })}
              />
            </div>
            <textarea
              className="input-field min-h-32"
              placeholder="Short bio"
              value={form.bio}
              onChange={(event) => setForm({ ...form, bio: event.target.value })}
            />
            <input
              className="input-field"
              placeholder="Skills (comma separated)"
              value={form.skills}
              onChange={(event) => setForm({ ...form, skills: event.target.value })}
            />
            <button type="submit" className="primary-button w-fit" disabled={saving}>
              {saving ? "Saving..." : "Edit Profile"}
            </button>
          </form>

          <form onSubmit={onPasswordSubmit} className="card-surface grid gap-4 p-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Change Password
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Confirm your current password before setting a new one.
              </p>
            </div>
            <input
              type="password"
              className="input-field"
              placeholder="Current password"
              value={passwordForm.oldPassword}
              onChange={(event) =>
                setPasswordForm({ ...passwordForm, oldPassword: event.target.value })
              }
              required
            />
            <input
              type="password"
              className="input-field"
              placeholder="New password"
              value={passwordForm.newPassword}
              onChange={(event) =>
                setPasswordForm({ ...passwordForm, newPassword: event.target.value })
              }
              required
            />
            <input
              type="password"
              className="input-field"
              placeholder="Confirm new password"
              value={passwordForm.confirmPassword}
              onChange={(event) =>
                setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })
              }
              required
            />
            <button
              type="submit"
              className="primary-button w-fit"
              disabled={changingPassword}
            >
              {changingPassword ? "Updating..." : "Change Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
