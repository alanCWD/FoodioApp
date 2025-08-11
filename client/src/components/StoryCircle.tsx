import type { User, Story } from "@shared/schema";
import { Plus } from "lucide-react";

interface StoryCircleProps {
  user?: User | null;
  story?: Story;
  isYourStory: boolean;
  onClick?: () => void;
}

export function StoryCircle({ user, story, isYourStory, onClick }: StoryCircleProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  return (
    <div className="flex flex-col items-center min-w-max cursor-pointer" onClick={handleClick}>
      <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-foodio-orange to-foodio-gold p-0.5">
        <div className="w-full h-full rounded-full bg-white p-0.5">
          {isYourStory ? (
            <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center">
              <Plus className="h-6 w-6 text-gray-500" />
            </div>
          ) : (
            <img
              src={
                story 
                  ? story.imageUrl 
                  : user?.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`
              }
              alt={isYourStory ? "Your Story" : user?.firstName || user?.email || "User"}
              className="w-full h-full rounded-full object-cover"
            />
          )}
        </div>
      </div>
      <div className="text-xs mt-1 text-gray-600 text-center max-w-[70px] leading-tight h-8 flex items-center justify-center">
        <span className="break-words line-clamp-2">
          {isYourStory
            ? "Your Story"
            : `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.email || "User"
          }
        </span>
      </div>
    </div>
  );
}
