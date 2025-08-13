interface FilledSearchProps {
  className?: string;
}

export function FilledSearch({ className = "h-6 w-6" }: FilledSearchProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21L16.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}