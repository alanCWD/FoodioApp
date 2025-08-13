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
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Central circle (plate) - same size as search icon circle */}
      <circle cx="12" cy="12" r="8" />
      
      {/* Left utensil - single vertical line with gap */}
      <line x1="2" y1="6" x2="2" y2="18" />
      
      {/* Right utensil - single vertical line with gap */}
      <line x1="22" y1="6" x2="22" y2="18" />
    </svg>
  );
}