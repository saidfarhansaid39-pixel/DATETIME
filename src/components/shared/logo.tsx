interface LogoMarkProps {
  className?: string;
}

export function LogoMark({ className = "h-8 w-8" }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dtf-g1" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#18181b" />
          <stop offset="1" stopColor="#3f3f46" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#dtf-g1)" />
      <circle cx="15" cy="15" r="8.25" stroke="white" strokeWidth="1.6" opacity="0.95" />
      <circle cx="15" cy="15" r="0.9" fill="white" />
      <path
        d="M15 15V9.2"
        stroke="white"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M15 15L19.2 17.6"
        stroke="white"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M20.5 22.5H26M23.8 20.2L26 22.5L23.8 24.8"
        stroke="#a1a1aa"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="6.2" r="0.7" fill="white" opacity="0.9" />
      <circle cx="23.8" cy="15" r="0.7" fill="white" opacity="0.9" />
      <circle cx="15" cy="23.8" r="0.7" fill="white" opacity="0.5" />
      <circle cx="6.2" cy="15" r="0.7" fill="white" opacity="0.9" />
    </svg>
  );
}

export function LogoWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline font-semibold tracking-tight ${className}`}>
      <span className="text-foreground">datetime</span>
      <span className="text-muted-foreground">from</span>
      <span className="text-muted-foreground/70 text-[0.8em]">.com</span>
    </span>
  );
}
