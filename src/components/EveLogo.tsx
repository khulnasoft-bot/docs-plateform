export function EveLogo({ className = 'h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left E geometric bars */}
      <rect x="0" y="3" width="22" height="2.6" fill="currentColor" />
      <rect x="0" y="10.7" width="16" height="2.6" fill="currentColor" />
      <rect x="0" y="18.4" width="22" height="2.6" fill="currentColor" />
      {/* Center V geometric slashes */}
      <path d="M28 3H31.2L40.5 21H37.2L28 3Z" fill="currentColor" />
      <path d="M51 3H47.8L38.5 21H41.8L51 3Z" fill="currentColor" />
      {/* Right E geometric bars */}
      <rect x="58" y="3" width="22" height="2.6" fill="currentColor" />
      <rect x="58" y="10.7" width="16" height="2.6" fill="currentColor" />
      <rect x="58" y="18.4" width="22" height="2.6" fill="currentColor" />
    </svg>
  );
}
