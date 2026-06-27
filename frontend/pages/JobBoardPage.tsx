import { FormEvent, useEffect, useState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import toast from "react-hot-toast";
import EmptyState from "../components/EmptyState";
import JobCard from "../components/JobCard";
import LoadingSpinner from "../components/LoadingSpinner";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import { Job, JobApplication } from "../types";

interface JobsResponse {
  jobs: Job[];
}

interface ApplicationsResponse {
  applications: JobApplication[];
}

export default function JobBoardPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    requiredSkills: "",
    description: ""
  });
  const [applyForm, setApplyForm] = useState({
    jobId: "",
    coverLetter: "",
    resume: null as File | null
  });
  const [submittingApplication, setSubmittingApplication] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [jobApplications, setJobApplications] = useState<Record<string, JobApplication[]>>({});

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { data } = await api.get<JobsResponse>("/jobs");
      setJobs(data.jobs);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchJobs();
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await api.post("/jobs", form);
      toast.success("Job posted successfully");
      setForm({
        title: "",
        company: "",
        location: "",
        salary: "",
        requiredSkills: "",
        description: ""
      });
      setShowForm(false);
      await fetchJobs();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to post job.");
    }
  };

  const openApplyForm = (jobId: string) => {
    setApplyForm({
      jobId,
      coverLetter: "",
      resume: null
    });
    setSelectedJobId("");
  };

  const fetchApplications = async (jobId: string) => {
    try {
      setApplicationsLoading(true);
      const { data } = await api.get<ApplicationsResponse>(`/jobs/${jobId}/applications`);
      setJobApplications((current) => ({ ...current, [jobId]: data.applications }));
      setSelectedJobId(jobId);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to load applications.");
    } finally {
      setApplicationsLoading(false);
    }
  };

  const onApply = async (event: FormEvent) => {
    event.preventDefault();

    if (!applyForm.resume) {
      toast.error("Please upload your resume.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", applyForm.resume);
    formData.append("coverLetter", applyForm.coverLetter);

    try {
      setSubmittingApplication(true);
      await api.post(`/jobs/${applyForm.jobId}/apply`, formData);
      toast.success("Application submitted");
      setApplyForm({
        jobId: "",
        coverLetter: "",
        resume: null
      });
      await fetchJobs();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to apply for the job.");
    } finally {
      setSubmittingApplication(false);
    }
  };

  const onApplicationAction = async (
    applicationId: string,
    status: "accepted" | "rejected",
    jobId: string
  ) => {
    try {
      await api.patch(`/jobs/applications/${applicationId}`, { status });
      toast.success(`Application ${status}.`);
      await fetchApplications(jobId);
      await fetchJobs();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to update application.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Job Board"
        description="Browse alumni-posted opportunities and role-based referrals."
        action={
          user?.role === "alumni" ? (
            <button
              type="button"
              className="primary-button"
              onClick={() => setShowForm((value) => !value)}
            >
              Post Job
            </button>
          ) : undefined
        }
      />

      {showForm ? (
        <form onSubmit={onSubmit} className="card-surface mb-6 grid gap-4 p-5">
          <input
            className="input-field"
            placeholder="Job title"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            required
          />
          <input
            className="input-field"
            placeholder="Company name"
            value={form.company}
            onChange={(event) => setForm({ ...form, company: event.target.value })}
            required
          />
          <input
            className="input-field"
            placeholder="Location"
            value={form.location}
            onChange={(event) => setForm({ ...form, location: event.target.value })}
            required
          />
          <input
            className="input-field"
            placeholder="Salary (optional)"
            value={form.salary}
            onChange={(event) => setForm({ ...form, salary: event.target.value })}
          />
          <input
            className="input-field"
            placeholder="Required skills (comma separated)"
            value={form.requiredSkills}
            onChange={(event) => setForm({ ...form, requiredSkills: event.target.value })}
          />
          <textarea
            className="input-field min-h-32"
            placeholder="Describe the opportunity"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            required
          />
          <button type="submit" className="primary-button w-fit">
            Submit Job
          </button>
        </form>
      ) : null}

      {user?.role === "student" && applyForm.jobId ? (
        <form onSubmit={onApply} className="card-surface mb-6 grid gap-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Apply for this job
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Your application will be sent to the alumni who posted this job along with your
                resume.
              </p>
            </div>
            <button
              type="button"
              className="text-sm font-semibold text-slate-500 dark:text-slate-300"
              onClick={() =>
                setApplyForm({
                  jobId: "",
                  coverLetter: "",
                  resume: null
                })
              }
            >
              Cancel
            </button>
          </div>
          <label className="form-field">
            <span>Resume</span>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(event) =>
                setApplyForm((current) => ({
                  ...current,
                  resume: event.target.files?.[0] ?? null
                }))
              }
              required
            />
          </label>
          <textarea
            className="input-field min-h-32"
            placeholder="Short cover letter (optional)"
            value={applyForm.coverLetter}
            onChange={(event) =>
              setApplyForm((current) => ({
                ...current,
                coverLetter: event.target.value
              }))
            }
          />
          <button type="submit" className="primary-button w-fit" disabled={submittingApplication}>
            {submittingApplication ? "Submitting..." : "Send Application"}
          </button>
        </form>
      ) : null}

      {loading ? (
        <LoadingSpinner label="Loading job board..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No jobs posted yet"
          description="Alumni can start sharing referrals and open opportunities here."
          icon={<BriefcaseBusiness size={28} />}
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {jobs.map((job) => (
            <div key={job._id} className="space-y-4">
              <JobCard
                job={job}
                canApply={user?.role === "student"}
                onApply={openApplyForm}
                canReviewApplications={user?.role === "alumni" && job.postedBy?._id === user.id}
                onViewApplications={fetchApplications}
              />

              {user?.role === "alumni" &&
              selectedJobId === job._id &&
              job.postedBy?._id === user.id ? (
                <div className="card-surface p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        Applications Received
                      </h3>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Review resumes and accept or reject applicants for this role.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="text-sm font-semibold text-slate-500 dark:text-slate-300"
                      onClick={() => setSelectedJobId("")}
                    >
                      Close
                    </button>
                  </div>

                  {applicationsLoading ? (
                    <LoadingSpinner label="Loading applications..." />
                  ) : (jobApplications[job._id] ?? []).length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No applications received yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {(jobApplications[job._id] ?? []).map((application) => (
                        <div
                          key={application._id}
                          className="rounded-3xl border border-slate-100 p-4 dark:border-slate-800"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                                {application.applicant.name}
                              </h4>
                              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {application.applicant.email}
                              </p>
                              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {application.applicant.currentRole || "Student"}{" "}
                                {application.applicant.graduationYear
                                  ? `- Batch ${application.applicant.graduationYear}`
                                  : ""}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                application.status === "accepted"
                                  ? "bg-green-100 text-green-700"
                                  : application.status === "rejected"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {application.status.charAt(0).toUpperCase() +
                                application.status.slice(1)}
                            </span>
                          </div>

                          {application.applicant.skills?.length ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {application.applicant.skills.map((skill) => (
                                <span
                                  key={`${application._id}-${skill}`}
                                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          ) : null}

                          {application.coverLetter ? (
                            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                              {application.coverLetter}
                            </p>
                          ) : null}

                          <div className="mt-4 flex flex-wrap gap-3">
                            {application.resume ? (
                              <a
                                href={application.resume}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-2xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                              >
                                View Resume
                              </a>
                            ) : null}
                            <button
                              type="button"
                              onClick={() =>
                                void onApplicationAction(application._id, "accepted", job._id)
                              }
                              disabled={application.status === "accepted"}
                              className="rounded-2xl bg-green-600 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void onApplicationAction(application._id, "rejected", job._id)
                              }
                              disabled={application.status === "rejected"}
                              className="rounded-2xl bg-red-600 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
