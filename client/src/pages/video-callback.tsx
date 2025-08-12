import { useEffect } from "react";
import { useLocation } from "wouter";

export default function VideoCallback() {
  const [, navigate] = useLocation();

  useEffect(() => {
    // Extract video data from URL params (VocalVideo callback)
    const urlParams = new URLSearchParams(window.location.search);
    const videoUrl = urlParams.get('video_url');
    const thumbnailUrl = urlParams.get('thumbnail_url');
    const duration = urlParams.get('duration');

    if (videoUrl) {
      // Store video data in sessionStorage to pass back to create form
      const videoData = {
        url: videoUrl,
        thumbnail: thumbnailUrl || videoUrl,
        duration: duration ? parseInt(duration) : 0
      };
      
      sessionStorage.setItem('vocalVideoData', JSON.stringify(videoData));
      
      // Redirect back to create form
      navigate('/video-reviews/create');
    } else {
      // If no video data, redirect to video reviews
      navigate('/video-reviews');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foodio-orange mx-auto mb-4"></div>
        <p className="text-gray-600">Processing your video...</p>
      </div>
    </div>
  );
}