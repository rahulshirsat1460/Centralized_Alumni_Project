import { Menu } from "lucide-react";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/50 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="text-xl font-semibold tracking-tight text-blue-600">
          Alumni Portal
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
          <a href="#home" className="hover:text-blue-600">
            Home
          </a>
          <a href="#alumni" className="hover:text-blue-600">
            Alumni
          </a>
          <a href="#jobs" className="hover:text-blue-600">
            Jobs
          </a>
          <a href="#events" className="hover:text-blue-600">
            Events
          </a>
          <Link to="/login" className="hover:text-blue-600">
            Login/Register
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-full border border-slate-200 p-2 text-slate-600 md:hidden dark:border-slate-700 dark:text-slate-200"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
