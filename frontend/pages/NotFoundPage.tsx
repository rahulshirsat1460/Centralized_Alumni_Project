import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="card-surface max-w-md p-8 text-center">
        <h1 className="text-4xl font-semibold text-slate-900 dark:text-white">404</h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          The page you are looking for could not be found.
        </p>
        <Link to="/" className="primary-button mt-6 inline-flex">
          Return Home
        </Link>
      </div>
    </div>
  );
}
