import { Repeat2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface RepostButtonProps {
  postId: string;
  repostsCount: number;
  isReposted?: boolean;
  className?: string;
}

export function RepostButton({ 
  postId, 
  repostsCount, 
  isReposted = false, 
  className = "" 
}: RepostButtonProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const repostMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/posts/${postId}/repost`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      return result;
    },
    onSuccess: (data: any) => {
      
      // Update the specific post in the cache with the new repost status
      queryClient.setQueryData(["/api/posts"], (oldData: any) => {
        if (!oldData) {
          console.log('No old data in cache');
          return oldData;
        }
        
        return oldData.map((post: any) => 
          post.id === postId 
            ? { 
                ...post, 
                isReposted: data.isReposted,
                repostsCount: data.isReposted 
                  ? (post.repostsCount || 0) + 1 
                  : Math.max((post.repostsCount || 0) - 1, 0)
              }
            : post
        );
      });
      
      // Don't invalidate immediately since we're updating cache directly
      // This prevents the bubble from flickering due to refetch
    },
    onError: (error) => {
      console.error("Repost error:", error);
      toast({
        title: "Error",
        description: "Failed to repost. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRepost = () => {
    // Direct repost/unrepost without dialog - just like Instagram
    repostMutation.mutate();
  };

  return (
    <button
      onClick={handleRepost}
      disabled={repostMutation.isPending}
      className={`flex items-center space-x-1 disabled:opacity-50 ${className}`}
      data-testid={`button-repost-${postId}`}
    >
      <Repeat2 
        className={`h-6 w-6 transition-colors ${
          isReposted ? "text-green-600 fill-green-600" : "text-gray-700 hover:text-green-600"
        }`} 
      />
      <span 
        className={`text-sm font-medium ${
          isReposted ? "text-green-600" : "text-gray-700"
        }`}
        data-testid={`text-reposts-count-${postId}`}
      >
        {repostsCount}
      </span>
    </button>
  );
}