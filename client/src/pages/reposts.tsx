import { useQuery } from "@tanstack/react-query";
import { PostCard } from "@/components/PostCard";
import { Loader2 } from "lucide-react";

export default function Reposts() {
  const { data: reposts, isLoading } = useQuery({
    queryKey: ["/api/reposts"],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10 px-4 py-3">
        <h1 className="text-xl font-bold text-center">Foodie Reposts</h1>
        <p className="text-sm text-gray-600 text-center mt-1">
          See what foodies are sharing from the community
        </p>
      </div>

      {/* Reposts Feed */}
      <div className="space-y-0">
        {reposts && reposts.length > 0 ? (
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
              <PostCard post={repost.originalPost} />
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
    </div>
  );
}