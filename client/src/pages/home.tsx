import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { PostCard } from "@/components/PostCard";
import { StoryCircle } from "@/components/StoryCircle";
import { StoryModal } from "@/components/StoryModal";
import { BottomNavigation } from "@/components/BottomNavigation";
import { CreatePostModal } from "@/components/CreatePostModal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { PostWithUser, StoryWithUser } from "@shared/schema";
import { Camera, Heart, MessageCircle } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);

  // No redirect - let App.tsx handle authentication routing

  const { data: posts, isLoading: postsLoading } = useQuery<PostWithUser[]>({
    queryKey: ["/api/posts"],
    enabled: isAuthenticated,
  });

  const { data: stories, isLoading: storiesLoading } = useQuery<StoryWithUser[]>({
    queryKey: ["/api/stories"],
    enabled: isAuthenticated,
  });

  const { data: curatedStory, isLoading: curatedStoryLoading } = useQuery<StoryWithUser[]>({
    queryKey: ["/api/curated-story"],
    enabled: isAuthenticated,
  });

  if (authLoading) {
    return <div className="min-h-screen bg-white" />;
  }

  if (!isAuthenticated) {
    return <div className="min-h-screen bg-white" />;
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-gray-200 z-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Camera className="text-foodio-orange text-xl h-6 w-6" />
            <h1 className="text-2xl font-bold text-foodio-dark">Foodio</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Heart className="text-xl text-gray-700 h-6 w-6" />
            <MessageCircle className="text-xl text-gray-700 h-6 w-6" />
            <button onClick={() => window.location.href = '/admin'} className="text-gray-700">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <button onClick={() => window.location.href = '/businesses'} className="text-gray-700" title="Browse Businesses">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Stories Section */}
      <section className="bg-white border-b border-gray-100 py-4">
        <div className="flex items-center space-x-4 px-4 overflow-x-auto scrollbar-hide scroll-smooth" style={{ scrollSnapType: 'x mandatory' }}>
          {/* Your Story - Curated content from recent posts */}
          {curatedStory && curatedStory.length > 0 && (
            <div className="flex-shrink-0" style={{ scrollSnapAlign: 'start' }}>
              <div className="flex flex-col items-center min-w-max cursor-pointer" onClick={() => {
                if (curatedStory.length > 0) {
                  setSelectedStoryIndex(0);
                  setShowStoryModal(true);
                }
              }}>
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-foodio-orange to-foodio-gold p-0.5">
                  <div className="w-full h-full rounded-full bg-white p-0.5">
                    <img
                      src={curatedStory[0].imageUrl}
                      alt="Your Story"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                </div>
                <div className="text-xs mt-1 text-gray-600 text-center max-w-[70px] leading-tight h-8 flex items-center justify-center">
                  <span className="break-words line-clamp-2">
                    Foodio Victoria
                  </span>
                </div>
              </div>
            </div>
          )}
          
          {/* Business Stories */}
          {storiesLoading ? (
            <>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex flex-col items-center min-w-max flex-shrink-0" style={{ scrollSnapAlign: 'start' }}>
                  <Skeleton className="w-16 h-16 rounded-full" />
                  <Skeleton className="h-3 w-12 mt-1" />
                </div>
              ))}
            </>
          ) : (
            stories?.map((story, index) => (
              <div key={story.id} className="flex-shrink-0" style={{ scrollSnapAlign: 'start' }}>
                <StoryCircle
                  user={story.user}
                  story={story}
                  isYourStory={false}
                  onClick={() => {
                    setSelectedStoryIndex(index + 1); // +1 to account for curated story
                    setShowStoryModal(true);
                  }}
                />
              </div>
            ))
          )}

          {/* Your Story - Add Story Circle (at the end) */}
          <div className="flex-shrink-0" style={{ scrollSnapAlign: 'start' }}>
            <StoryCircle
              user={user || null}
              isYourStory={true}
              onClick={() => setShowCreateModal(true)}
            />
          </div>
        </div>
      </section>

      {/* Feed Section */}
      <main className="pb-20">
        {postsLoading ? (
          <>
            {[...Array(3)].map((_, i) => (
              <article key={i} className="bg-white mb-6">
                <div className="flex items-center space-x-3 px-4 py-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-2 w-32" />
                  </div>
                </div>
                <Skeleton className="w-full aspect-square" />
                <div className="px-4 py-3 space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </article>
            ))}
          </>
        ) : posts?.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No posts yet</h3>
            <p className="text-gray-600 mb-6">
              Start following people or create your first post to see content here.
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-foodio-orange hover:bg-foodio-orange-dark"
            >
              Create Your First Post
            </Button>
          </div>
        ) : (
          posts?.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={user?.id || ""}
            />
          ))
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation
        currentUserId={user?.id || ""}
        onCreatePost={() => setShowCreateModal(true)}
      />

      {/* Create Post Modal */}
      {showCreateModal && (
        <CreatePostModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            // Invalidate posts query to refresh feed
            // This will be handled by the modal component
          }}
        />
      )}

      {/* Story Modal */}
      {(stories || curatedStory) && (
        <StoryModal
          isOpen={showStoryModal}
          onClose={() => setShowStoryModal(false)}
          stories={selectedStoryIndex === 0 && curatedStory ? curatedStory : stories || []}
          initialStoryIndex={selectedStoryIndex === 0 ? 0 : selectedStoryIndex - 1}
        />
      )}
    </div>
  );
}
