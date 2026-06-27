import { BriefcaseBusiness, Clock3, MapPin, Sparkles } from "lucide-react";
import { User } from "../types";

export default function AlumniCard({
  alumni,
  onConnect,
  canConnect,
  connectionLabel,
  disabled
}: {
  alumni: User;
  onConnect: (id: string) => void;
  canConnect: boolean;
  connectionLabel: string;
  disabled?: boolean;
}) {
  const alumniId = alumni._id ?? alumni.id ?? "";

  return (
    <div className="card-surface p-6">
      <div className="flex items-start gap-4">
        <img
          src={
            alumni.profileImage ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(alumni.name)}&background=DBEAFE&color=1D4ED8`
          }
          alt={alumni.name}
          className="h-16 w-16 rounded-2xl object-cover"
        />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {alumni.name}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {alumni.currentRole || "Professional"} at {alumni.company || "Community Member"}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <MapPin size={14} />
            {alumni.location || "Location not added"}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <BriefcaseBusiness size={14} />
            {alumni.company || "Community Member"}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Clock3 size={14} />
            {alumni.experience || "Experience not added"}
          </div>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
        {alumni.bio || "This alumni member is available for networking and conversations."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {(alumni.skills?.slice(0, 3) ?? ["Networking", "Mentorship"]).map((skill) => (
          <span
            key={skill}
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            {skill}
          </span>
        ))}
      </div>
      {canConnect ? (
        <button
          type="button"
          onClick={() => onConnect(alumniId)}
          disabled={disabled}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles size={16} />
          {connectionLabel}
        </button>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-300">
          {connectionLabel}
        </div>
      )}
    </div>
  );
}
