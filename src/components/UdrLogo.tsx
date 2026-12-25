export function UdrLogo({ className = 'h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 84 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left U geometric frame */}
      <rect x="0" y="3" width="3" height="18" fill="currentColor" />
      <rect x="0" y="18.4" width="22" height="2.6" fill="currentColor" />
      <rect x="19" y="3" width="3" height="18" fill="currentColor" />
      {/* Center D architectural chamfered frame */}
      <rect x="30" y="3" width="3" height="18" fill="currentColor" />
      <path
        d="M30 3H44L52 9.5V14.5L44 21H30V18.4H42.8L49 13.4V10.6L42.8 5.6H30V3Z"
        fill="currentColor"
      />
      {/* Right R geometric stem, bowl, and leg */}
      <rect x="60" y="3" width="3" height="18" fill="currentColor" />
      <path
        d="M60 3H76L81.5 6.8V10.2L76 13.8H60V11.2H75L78.5 9.2V7.8L75 5.6H60V3Z"
        fill="currentColor"
      />
      <path d="M70 13.5H73.6L82.5 21H78.6L70 13.5Z" fill="currentColor" />
    </svg>
  );
}
