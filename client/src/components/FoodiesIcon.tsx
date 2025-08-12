interface FoodiesIconProps {
  className?: string;
}

export function FoodiesIcon({ className = "h-6 w-6" }: FoodiesIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Central circle */}
      <circle cx="12" cy="12" r="6" />
      
      {/* Left utensil (fork) */}
      <path d="M6 6v12" />
      <path d="M4 8v8" />
      
      {/* Right utensil (knife) */}
      <path d="M18 6v12" />
      <path d="M20 8v8" />
    </svg>
  );
}