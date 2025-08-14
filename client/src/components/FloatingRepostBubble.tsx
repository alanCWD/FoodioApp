import { useEffect, useState } from "react";
import { Repeat2 } from "lucide-react";

interface FloatingRepostBubbleProps {
  show: boolean;
  onComplete: () => void;
}

export function FloatingRepostBubble({ show, onComplete }: FloatingRepostBubbleProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      // Auto-hide after 3 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onComplete, 300); // Delay callback to allow fade out
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [show, onComplete]);

  if (!show && !isVisible) {
    return null;
  }

  return (
    <div 
      className={`fixed bottom-20 right-4 z-[9999] pointer-events-none transition-all duration-500 ${
        isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-75 translate-y-4'
      }`}
      style={{
        animation: isVisible ? 'floatGently 2s ease-in-out infinite' : 'none'
      }}
    >
      {/* Main comment bubble */}
      <div className="relative bg-white rounded-full p-4 shadow-2xl border border-gray-200 ring-4 ring-purple-100">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-50 to-purple-100 rounded-full flex items-center justify-center">
          <span className="text-2xl">💬</span>
        </div>
        
        {/* Purple repost icon badge */}
        <div className="absolute -bottom-2 -right-2 bg-purple-600 rounded-full p-2 shadow-lg ring-2 ring-white">
          <Repeat2 className="h-4 w-4 text-white" />
        </div>
      </div>
    </div>
  );
}