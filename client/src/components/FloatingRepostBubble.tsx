import { useEffect, useState } from "react";
import { Repeat2 } from "lucide-react";

interface FloatingRepostBubbleProps {
  show: boolean;
  onComplete: () => void;
}

export function FloatingRepostBubble({ show, onComplete }: FloatingRepostBubbleProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    console.log("FloatingRepostBubble show prop:", show);
    if (show) {
      console.log("Setting isVisible to true");
      setIsVisible(true);
      // Auto-hide after 3 seconds
      const timer = setTimeout(() => {
        console.log("Auto-hiding bubble");
        setIsVisible(false);
        setTimeout(onComplete, 300); // Delay callback to allow fade out
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [show, onComplete]);

  if (!show && !isVisible) {
    console.log("FloatingRepostBubble not rendering - show:", show, "isVisible:", isVisible);
    return null;
  }
  
  console.log("FloatingRepostBubble rendering - show:", show, "isVisible:", isVisible);

  return (
    <div 
      className={`fixed bottom-20 right-4 z-50 pointer-events-none transition-all duration-300 ${
        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
      }`}
      style={{
        animation: isVisible ? 'floatGently 2s ease-in-out infinite' : 'none'
      }}
    >
      {/* Main comment bubble */}
      <div className="relative bg-white rounded-full p-3 shadow-lg border border-gray-200">
        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-lg">💬</span>
        </div>
        
        {/* Purple repost icon badge */}
        <div className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-1.5 shadow-md">
          <Repeat2 className="h-3 w-3 text-white" />
        </div>
      </div>
    </div>
  );
}