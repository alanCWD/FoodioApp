import { useState } from "react";
import { Repeat2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { FloatingRepostBubble } from "@/components/FloatingRepostBubble";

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
  const [showFloatingBubble, setShowFloatingBubble] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const repostMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/posts/${postId}/repost`, {});
    },
    onSuccess: (data: any) => {
      // Invalidate posts queries to refresh the feed
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      
      // Show floating bubble animation for all repost actions
      console.log("Setting showFloatingBubble to true");
      setShowFloatingBubble(true);
      
      if (data?.isReposted) {
        toast({
          title: "Post reposted!",
          description: "The post has been shared to your profile",
        });
      } else {
        toast({
          title: "Repost removed",
          description: "The repost has been removed from your profile",
        });
      }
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
    <>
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

      <FloatingRepostBubble 
        show={showFloatingBubble}
        onComplete={() => setShowFloatingBubble(false)}
      />
    </>
  );
}