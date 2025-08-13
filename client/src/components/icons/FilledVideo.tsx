interface FilledVideoProps {
  className?: string;
}

export function FilledVideo({ className = "h-6 w-6" }: FilledVideoProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <path d="M8 5V19L19 12L8 5Z" />
      <rect x="2" y="3" width="20" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="1" fill="none" />
    </svg>
  );
}