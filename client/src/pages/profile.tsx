import { useEffect } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { User, PostWithUser } from "@shared/schema";
import { Grid3X3, Settings, ArrowLeft, Heart, MessageCircle } from "lucide-react";

export default function Profile() {
  const { userId } = useParams<{ userId?: string }>();
  const { user: currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  // Use current user if no userId provided
  const targetUserId = userId || currentUser?.id;
  const isOwnProfile = !userId || userId === currentUser?.id;

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: profileUser, isLoading: userLoading } = useQuery<User>({
    queryKey: [`/api/users/${targetUserId}`],
    enabled: isAuthenticated && !!targetUserId,
  });

  const { data: userPosts, isLoading: postsLoading } = useQuery<PostWithUser[]>({
    queryKey: [`/api/users/${targetUserId}/posts`],
    enabled: isAuthenticated && !!targetUserId,
  });

  if (authLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-white" />;
  }

  const displayUser = profileUser || currentUser;

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-gray-200 z-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {!isOwnProfile && (
              <button onClick={() => window.history.back()}>
                <ArrowLeft className="h-6 w-6 text-gray-700" />
              </button>
            )}
            <h1 className="text-lg font-semibold text-foodio-dark">
              {displayUser?.firstName || displayUser?.email || 'Profile'}
            </h1>
          </div>
          {isOwnProfile && (
            <Settings className="h-6 w-6 text-gray-700" />
          )}
        </div>
      </header>

      {/* Profile Section */}
      <div className="px-4 py-6">
        {userLoading ? (
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <Skeleton className="w-20 h-20 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
            <Skeleton className="h-16 w-full" />
          </div>
        ) : (
          <>
            <div className="flex items-center space-x-4 mb-4">
              <img
                src={displayUser?.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayUser?.email}`}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover"
              />
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900">
                  {displayUser?.firstName && displayUser?.lastName
                    ? `${displayUser.firstName} ${displayUser.lastName}`
                    : displayUser?.email
                  }
                </h2>
                <p className="text-gray-600">{displayUser?.bio || "Food enthusiast"}</p>
                {displayUser?.location && (
                  <p className="text-sm text-gray-500">{displayUser.location}</p>
                )}
              </div>
            </div>

            <div className="flex space-x-8 mb-6">
              <div className="text-center">
                <div className="font-semibold text-lg">{userPosts?.length || 0}</div>
                <div className="text-gray-600 text-sm">posts</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-lg">0</div>
                <div className="text-gray-600 text-sm">followers</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-lg">0</div>
                <div className="text-gray-600 text-sm">following</div>
              </div>
            </div>

            {displayUser?.favoriteCuisines && displayUser.favoriteCuisines.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Favorite Cuisines</h3>
                <div className="flex flex-wrap gap-2">
                  {displayUser.favoriteCuisines.map((cuisine, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-foodio-orange/10 text-foodio-orange rounded-full text-sm"
                    >
                      {cuisine}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {isOwnProfile ? (
              <Button className="w-full bg-gray-100 text-gray-900 hover:bg-gray-200">
                Edit Profile
              </Button>
            ) : (
              <Button className="w-full bg-foodio-orange hover:bg-foodio-orange-dark text-white">
                Follow
              </Button>
            )}
          </>
        )}
      </div>

      {/* Posts Grid */}
      <div className="border-t border-gray-200">
        <div className="flex items-center justify-center py-3 border-b border-gray-100">
          <Grid3X3 className="h-5 w-5 text-gray-600" />
        </div>

        <div className="grid grid-cols-3 gap-1">
          {postsLoading ? (
            <>
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="aspect-square" />
              ))}
            </>
          ) : userPosts?.length === 0 ? (
            <div className="col-span-3 text-center py-16">
              <div className="text-gray-400 mb-2">No posts yet</div>
              {isOwnProfile && (
                <p className="text-gray-600 text-sm">
                  Share your first food photo to get started!
                </p>
              )}
            </div>
          ) : (
            userPosts?.map((post) => (
              <div key={post.id} className="aspect-square relative group cursor-pointer">
                <img
                  src={post.imageUrl}
                  alt={post.caption || 'Post'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                  <div className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Heart className="h-5 w-5 fill-white" />
                      <span className="text-sm font-semibold">{post.likesCount || 0}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageCircle className="h-5 w-5 fill-white" />
                      <span className="text-sm font-semibold">{post.commentsCount || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation currentUserId={currentUser?.id} />
    </div>
  );
}
