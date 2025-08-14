import { useState } from "react";
import { Repeat2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [repostNote, setRepostNote] = useState("");
  const [showFloatingBubble, setShowFloatingBubble] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const repostMutation = useMutation({
    mutationFn: async ({ note }: { note?: string }) => {
      return await apiRequest(`/api/posts/${postId}/repost`, {
        method: "POST",
        body: JSON.stringify({ repostNote: note }),
      });
    },
    onSuccess: (data) => {
      // Invalidate posts queries to refresh the feed
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      
      setIsDialogOpen(false);
      setRepostNote("");
      
      if (data.isReposted) {
        setShowFloatingBubble(true);
      }
      
      toast({
        title: data.isReposted ? "Post reposted!" : "Repost removed",
        description: data.isReposted 
          ? "The post has been shared to your profile" 
          : "The repost has been removed from your profile",
      });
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
    if (isReposted) {
      // Direct unrepost without dialog
      repostMutation.mutate({});
    } else {
      // Show dialog for repost note
      setIsDialogOpen(true);
    }
  };

  const handleConfirmRepost = () => {
    repostMutation.mutate({ note: repostNote.trim() || undefined });
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleRepost}
        className={`flex items-center space-x-1 hover:bg-gray-100 dark:hover:bg-gray-800 ${className}`}
        disabled={repostMutation.isPending}
        data-testid={`button-repost-${postId}`}
      >
        <Repeat2 
          className={`h-6 w-6 transition-colors ${
            isReposted ? "text-green-600 fill-green-600" : "text-gray-700 hover:text-green-600"
          }`} 
        />
        {repostsCount > 0 && (
          <span 
            className={`text-sm font-medium ${
              isReposted ? "text-green-600" : "text-gray-700"
            }`}
            data-testid={`text-reposts-count-${postId}`}
          >
            {repostsCount}
          </span>
        )}
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Repost this content</DialogTitle>
            <DialogDescription>
              Share this post with your followers. You can add an optional note.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="repost-note">Add a note (optional)</Label>
              <Textarea
                id="repost-note"
                placeholder="What do you think about this?"
                value={repostNote}
                onChange={(e) => setRepostNote(e.target.value)}
                maxLength={280}
                className="resize-none"
                data-testid="input-repost-note"
              />
              <p className="text-xs text-gray-500 mt-1">
                {repostNote.length}/280 characters
              </p>
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              data-testid="button-cancel-repost"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmRepost}
              disabled={repostMutation.isPending}
              data-testid="button-confirm-repost"
            >
              {repostMutation.isPending ? "Reposting..." : "Repost"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FloatingRepostBubble 
        show={showFloatingBubble}
        onComplete={() => setShowFloatingBubble(false)}
      />
    </>
  );
}