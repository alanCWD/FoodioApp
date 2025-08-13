import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { VideoReviewWithUser } from "@shared/schema";
import { Heart, MessageCircle, Eye, Star, Play, Clock, MapPin } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { BottomNavigation } from "@/components/BottomNavigation";
import { CreatePostModal } from "@/components/CreatePostModal";
import { useAuth } from "@/hooks/useAuth";

export default function VideoReviews() {
  const [likedReviews, setLikedReviews] = useState<Set<string>>(new Set());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: videoReviews, isLoading } = useQuery<VideoReviewWithUser[]>({
    queryKey: ["/api/video-reviews"],
  });

  const likeMutation = useMutation({
    mutationFn: async ({ reviewId, action }: { reviewId: string; action: 'like' | 'unlike' }) => {
      if (action === 'like') {
        return apiRequest(`/api/video-reviews/${reviewId}/like`, {
          method: "POST",
        });
      } else {
        return apiRequest(`/api/video-reviews/${reviewId}/like`, {
          method: "DELETE",
        });
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/video-reviews"] });
      setLikedReviews(prev => {
        const newSet = new Set(prev);
        if (variables.action === 'like') {
          newSet.add(variables.reviewId);
        } else {
          newSet.delete(variables.reviewId);
        }
        return newSet;
      });
    },
  });

  const handleLike = (reviewId: string, isCurrentlyLiked: boolean) => {
    likeMutation.mutate({
      reviewId,
      action: isCurrentlyLiked ? 'unlike' : 'like'
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen relative">
        <div className="px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Video Reviews</h1>
            <Button disabled>Loading...</Button>
          </div>
          <div className="grid gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-64 bg-gray-200 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        <BottomNavigation 
          currentUserId={user?.id} 
          onCreatePost={() => setShowCreateModal(true)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      <div className="px-4 py-8 pb-20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Video Reviews</h1>
            <p className="text-gray-600 mt-2">Discover amazing food experiences through video reviews</p>
          </div>
          <Link href="/video-reviews/create">
            <Button className="bg-foodio-orange hover:bg-foodio-orange-dark">
              Create Review
            </Button>
          </Link>
        </div>

        {!videoReviews || videoReviews.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Play className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No video reviews yet</h3>
              <p className="text-gray-600 mb-6">Be the first to share your dining experience with a video review!</p>
              <Link href="/video-reviews/create">
                <Button className="bg-foodio-orange hover:bg-foodio-orange-dark">
                  Create First Review
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {videoReviews.map((review) => {
              const isLiked = likedReviews.has(review.id) || review.isLiked;
              
              return (
                <Card key={review.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className="p-0">
                    {/* Video Thumbnail */}
                    <div className="relative">
                      <img
                        src={review.thumbnailUrl}
                        alt={review.title}
                        className="w-full h-64 object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                        <Play className="h-16 w-16 text-white opacity-80" />
                      </div>
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                        {review.duration ? formatDuration(review.duration) : '0:00'}
                      </div>
                      <div className="absolute top-2 right-2">
                        <Badge variant="secondary" className="bg-black bg-opacity-70 text-white border-none">
                          <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
                          {review.rating}/5
                        </Badge>
                      </div>
                    </div>

                    <div className="p-6">
                      {/* User Info */}
                      <div className="flex items-center gap-3 mb-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={review.user.profileImageUrl || ''} />
                          <AvatarFallback>
                            {review.user.firstName?.[0]}{review.user.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">
                            {review.user.firstName} {review.user.lastName}
                          </p>
                          <p className="text-sm text-gray-600">{formatTimeAgo(review.createdAt)}</p>
                        </div>
                      </div>

                      {/* Review Content */}
                      <div className="mb-4">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{review.title}</h3>
                        {review.description && (
                          <p className="text-gray-600 mb-3">{review.description}</p>
                        )}
                        
                        {/* Review Details */}
                        <div className="flex flex-wrap gap-3 mb-3">
                          {review.cuisine && (
                            <Badge variant="outline">{review.cuisine}</Badge>
                          )}
                          {review.priceRange && (
                            <Badge variant="outline">{review.priceRange}</Badge>
                          )}
                          {review.dishReviewed && (
                            <Badge variant="outline">🍽️ {review.dishReviewed}</Badge>
                          )}
                        </div>

                        {/* Location */}
                        {review.location && (
                          <div className="flex items-center gap-1 text-sm text-gray-600 mb-3">
                            <MapPin className="h-4 w-4" />
                            {review.location}
                          </div>
                        )}

                        {/* Tags */}
                        {review.tags && review.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {review.tags.map((tag, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      <Separator className="mb-4" />

                      {/* Engagement Stats */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                          <button
                            onClick={() => handleLike(review.id, isLiked)}
                            className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition-colors"
                            disabled={likeMutation.isPending}
                          >
                            <Heart 
                              className={`h-5 w-5 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} 
                            />
                            <span>{review.likesCount || 0}</span>
                          </button>
                          
                          <div className="flex items-center gap-2 text-gray-600">
                            <MessageCircle className="h-5 w-5" />
                            <span>{review.commentsCount || 0}</span>
                          </div>
                          
                          <div className="flex items-center gap-2 text-gray-600">
                            <Eye className="h-5 w-5" />
                            <span>{review.viewsCount || 0}</span>
                          </div>
                        </div>

                        {review.businessProfile && (
                          <Link href={`/business/${review.businessProfile.id}`}>
                            <Button variant="outline" size="sm">
                              Visit Restaurant
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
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