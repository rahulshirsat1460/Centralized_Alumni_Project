export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/80 py-10 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 text-sm text-slate-600 sm:px-6 lg:grid-cols-3 lg:px-8 dark:text-slate-400">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Alumni Portal
          </h3>
          <p className="mt-3 max-w-sm">
            Building stronger alumni relationships through mentorship, referrals, and
            meaningful professional connections.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-white">Contact</h4>
          <p className="mt-3">Email: support@alumniportal.edu</p>
          <p>Phone: +91 98765 43210</p>
          <p>Address: Career Services Center, Main Campus</p>
        </div>
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-white">Social</h4>
          <div className="mt-3 space-y-2">
            <a href="https://linkedin.com" className="block hover:text-blue-600">
              LinkedIn
            </a>
            <a href="https://twitter.com" className="block hover:text-blue-600">
              Twitter
            </a>
            <a href="https://instagram.com" className="block hover:text-blue-600">
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
