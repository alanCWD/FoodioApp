interface FilledFoodiesProps {
  className?: string;
}

export function FilledFoodies({ className = "h-6 w-6" }: FilledFoodiesProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
    >
      {/* Central filled circle (plate) */}
      <circle cx="12" cy="12" r="8" />
      
      {/* Left utensil - thicker filled lines */}
      <rect x="1.5" y="6" width="1" height="12" />
      
      {/* Right utensil - thicker filled lines */}
      <rect x="21.5" y="6" width="1" height="12" />
    </svg>
  );
}