import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PostCard } from "@/components/PostCard";
import { Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BottomNavigation } from "@/components/BottomNavigation";
import { useAuth } from "@/hooks/useAuth";

export default function Foodies() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("feed");

  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ["/api/posts/foodies"],
  });

  const { data: reposts, isLoading: repostsLoading } = useQuery({
    queryKey: ["/api/reposts"],
  });

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10 px-4 py-3">
        <h1 className="text-xl font-bold text-center">Foodies</h1>
        <p className="text-sm text-gray-600 text-center mt-1">
          Discover content from our community
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-gray-100 mx-4 mt-4 rounded-lg">
          <TabsTrigger value="feed" className="rounded-md">Feed</TabsTrigger>
          <TabsTrigger value="reels" className="rounded-md">Reels</TabsTrigger>
          <TabsTrigger value="reposts" className="rounded-md">Reposts</TabsTrigger>
        </TabsList>

        {/* Feed Tab */}
        <TabsContent value="feed" className="mt-0">
          <div className="space-y-0">
            {postsLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
              </div>
            ) : posts && posts.length > 0 ? (
              posts.map((post: any) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUserId={user?.id || ""}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl">🍽️</span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
                <p className="text-gray-600 text-center text-sm">
                  Our foodies team content will appear here soon
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Reels Tab */}
        <TabsContent value="reels" className="mt-0">
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">🎥</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Coming Soon</h3>
            <p className="text-gray-600 text-center text-sm">
              Video reels feature will be available soon
            </p>
          </div>
        </TabsContent>

        {/* Reposts Tab */}
        <TabsContent value="reposts" className="mt-0">
          <div className="space-y-0">
            {repostsLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
              </div>
            ) : reposts && reposts.length > 0 ? (
              reposts.map((repost: any) => (
                <div key={`${repost.id}-${repost.userId}`} className="border-b border-gray-100">
                  {/* Repost Header */}
                  <div className="px-4 py-3 flex items-center space-x-3 bg-purple-50">
                    <img
                      src={repost.user.profileImageUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face'}
                      alt={`${repost.user.firstName} ${repost.user.lastName}`}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-sm">
                          {repost.user.firstName} {repost.user.lastName}
                        </span>
                        <span className="text-purple-600 text-xs">reposted</span>
                      </div>
                      {repost.repostNote && (
                        <p className="text-sm text-gray-700 mt-1">"{repost.repostNote}"</p>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(repost.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {/* Original Post */}
                  <PostCard post={repost.originalPost} currentUserId={user?.id || ""} />
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl">🔄</span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No reposts yet</h3>
                <p className="text-gray-600 text-center text-sm">
                  When foodies repost content, you'll see it here
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Bottom spacing for navigation */}
      <div className="h-20"></div>

      {/* Bottom Navigation */}
      <BottomNavigation currentUserId={user?.id || ""} />
    </div>
  );
}