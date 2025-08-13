import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { BottomNavigation } from "@/components/BottomNavigation";
import { CreatePostModal } from "@/components/CreatePostModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import type { User, PostWithUser } from "@shared/schema";
import { Search as SearchIcon, MapPin, Filter, ArrowLeft } from "lucide-react";

export default function Search() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "users" | "posts">("all");
  const [cuisineFilter, setCuisineFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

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

  const { data: searchUsers, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/search/users", { q: searchQuery }],
    enabled: isAuthenticated && searchQuery.length > 0 && (activeFilter === "all" || activeFilter === "users"),
  });

  const { data: searchPosts, isLoading: postsLoading } = useQuery<PostWithUser[]>({
    queryKey: ["/api/search/posts", { q: searchQuery, cuisine: cuisineFilter, location: locationFilter }],
    enabled: isAuthenticated && searchQuery.length > 0 && (activeFilter === "all" || activeFilter === "posts"),
  });

  if (authLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-white" />;
  }

  const cuisineOptions = ["Italian", "Asian", "Mexican", "French", "Japanese", "Korean", "Indian", "Mediterranean"];

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-gray-200 z-50 px-4 py-3">
        <div className="flex items-center space-x-3">
          <button onClick={() => window.history.back()}>
            <ArrowLeft className="h-6 w-6 text-gray-700" />
          </button>
          <div className="flex-1 relative">
            <Input
              type="text"
              placeholder="Search restaurants, cuisines, users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-100 border-0 rounded-lg py-2 px-4 pr-10"
            />
            <SearchIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          </div>
        </div>
      </header>

      {/* Filters */}
      {searchQuery && (
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex space-x-2 mb-3">
            <Button
              variant={activeFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilter("all")}
              className={activeFilter === "all" ? "bg-foodio-orange hover:bg-foodio-orange-dark" : ""}
            >
              All
            </Button>
            <Button
              variant={activeFilter === "users" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilter("users")}
              className={activeFilter === "users" ? "bg-foodio-orange hover:bg-foodio-orange-dark" : ""}
            >
              Users
            </Button>
            <Button
              variant={activeFilter === "posts" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilter("posts")}
              className={activeFilter === "posts" ? "bg-foodio-orange hover:bg-foodio-orange-dark" : ""}
            >
              Posts
            </Button>
          </div>

          {(activeFilter === "all" || activeFilter === "posts") && (
            <div className="flex space-x-2 overflow-x-auto">
              <Button
                variant={cuisineFilter === "" ? "default" : "outline"}
                size="sm"
                onClick={() => setCuisineFilter("")}
                className={`whitespace-nowrap ${cuisineFilter === "" ? "bg-foodio-orange hover:bg-foodio-orange-dark" : ""}`}
              >
                All Cuisines
              </Button>
              {cuisineOptions.map((cuisine) => (
                <Button
                  key={cuisine}
                  variant={cuisineFilter === cuisine ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCuisineFilter(cuisine)}
                  className={`whitespace-nowrap ${cuisineFilter === cuisine ? "bg-foodio-orange hover:bg-foodio-orange-dark" : ""}`}
                >
                  {cuisine}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <main className="pb-20">
        {!searchQuery ? (
          // Empty state / suggestions
          <div className="px-4 py-6">
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Quick Filters</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="justify-start space-x-2"
                  onClick={() => {
                    setSearchQuery("near me");
                    setActiveFilter("posts");
                  }}
                >
                  <MapPin className="h-4 w-4" />
                  <span>Near Me</span>
                </Button>
                <Button
                  variant="outline"
                  className="justify-start space-x-2"
                  onClick={() => {
                    setSearchQuery("trending");
                    setActiveFilter("posts");
                  }}
                >
                  <Filter className="h-4 w-4" />
                  <span>Trending</span>
                </Button>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3">Popular Cuisines</h3>
              <div className="flex flex-wrap gap-2">
                {cuisineOptions.slice(0, 6).map((cuisine) => (
                  <Button
                    key={cuisine}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery(cuisine);
                      setCuisineFilter(cuisine);
                      setActiveFilter("posts");
                    }}
                    className="text-sm"
                  >
                    {cuisine}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Suggested for you</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=foodcritic"
                    alt="Food Critic"
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-sm">food_critic_james</p>
                    <p className="text-gray-500 text-xs">Restaurant Critic • 125k followers</p>
                  </div>
                  <Button size="sm" className="bg-foodio-orange hover:bg-foodio-orange-dark">
                    Follow
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="px-4 py-4">
            {/* Users Results */}
            {(activeFilter === "all" || activeFilter === "users") && (
              <div className="mb-6">
                {usersLoading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex items-center space-x-3">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="space-y-1">
                          <Skeleton className="h-3 w-24" />
                          <Skeleton className="h-2 w-32" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : searchUsers && searchUsers.length > 0 ? (
                  <>
                    <h3 className="font-semibold mb-3">Users</h3>
                    <div className="space-y-4">
                      {searchUsers.map((searchUser) => (
                        <div key={searchUser.id} className="flex items-center space-x-3">
                          <img
                            src={searchUser.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${searchUser.email}`}
                            alt={searchUser.firstName || searchUser.email || 'User'}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <p className="font-semibold text-sm">
                              {searchUser.firstName && searchUser.lastName
                                ? `${searchUser.firstName} ${searchUser.lastName}`
                                : searchUser.email
                              }
                            </p>
                            <p className="text-gray-500 text-xs">
                              {searchUser.bio || "Food enthusiast"}
                            </p>
                          </div>
                          <Button size="sm" className="bg-foodio-orange hover:bg-foodio-orange-dark">
                            Follow
                          </Button>
                        </div>
                      ))}
                    </div>
                  </>
                ) : activeFilter === "users" ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No users found for "{searchQuery}"</p>
                  </div>
                ) : null}
              </div>
            )}

            {/* Posts Results */}
            {(activeFilter === "all" || activeFilter === "posts") && (
              <div>
                {postsLoading ? (
                  <div className="grid grid-cols-3 gap-1">
                    {[...Array(6)].map((_, i) => (
                      <Skeleton key={i} className="aspect-square" />
                    ))}
                  </div>
                ) : searchPosts && searchPosts.length > 0 ? (
                  <>
                    {activeFilter === "all" && <h3 className="font-semibold mb-3">Posts</h3>}
                    <div className="grid grid-cols-3 gap-1">
                      {searchPosts.map((post) => (
                        <div key={post.id} className="aspect-square relative group cursor-pointer">
                          <img
                            src={post.imageUrl}
                            alt={post.caption || 'Post'}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                            <div className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center space-x-4">
                              <div className="flex items-center space-x-1">
                                <span className="text-sm font-semibold">{post.likesCount}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <span className="text-sm font-semibold">{post.commentsCount}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : activeFilter === "posts" ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No posts found for "{searchQuery}"</p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation 
        currentUserId={user?.id} 
        onCreatePost={() => setShowCreateModal(true)}
      />

      {/* Create Post Modal */}
      {showCreateModal && (
        <CreatePostModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => setShowCreateModal(false)}
        />
      )}
    </div>
  );
}
