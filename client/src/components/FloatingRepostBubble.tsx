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
        onComplete();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!isVisible) return null;

  return (
    <div 
      className="fixed bottom-20 right-4 z-50 pointer-events-none"
      style={{
        animation: 'floatGently 2s ease-in-out infinite'
      }}
    >
      {/* Main comment bubble */}
      <div className="relative bg-white rounded-full p-3 shadow-lg border">
        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
          <span className="text-xs text-gray-600">💬</span>
        </div>
        
        {/* Purple repost icon badge */}
        <div className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-1.5 shadow-md">
          <Repeat2 className="h-3 w-3 text-white" />
        </div>
      </div>

      <style jsx>{`
        @keyframes floatGently {
          0%, 100% { transform: translateX(0px) translateY(0px); }
          25% { transform: translateX(-2px) translateY(-1px); }
          50% { transform: translateX(1px) translateY(-2px); }
          75% { transform: translateX(-1px) translateY(-1px); }
        }
      `}</style>
    </div>
  );
}