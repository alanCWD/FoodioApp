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
      
      {/* Left utensil (fork) with small gap */}
      <path d="M2 6v12" />
      <path d="M3 8v8" />
      
      {/* Right utensil (knife) with small gap */}
      <path d="M21 8v8" />
      <path d="M22 6v12" />
    </svg>
  );
}