import { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { StoryWithUser } from "@shared/schema";

interface StoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  stories: StoryWithUser[];
  initialStoryIndex: number;
}

export function StoryModal({ isOpen, onClose, stories, initialStoryIndex }: StoryModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialStoryIndex);
  const [progress, setProgress] = useState(0);

  const currentStory = stories[currentIndex];

  // Auto-advance story progress
  useEffect(() => {
    if (!isOpen) return;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          // Move to next story
          if (currentIndex < stories.length - 1) {
            setCurrentIndex(currentIndex + 1);
            return 0;
          } else {
            onClose();
            return 0;
          }
        }
        return prev + 2; // 5 second duration (100 / 50 = 2% per 100ms)
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isOpen, currentIndex, stories.length, onClose]);

  // Reset progress when story changes
  useEffect(() => {
    setProgress(0);
  }, [currentIndex]);

  // Reset index when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialStoryIndex);
      setProgress(0);
    }
  }, [isOpen, initialStoryIndex]);

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const goToNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onClose();
    }
  };

  const handleAreaClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const centerX = rect.width / 2;

    if (clickX < centerX) {
      goToPrevious();
    } else {
      goToNext();
    }
  };

  if (!currentStory) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto p-0 bg-black border-none">
        <div className="relative w-full h-screen max-h-[600px] bg-black">
          {/* Progress bars */}
          <div className="absolute top-2 left-2 right-2 z-20 flex space-x-1">
            {stories.map((_, index) => (
              <div key={index} className="flex-1 h-0.5 bg-gray-600 rounded">
                <div
                  className="h-full bg-white rounded transition-all duration-100"
                  style={{
                    width: index < currentIndex ? '100%' : index === currentIndex ? `${progress}%` : '0%'
                  }}
                />
              </div>
            ))}
          </div>

          {/* Header */}
          <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between mt-4">
            <div className="flex items-center space-x-3">
              <img
                src={currentStory.user.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentStory.user.email}`}
                alt={currentStory.user.firstName || currentStory.user.email || "User"}
                className="w-8 h-8 rounded-full border-2 border-white"
              />
              <div>
                <p className="text-white text-sm font-medium">
                  {currentStory.user.firstName} {currentStory.user.lastName || ''}
                </p>
                <p className="text-gray-300 text-xs">
                  {currentStory.createdAt ? new Date(currentStory.createdAt).toLocaleDateString() : 'Now'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-gray-800"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Story content */}
          <div
            className="w-full h-full flex items-center justify-center cursor-pointer"
            onClick={handleAreaClick}
          >
            <img
              src={currentStory.imageUrl}
              alt="Story"
              className="max-w-full max-h-full object-contain"
            />
          </div>

          {/* Navigation buttons (hidden but provide click areas) */}
          <button
            className="absolute left-0 top-0 w-1/3 h-full z-10 opacity-0"
            onClick={goToPrevious}
            disabled={currentIndex === 0}
          />
          <button
            className="absolute right-0 top-0 w-1/3 h-full z-10 opacity-0"
            onClick={goToNext}
          />

          {/* Navigation arrows (visible on hover) */}
          {currentIndex > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute left-2 top-1/2 transform -translate-y-1/2 text-white hover:bg-gray-800 opacity-50 hover:opacity-100 transition-opacity"
              onClick={goToPrevious}
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
          )}
          
          {currentIndex < stories.length - 1 && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white hover:bg-gray-800 opacity-50 hover:opacity-100 transition-opacity"
              onClick={goToNext}
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}