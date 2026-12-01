import { Link } from 'react-router-dom';

const MONOGRAM_PATHS = [
  'M231 228 H291 V403 H380 V455 H231 Z',
  'M466 228 H539 L436 333 L552 455 H479 L362 333 Z',
];

export default function Logo({ className = '' }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 ${className}`}
      aria-label="LKstore home"
    >
      <svg
        viewBox="211 208 361 267"
        className="h-7 w-auto shrink-0"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        {MONOGRAM_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
      <span className="font-serif text-xl tracking-tight">LKstore</span>
    </Link>
  );
}
