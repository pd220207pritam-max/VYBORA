import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center space-y-5">
      <p className="text-[11px] uppercase tracking-[0.28em] text-[#8E857A]">
        Error 404
      </p>
      <h1 className="font-display text-5xl sm:text-6xl font-semibold tracking-tight text-[#111111]">
        Page Not Found
      </h1>
      <p className="text-sm text-[#6B665F] max-w-sm">
        The piece or page you are looking for is no longer in our archive.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#111111] text-[#FAF9F7] text-xs uppercase tracking-[0.16em] hover:bg-[#262626] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Return Home
      </Link>
    </div>
  );
}
