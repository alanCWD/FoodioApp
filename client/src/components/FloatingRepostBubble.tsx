import { useEffect, useState } from "react";
import { Repeat2 } from "lucide-react";

interface FloatingRepostBubbleProps {
  show: boolean;
  onComplete: () => void;
  containerRef?: React.RefObject<HTMLElement>;
}

export function FloatingRepostBubble({ show, onComplete, containerRef }: FloatingRepostBubbleProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
      setTimeout(onComplete, 300); // Delay callback to allow fade out
    }
  }, [show, onComplete]);

  if (!show && !isVisible) {
    return null;
  }

  return (
    <div 
      className={`absolute bottom-3 left-3 z-[9999] pointer-events-none transition-all duration-500 ${
        isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-75 translate-y-4'
      }`}
      style={{
        animation: isVisible ? 'floatGently 2s ease-in-out infinite' : 'none'
      }}
    >
      {/* Comment bubble with text */}
      <div className="relative bg-white rounded-2xl px-3 py-2 shadow-2xl border border-gray-200 ring-2 ring-purple-100">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-full flex items-center justify-center">
            <span className="text-sm">💬</span>
          </div>
          <span className="text-xs text-gray-600 font-medium whitespace-nowrap">write a comment</span>
        </div>
        
        {/* Purple repost icon badge */}
        <div className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-1.5 shadow-lg ring-2 ring-white">
          <Repeat2 className="h-3 w-3 text-white" />
        </div>
      </div>
    </div>
  );
}