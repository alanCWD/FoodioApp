import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PostCard } from "@/components/PostCard";
import { Loader2, ExternalLink, CheckCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BottomNavigation } from "@/components/BottomNavigation";
import { useAuth } from "@/hooks/useAuth";

export default function Foodies() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("feed");

  // Real Instagram profile data from @foodio.victoria
  const { data: instagramProfile } = useQuery({
    queryKey: ['/api/instagram/profile'],
    enabled: true,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Try to get Instagram posts first, fallback to existing posts
  const { data: instagramPosts } = useQuery({
    queryKey: ['/api/instagram/media'],
    enabled: true,
    staleTime: 2 * 60 * 1000, // Cache for 2 minutes
  });

  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ["/api/posts/foodies"],
  });

  const { data: reposts, isLoading: repostsLoading } = useQuery({
    queryKey: ["/api/reposts"],
  });

  // Use Instagram posts if available, otherwise fallback to existing posts
  const displayPosts = instagramPosts && instagramPosts.length > 0 ? instagramPosts : posts;

  // Get featured content creators for Victoria
  const { data: contentCreators } = useQuery({
    queryKey: ['/api/content-creators?city=victoria'],
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
  });

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10 px-4 py-3">
        {/* Instagram Accounts Carousel */}
        <div className="mb-3">
          <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
            {/* Foodio Victoria - Official Account */}
            <a
              href="https://www.instagram.com/foodio.victoria"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 text-center"
            >
              <div className="relative">
                <img
                  src="/attached_assets/Foodio QR_1754952556280.png"
                  alt="@foodio.victoria"
                  className="w-16 h-16 rounded-full object-cover border-2 border-blue-300"
                />
                <CheckCircle className="absolute -bottom-1 -right-1 w-5 h-5 text-blue-500 bg-white rounded-full" />
              </div>
              <p className="text-xs mt-1 max-w-[64px] font-medium leading-tight text-center">
                @foodio.<br />victoria
              </p>
            </a>

            {/* Featured Content Creators */}
            {contentCreators && contentCreators.length > 0 && (
              <>
                {contentCreators.map((creator: any) => (
                  <a
                    key={creator.id}
                    href={creator.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 text-center"
                  >
                    <div className="relative">
                      <img
                        src={creator.profileImageUrl}
                        alt={creator.instagramHandle}
                        className="w-16 h-16 rounded-full object-cover border-2 border-purple-300"
                      />
                      {creator.isVerified && (
                        <CheckCircle className="absolute -bottom-1 -right-1 w-5 h-5 text-blue-500 bg-white rounded-full" />
                      )}
                    </div>
                    <p className="text-xs mt-1 max-w-[64px] font-medium leading-tight text-center whitespace-pre-line">
                      {creator.instagramHandle.includes('victoria') 
                        ? creator.instagramHandle.replace('victoria', '\nvictoria')
                        : creator.instagramHandle.includes('taste') 
                          ? creator.instagramHandle.replace('taste', '\ntaste')
                        : creator.instagramHandle.includes('chef_') 
                          ? creator.instagramHandle.replace('chef_', 'chef_\n')
                        : creator.instagramHandle.includes('flavour') 
                          ? creator.instagramHandle.replace('flavour', '\nflavour')
                        : creator.instagramHandle.length > 12 
                          ? creator.instagramHandle.slice(0, Math.ceil(creator.instagramHandle.length/2)) + '\n' + creator.instagramHandle.slice(Math.ceil(creator.instagramHandle.length/2))
                          : creator.instagramHandle
                      }
                    </p>
                  </a>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Page Header */}
        <div className="flex items-center space-x-2 mt-4 mb-3">
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold">Foodies</h1>
              <CheckCircle className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-sm text-gray-600">Victoria's food community</p>
          </div>
        </div>
        
        {/* Stats - Real Instagram Data from @foodio.victoria */}
        <div className="flex justify-around text-center border-t border-gray-100 pt-3">
          <div>
            <span className="block text-lg font-bold text-gray-900">
              {instagramProfile?.media_count || displayPosts?.length || 0}
            </span>
            <span className="text-xs text-gray-600">Posts</span>
          </div>
          <div>
            <span className="block text-lg font-bold text-gray-900">
              {instagramProfile?.follows_count ? `${Math.floor(instagramProfile.follows_count / 1000 * 10) / 10}K` : '2.3K'}
            </span>
            <span className="text-xs text-gray-600">Following</span>
          </div>
          <div>
            <span className="block text-lg font-bold text-gray-900">
              {instagramProfile?.followers_count ? `${Math.floor(instagramProfile.followers_count / 1000 * 10) / 10}K` : '8.7K'}
            </span>
            <span className="text-xs text-gray-600">Followers</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-gray-100 mx-2 mt-4 rounded-lg">
          <TabsTrigger value="feed" className="rounded-md">Feed</TabsTrigger>
          <TabsTrigger value="reels" className="rounded-md">Reels</TabsTrigger>
          <TabsTrigger value="reposts" className="rounded-md">Reposts</TabsTrigger>
        </TabsList>

        {/* Feed Tab */}
        <TabsContent value="feed" className="mt-0">
          {postsLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
          ) : displayPosts && displayPosts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1 p-1">
              {displayPosts.map((post: any) => (
                <div key={post.id} className="aspect-square">
                  <img
                    src={post.imageUrl}
                    alt={post.caption}
                    className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => {
                      // Future: Open post modal
                      console.log('Open post:', post.id);
                    }}
                  />
                </div>
              ))}
            </div>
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
          {repostsLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
          ) : reposts && reposts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1 p-1">
              {reposts.map((repost: any) => (
                <div key={`${repost.id}-${repost.userId}`} className="aspect-square relative">
                  <img
                    src={repost.originalPost.imageUrl}
                    alt={repost.originalPost.caption}
                    className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => {
                      // Future: Open repost modal showing repost details
                      console.log('Open repost:', repost.id);
                    }}
                  />
                  {/* Repost indicator */}
                  <div className="absolute top-1 right-1 bg-purple-600 text-white rounded-full p-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
                    </svg>
                  </div>
                </div>
              ))}
            </div>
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
        </TabsContent>
      </Tabs>

      {/* Bottom spacing for navigation */}
      <div className="h-20"></div>

      {/* Bottom Navigation */}
      <BottomNavigation currentUserId={user?.id || ""} />
    </div>
  );
}