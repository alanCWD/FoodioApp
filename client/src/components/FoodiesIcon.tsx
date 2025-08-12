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
      {/* Central circle (plate) - same size as search icon circle */}
      <circle cx="12" cy="12" r="8" />
      
      {/* Left utensil (fork) with gap - circle edge is at x=4, so start at x=2 */}
      <path d="M1 8v8" />
      <path d="M2.5 6v12" />
      
      {/* Right utensil (knife) with gap - circle edge is at x=20, so start at x=22 */}
      <path d="M21.5 6v12" />
      <path d="M23 8v8" />
    </svg>
  );
}