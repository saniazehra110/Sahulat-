export default function BrandMark({ size = 'md' }) {
  const iconBoxSize = size === 'sm' ? 'h-8 w-8 rounded-xl' : 'h-10 w-10 rounded-2xl';
  const svgSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <span className="inline-flex shrink-0 items-center gap-2.5">
      <span
        className={`inline-flex shrink-0 items-center justify-center border border-emerald-300/30 bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 ${iconBoxSize}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          className={svgSize}
          aria-hidden="true"
        >
          <path
            d="M4.5 10.5L12 4.5L19.5 10.5V18.5C19.5 19.3284 18.8284 20 18 20H6C5.17157 20 4.5 19.3284 4.5 18.5V10.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 13.2L11.2 15.4L15.5 11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-xl font-bold tracking-tight text-white">
        Sahulat<span className="text-emerald-300">.</span>
      </span>
    </span>
  );
}
