interface FilledHomeProps {
  className?: string;
}

export function FilledHome({ className = "h-6 w-6" }: FilledHomeProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      <path d="M12 2L22 12H20V21H15V16H9V21H4V12H2L12 2Z" />
    </svg>
  );
}