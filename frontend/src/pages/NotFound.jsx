import { Link } from 'react-router-dom';

// Unknown URLs are marked noindex by the route SEO logic (config/seo.js)
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 pt-24 text-center bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">
      <p className="text-lime-300 text-sm font-semibold tracking-widest">ERROR 404</p>
      <h1 className="text-4xl font-bold text-white">Page not found</h1>
      <p className="text-emerald-100/70 max-w-md">
        The page you are looking for does not exist or has moved.
      </p>
      <div className="flex gap-3 mt-2">
        <Link to="/" className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-950 font-semibold">
          Go to home
        </Link>
        <Link to="/courses" className="px-5 py-2 rounded-lg border border-emerald-500/50 text-emerald-100">
          Browse courses
        </Link>
      </div>
    </div>
  );
}
