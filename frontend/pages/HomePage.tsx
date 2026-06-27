import { ArrowRight, Database, Lock, Network, BriefcaseBusiness } from "lucide-react";
import { Link } from "react-router-dom";
import FeatureCard from "../components/FeatureCard";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

const features = [
  {
    title: "Centralized Alumni Data",
    description:
      "Keep every approved alumni profile, skill set, and career milestone in one secure place.",
    icon: <Database size={22} />
  },
  {
    title: "Job Referrals",
    description:
      "Help students and graduates discover referral-driven opportunities posted by alumni.",
    icon: <BriefcaseBusiness size={22} />
  },
  {
    title: "Networking",
    description:
      "Create warm introductions, grow mentorship circles, and build lasting professional ties.",
    icon: <Network size={22} />
  },
  {
    title: "Secure Access",
    description:
      "Protect institutional data with approval flows, role-based permissions, and JWT sessions.",
    icon: <Lock size={22} />
  }
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,_#f8fbff_0%,_#eef4ff_42%,_#ffffff_100%)] dark:bg-[linear-gradient(180deg,_#020617_0%,_#0f172a_55%,_#020617_100%)]">
      <Navbar />
      <section id="home" className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.25),_transparent_55%)]" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-28">
          <div className="self-center">
            <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
              A modern platform for alumni engagement
            </span>
            <h1 className="mt-8 max-w-2xl text-5xl font-semibold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
              Connect with Alumni &amp; Build Your Future
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Mentorship, networking, and job opportunities built into one responsive portal
              for students, alumni, and administrators.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/login"
                className="rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Login
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="card-surface relative overflow-hidden p-8">
              <div className="absolute inset-x-8 top-8 h-32 rounded-full bg-blue-100 blur-3xl dark:bg-blue-500/10" />
              <div className="relative grid gap-4">
                <div className="rounded-3xl bg-blue-600 p-6 text-white">
                  <p className="text-sm text-blue-100">Live Mentorship Matches</p>
                  <p className="mt-2 text-4xl font-semibold">1,280+</p>
                  <p className="mt-2 text-sm text-blue-100">
                    Students discovering alumni guidance across industries
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Job Opportunities
                    </p>
                    <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
                      240
                    </p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Trusted Alumni</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
                      890
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="alumni" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">
            Features
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-slate-900 dark:text-white">
            Everything your alumni ecosystem needs in one portal
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      <section id="jobs" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="card-surface grid gap-10 overflow-hidden px-8 py-10 lg:grid-cols-[1fr_0.85fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">
              Career Growth
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-slate-900 dark:text-white">
              Turn alumni goodwill into career momentum
            </h2>
            <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-400">
              Surface verified job opportunities, simplify introductions, and keep your
              community active with a polished, role-based dashboard experience.
            </p>
          </div>
          <div id="events" className="grid gap-4">
            {[
              "Virtual networking circles",
              "Department-led alumni events",
              "Secure admin approvals"
            ].map((item) => (
              <div
                key={item}
                className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
