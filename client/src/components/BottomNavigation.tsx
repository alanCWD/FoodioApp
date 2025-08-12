import { useLocation } from "wouter";
import { Home, Search, PlusSquare, User, Video } from "lucide-react";
import { FoodiesIcon } from "./FoodiesIcon";

interface BottomNavigationProps {
  currentUserId?: string;
  onCreatePost?: () => void;
}

export function BottomNavigation({ currentUserId, onCreatePost }: BottomNavigationProps) {
  const [location, setLocation] = useLocation();

  const navItems = [
    {
      icon: Home,
      path: "/",
      label: "Home",
    },
    {
      icon: Search,
      path: "/search",
      label: "Search",
    },
    {
      icon: PlusSquare,
      path: "#",
      label: "Create",
      onClick: onCreatePost,
    },
    {
      icon: Video,
      path: "/video-reviews",
      label: "Videos",
    },
    {
      icon: FoodiesIcon as any, // Custom component
      path: "/foodies",
      label: "Foodies",
    },
    {
      icon: User,
      path: `/profile`,
      label: "Profile",
    },
  ];

  const handleNavigation = (item: typeof navItems[0]) => {
    if (item.onClick) {
      item.onClick();
    } else if (item.path !== "#") {
      setLocation(item.path);
    }
  };

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 z-50">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path || 
            (item.path === "/" && location === "/") ||
            (item.path === "/profile" && location.startsWith("/profile")) ||
            (item.path === "/foodies" && location.startsWith("/foodies")) ||
            (item.path === "/video-reviews" && location.startsWith("/video-reviews"));

          return (
            <button
              key={item.label}
              onClick={() => handleNavigation(item)}
              className={`p-3 ${
                isActive
                  ? "text-foodio-orange"
                  : "text-gray-600 hover:text-foodio-orange"
              } transition-colors`}
            >
              {item.label === "Profile" ? (
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUserId}`}
                  alt="Profile"
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : item.label === "Foodies" ? (
                <FoodiesIcon className="h-6 w-6" />
              ) : (
                <Icon className="h-6 w-6" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
