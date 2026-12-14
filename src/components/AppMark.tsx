interface AppMarkProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Placeholder application mark. The final Marklet icon will be designed with the
 * rest of the Windows icon assets, but the shell needs a consistent identity now.
 */
export function AppMark({ size = 18, className, title = "Marklet" }: AppMarkProps) {
  return (
    <svg
      aria-label={title}
      className={className}
      height={size}
      role="img"
      viewBox="0 0 24 24"
      width={size}
    >
      <rect fill="currentColor" height="24" rx="5.5" width="24" />
      <path
        d="M6.75 8.25h7.5M6.75 12h10.5M6.75 15.75h6.25"
        fill="none"
        stroke="var(--mark-ink)"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}
