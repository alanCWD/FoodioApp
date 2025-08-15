import { useLocation } from "wouter";
import { Home, Search, PlusSquare, Video } from "lucide-react";
import { FoodiesIcon } from "./FoodiesIcon";
import { FilledHome } from "./icons/FilledHome";
import { FilledSearch } from "./icons/FilledSearch";
import { FilledFoodies } from "./icons/FilledFoodies";

interface BottomNavigationProps {
  currentUserId?: string;
}

export function BottomNavigation({ currentUserId }: BottomNavigationProps) {
  const [location, setLocation] = useLocation();

  const navItems = [
    {
      icon: Home,
      activeIcon: FilledHome,
      path: "/",
      label: "Home",
    },
    {
      icon: Search,
      activeIcon: FilledSearch,
      path: "/search",
      label: "Search",
    },
    {
      icon: PlusSquare,
      activeIcon: PlusSquare,
      path: "/create-post",
      label: "Create",
    },
    {
      icon: Video,
      activeIcon: Video,
      path: "/video-reviews",
      label: "Videos",
    },
    {
      icon: () => (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
          <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
        </svg>
      ),
      activeIcon: () => (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
          <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
        </svg>
      ),
      path: "/reposts",
      label: "Reposts",
    },
    {
      icon: FoodiesIcon as any,
      activeIcon: FilledFoodies as any,
      path: "/foodies",
      label: "Foodies",
    },
  ];

  const handleNavigation = (item: typeof navItems[0]) => {
    if (item.path !== "#") {
      setLocation(item.path);
    }
  };

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 z-50">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path === "/" && location === "/") ||
            (item.path === "/foodies" && location.startsWith("/foodies")) ||
            (item.path === "/video-reviews" && location.startsWith("/video-reviews")) ||
            (item.path === "/reposts" && location.startsWith("/reposts"));

          const IconComponent = isActive ? item.activeIcon : item.icon;

          return (
            <button
              key={item.label}
              onClick={() => handleNavigation(item)}
              className={`p-3 transition-colors ${
                isActive
                  ? "text-black"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <IconComponent 
                className={`h-6 w-6 ${item.label === "Videos" && isActive ? "fill-black stroke-2" : ""}`} 
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
