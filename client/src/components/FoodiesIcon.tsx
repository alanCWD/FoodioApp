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
      {/* Plate/Bowl */}
      <circle cx="12" cy="14" r="8" />
      <path d="M4 14c0-4.4 3.6-8 8-8s8 3.6 8 8" />
      
      {/* Fork on left */}
      <path d="M6 4v4m-1-4v4m-1-4v4" />
      <path d="M4 8v2" />
      
      {/* Knife in middle */}
      <path d="M12 2v6" />
      <rect x="11.5" y="2" width="1" height="6" />
      
      {/* Chopsticks on right */}
      <path d="M18 3l-2 5" />
      <path d="M19 3l-2 5" />
    </svg>
  );
}