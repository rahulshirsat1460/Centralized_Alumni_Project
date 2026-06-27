import { BriefcaseBusiness, Building2, IndianRupee, MapPin, Send } from "lucide-react";
import { Job } from "../types";

export default function JobCard({
  job,
  canApply,
  onApply,
  canReviewApplications = false,
  onViewApplications
}: {
  job: Job;
  canApply: boolean;
  onApply: (jobId: string) => void;
  canReviewApplications?: boolean;
  onViewApplications?: (jobId: string) => void;
}) {
  const applicationLabel =
    job.applicationStatus === "accepted"
      ? "Accepted"
      : job.applicationStatus === "rejected"
        ? "Rejected"
        : job.hasApplied
          ? "Pending"
          : "Apply";

  return (
    <div className="card-surface p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-600">{job.company}</p>
          <h3 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
            {job.title}
          </h3>
        </div>
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
          Open
        </span>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
        {job.description}
      </p>
      <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <MapPin size={16} />
          {job.location}
        </div>
        {job.salary ? (
          <div className="flex items-center gap-2">
            <IndianRupee size={16} />
            {job.salary}
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <Building2 size={16} />
          Posted by {job.postedBy?.name}
        </div>
        <div className="flex items-center gap-2">
          <BriefcaseBusiness size={16} />
          Alumni Referral
        </div>
      </div>
      {job.requiredSkills?.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {job.requiredSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {skill}
            </span>
          ))}
        </div>
      ) : null}
      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {job.applicationCount ?? 0} application{job.applicationCount === 1 ? "" : "s"}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {canReviewApplications ? (
            <button
              type="button"
              onClick={() => onViewApplications?.(job._id)}
              className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:text-slate-200"
            >
              View Applications
            </button>
          ) : null}
          {canApply ? (
            <button
              type="button"
              onClick={() => onApply(job._id)}
              disabled={job.hasApplied}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={16} />
              {applicationLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
