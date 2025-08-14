import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PostWithUser } from "@shared/schema";
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, MapPin, Repeat2 } from "lucide-react";
import { RepostButton } from "@/components/RepostButton";
import { formatDistanceToNow } from "date-fns";

interface PostCardProps {
  post: PostWithUser;
  currentUserId?: string;
}

export function PostCard({ post, currentUserId }: PostCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [showFullCaption, setShowFullCaption] = useState(false);
  const [isEditingRepost, setIsEditingRepost] = useState(false);
  const [repostComment, setRepostComment] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/posts/${post.id}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to like post",
        variant: "destructive",
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/posts/${post.id}/save`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to save post",
        variant: "destructive",
      });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      await apiRequest("POST", `/api/posts/${post.id}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/posts/${post.id}/comments`] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setNewComment("");
      toast({
        title: "Success",
        description: "Comment added successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive",
      });
    },
  });

  const handleRepostWithComment = async () => {
    try {
      const result = await apiRequest("POST", `/api/posts/${post.id}/repost`, { 
        repostNote: repostComment.trim() || null 
      });
      
      // Update cache with the actual server response
      queryClient.setQueryData(["/api/posts"], (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.map((p: any) => 
          p.id === post.id 
            ? { 
                ...p, 
                isReposted: result.isReposted,
                repostsCount: result.isReposted 
                  ? (p.repostsCount || 0) + 1 
                  : Math.max((p.repostsCount || 0) - 1, 0)
              }
            : p
        );
      });
      
      setIsEditingRepost(false);
      setRepostComment("");
      setShowEmojiPicker(false);
      
      toast({
        title: "Success",
        description: result.isReposted ? "Post shared to your followers!" : "Post unshared",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to share post",
        variant: "destructive",
      });
    }
  };

  const shareToInstagramMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/posts/${post.id}/share-instagram`);
      return response;
    },
    onSuccess: (data) => {
      if (data.status === "configuration_needed") {
        toast({
          title: "Instagram Setup Required",
          description: "Instagram API credentials need to be configured for @foodio.victoria",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Shared to Instagram",
          description: "Post forwarded to @foodio.victoria Instagram account",
        });
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Instagram Share Failed",
        description: "Instagram API integration requires setup. Contact support for @foodio.victoria access.",
        variant: "destructive",
      });
    },
  });

  const handleLike = () => {
    if (!currentUserId) return;
    likeMutation.mutate();
  };

  const handleSave = () => {
    if (!currentUserId) return;
    saveMutation.mutate();
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !newComment.trim()) return;
    commentMutation.mutate(newComment.trim());
  };

  const handleShareToInstagram = () => {
    shareToInstagramMutation.mutate();
  };

  return (
    <article className="bg-white mb-6">
      {/* Post Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-3">
          <button onClick={() => window.location.href = `/profile/${post.user.id}`}>
            <img
              src={post.user.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user.email}`}
              alt={post.user.firstName || post.user.email || 'User'}
              className="w-8 h-8 rounded-full object-cover hover:ring-2 hover:ring-gray-300 transition-all"
            />
          </button>
          <div>
            <button 
              onClick={() => window.location.href = `/profile/${post.user.id}`}
              className="font-semibold text-sm hover:text-gray-600 transition-colors"
            >
              {post.user.firstName && post.user.lastName
                ? `${post.user.firstName} ${post.user.lastName}`
                : post.user.email
              }
            </button>
            {(post.location || post.cuisine) && (
              <div className="flex items-center space-x-1">
                {post.location && (
                  <>
                    <MapPin className="h-3 w-3 text-gray-500" />
                    <span className="text-xs text-gray-500">{post.location}</span>
                  </>
                )}
                {post.location && post.cuisine && (
                  <span className="text-xs text-gray-500">•</span>
                )}
                {post.cuisine && (
                  <span className="text-xs text-gray-500">{post.cuisine}</span>
                )}
              </div>
            )}
          </div>
        </div>
        <MoreHorizontal className="h-5 w-5 text-gray-600" />
      </div>

      {/* Post Image */}
      <div className="relative">
        <img
          src={post.imageUrl}
          alt={post.caption || 'Post'}
          className="w-full aspect-square object-cover"
        />
        {/* Floating bubble overlay */}
        {post.isReposted && (
          <div className="absolute bottom-3 left-3 z-10">
            {isEditingRepost ? (
              <div className="relative bg-white rounded-2xl px-3 py-2 shadow-2xl border border-gray-200 ring-2 ring-purple-100 min-w-48">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-sm">💬</span>
                  </div>
                  <div className="flex-1 relative">
                    <Input
                      type="text"
                      placeholder="Add comment or emoji..."
                      value={repostComment}
                      onChange={(e) => setRepostComment(e.target.value)}
                      className="text-xs border-0 p-0 h-auto focus-visible:ring-0 bg-transparent"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleRepostWithComment();
                        } else if (e.key === 'Escape') {
                          setIsEditingRepost(false);
                          setRepostComment("");
                        }
                      }}
                      onBlur={() => {
                        if (!repostComment.trim()) {
                          setIsEditingRepost(false);
                        }
                      }}
                    />
                    <button
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="absolute right-0 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      type="button"
                    >
                      😊
                    </button>
                  </div>
                </div>
                
                {/* Emoji picker */}
                {showEmojiPicker && (
                  <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg border p-2 grid grid-cols-8 gap-1 text-lg">
                    {['😀', '😂', '😍', '🥰', '😋', '🤤', '👍', '❤️', '🔥', '💯', '🙌', '👏', '🤩', '😴', '🤔', '😎'].map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => {
                          setRepostComment(repostComment + emoji);
                          setShowEmojiPicker(false);
                        }}
                        className="hover:bg-gray-100 p-1 rounded"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
                
                {/* Action buttons */}
                {repostComment.trim() && (
                  <div className="flex justify-end mt-2 space-x-2">
                    <button
                      onClick={() => {
                        setIsEditingRepost(false);
                        setRepostComment("");
                      }}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleRepostWithComment}
                      className="text-xs text-purple-600 hover:text-purple-700 font-medium"
                    >
                      Share
                    </button>
                  </div>
                )}
                
                {/* Purple repost icon badge */}
                <div className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-1.5 shadow-lg ring-2 ring-white">
                  <Repeat2 className="h-3 w-3 text-white" />
                </div>
              </div>
            ) : (
              <button 
                onClick={() => {
                  setIsEditingRepost(true);
                  console.log('Bubble clicked, entering edit mode');
                }}
                className="relative bg-white rounded-2xl px-3 py-2 shadow-2xl border border-gray-200 ring-2 ring-purple-100 animate-pulse hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-sm">💬</span>
                  </div>
                  <span className="text-xs text-gray-600 font-medium whitespace-nowrap">write a comment</span>
                </div>
                
                {/* Purple repost icon badge */}
                <div className="absolute -bottom-1 -right-1 bg-purple-600 rounded-full p-1.5 shadow-lg ring-2 ring-white">
                  <Repeat2 className="h-3 w-3 text-white" />
                </div>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLike}
              disabled={likeMutation.isPending}
              className="disabled:opacity-50"
            >
              <Heart
                className={`h-6 w-6 ${
                  post.isLiked
                    ? "fill-red-500 text-red-500"
                    : "text-gray-700 hover:text-red-500"
                } transition-colors`}
              />
            </button>
            <button onClick={() => setShowComments(!showComments)}>
              <MessageCircle className="h-6 w-6 text-gray-700 hover:text-gray-600" />
            </button>
            <RepostButton 
              postId={post.id}
              repostsCount={post.repostsCount || 0}
              isReposted={post.isReposted}
            />
            <button 
              onClick={handleShareToInstagram}
              disabled={shareToInstagramMutation.isPending}
              className="disabled:opacity-50"
              title="Share to @foodio.victoria Instagram"
            >
              <Send className="h-6 w-6 text-gray-700 hover:text-gray-600" />
            </button>
          </div>
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="disabled:opacity-50"
          >
            <Bookmark
              className={`h-6 w-6 ${
                post.isSaved
                  ? "fill-gray-700 text-gray-700"
                  : "text-gray-700 hover:text-gray-600"
              } transition-colors`}
            />
          </button>
        </div>

        {/* Likes */}
        <p className="font-semibold text-sm mb-2">
          {post.likesCount} {post.likesCount === 1 ? "like" : "likes"}
        </p>

        {/* Caption */}
        {post.caption && (
          <div className="text-sm mb-2">
            <button 
              onClick={() => window.location.href = `/profile/${post.user.id}`}
              className="font-semibold hover:text-gray-600 transition-colors"
            >
              {post.user.firstName && post.user.lastName
                ? `${post.user.firstName} ${post.user.lastName}`
                : post.user.email
              }
            </button>
            <span className="ml-2">
              {post.caption.length > 125 ? (
                <>
                  {showFullCaption ? post.caption : `${post.caption.slice(0, 125)}...`}
                  <button
                    onClick={() => setShowFullCaption(!showFullCaption)}
                    className="ml-1 text-gray-500 font-normal"
                  >
                    {showFullCaption ? "less" : "more"}
                  </button>
                </>
              ) : (
                post.caption
              )}
            </span>
          </div>
        )}

        {/* Hashtags */}
        {post.hashtags && post.hashtags.length > 0 && (
          <div className="text-sm mb-2 flex flex-wrap gap-1">
            {post.hashtags.map((hashtag, index) => (
              <button 
                key={index} 
                className="text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap"
                onClick={() => {
                  // In a real app, this would navigate to hashtag search results
                  console.log(`Searching for hashtag: ${hashtag}`);
                }}
              >
                {hashtag.startsWith('#') ? hashtag : `#${hashtag}`}
              </button>
            ))}
          </div>
        )}

        {/* Comments Preview */}
        {post.commentsCount > 0 && (
          <button
            onClick={() => setShowComments(!showComments)}
            className="text-gray-500 text-sm mb-2"
          >
            View all {post.commentsCount} comments
          </button>
        )}

        {/* Latest Comments */}
        {post.comments.slice(0, 2).map((comment) => (
          <div key={comment.id} className="text-sm mb-1">
            <button 
              onClick={() => window.location.href = `/profile/${comment.user.id}`}
              className="font-semibold hover:text-gray-600 transition-colors"
            >
              {comment.user.firstName && comment.user.lastName
                ? `${comment.user.firstName} ${comment.user.lastName}`
                : comment.user.email
              }
            </button>
            <span className="ml-2">{comment.content}</span>
          </div>
        ))}

        {/* Expanded Comments Section */}
        {showComments && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="space-y-3 mb-3">
              {post.comments.slice(2).map((comment) => (
                <div key={comment.id} className="text-sm">
                  <div className="flex items-start space-x-2">
                    <img
                      src={comment.user.profileImageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user.email}`}
                      alt={comment.user.firstName || comment.user.email || 'User'}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <button 
                        onClick={() => window.location.href = `/profile/${comment.user.id}`}
                        className="font-semibold hover:text-gray-600 transition-colors"
                      >
                        {comment.user.firstName && comment.user.lastName
                          ? `${comment.user.firstName} ${comment.user.lastName}`
                          : comment.user.email
                        }
                      </button>
                      <span className="ml-2">{comment.content}</span>
                      <div className="text-xs text-gray-500 mt-1 flex items-center space-x-4">
                        <span>{formatDistanceToNow(new Date(comment.createdAt!), { addSuffix: true })}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timestamp */}
        <p className="text-xs text-gray-500 mb-2">
          {formatDistanceToNow(new Date(post.createdAt!), { addSuffix: true })}
        </p>

        {/* Add Comment - Always show when logged in and comments opened */}
        {currentUserId && showComments && (
          <form onSubmit={handleComment} className="flex items-center space-x-2 mt-2 pt-3 border-t border-gray-100">
            <Input
              type="text"
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1 border-0 p-0 text-sm focus-visible:ring-0"
              autoFocus={showComments}
            />
            {newComment.trim() && (
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                disabled={commentMutation.isPending}
                className="text-foodio-orange hover:text-foodio-orange-dark p-0"
              >
                Post
              </Button>
            )}
          </form>
        )}


      </div>
    </article>
  );
}
