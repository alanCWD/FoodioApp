import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Heart, MessageCircle, Share, BookmarkIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { StoryCircle } from "@/components/StoryCircle";
import { BottomNavigation } from "@/components/BottomNavigation";
import { CreatePostModal } from "@/components/CreatePostModal";

// Foodie collaborator data
interface FoodieCollaborator {
  id: string;
  name: string;
  instagramHandle: string;
  instagramUrl: string;
  profileImageUrl: string;
  bio: string;
  location: string;
  followerCount: string;
  specialties: string[];
  verified: boolean;
}

// Instagram-style post data
interface InstagramPost {
  id: string;
  foodieId: string;
  imageUrl: string;
  caption: string;
  likes: number;
  comments: number;
  timestamp: string;
  location?: string;
  hashtags: string[];
}

const FOODIE_COLLABORATORS: FoodieCollaborator[] = [
  {
    id: "victoria-food-scene",
    name: "Victoria Food Scene",
    instagramHandle: "@victoriafoodscene",
    instagramUrl: "https://www.instagram.com/victoriafoodscene/",
    profileImageUrl: "/attached_assets/victoria food scene_1754969211138.jpg",
    bio: "Showcasing the best eats and treats in beautiful Victoria, BC 🍽️",
    location: "Victoria, BC",
    followerCount: "12.5K",
    specialties: ["Local Restaurants", "Food Photography", "Brunch Spots"],
    verified: true,
  },
  {
    id: "foodio-team",
    name: "Foodio Team",
    instagramHandle: "@foodio.victoria",
    instagramUrl: "https://www.instagram.com/foodio.victoria/",
    profileImageUrl: "/attached_assets/Foodio QR_1754952556280.png",
    bio: "Your local food discovery platform 🍕 Connecting foodies with amazing restaurants",
    location: "Victoria, BC",
    followerCount: "8.2K",
    specialties: ["Food Reviews", "Restaurant Features", "Local Events"],
    verified: true,
  },
];

const SAMPLE_POSTS: InstagramPost[] = [
  {
    id: "post-1",
    foodieId: "victoria-food-scene",
    imageUrl: "/attached_assets/victoria food scene_1754969211138.jpg",
    caption: "Just discovered this incredible seafood spot at Fisherman's Wharf! 🦀 The Dungeness crab is absolutely divine. Fresh from the harbour to your plate! ✨",
    likes: 247,
    comments: 23,
    timestamp: "2h",
    location: "Fisherman's Wharf, Victoria",
    hashtags: ["#VictoriaFood", "#SeafoodLovers", "#FishermansWharf", "#LocalEats"],
  },
  {
    id: "post-2",
    foodieId: "foodio-team",
    imageUrl: "/attached_assets/Foodio QR_1754952556280.png",
    caption: "New restaurants are joining Foodio every week! 📱 Scan our QR codes to discover hidden gems in Victoria. What's your favorite local spot?",
    likes: 189,
    comments: 31,
    timestamp: "4h",
    location: "Victoria, BC",
    hashtags: ["#Foodio", "#VictoriaBC", "#LocalRestaurants", "#FoodDiscovery"],
  },
];

export default function Foodies() {
  const { user } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedFoodie, setSelectedFoodie] = useState<string | null>(null);

  const filteredPosts = selectedFoodie 
    ? SAMPLE_POSTS.filter(post => post.foodieId === selectedFoodie)
    : SAMPLE_POSTS;

  const handleLike = (postId: string) => {
    // In a real app, this would make an API call
    console.log("Liked post:", postId);
  };

  const handleComment = (postId: string) => {
    // In a real app, this would open a comment modal
    console.log("Comment on post:", postId);
  };

  const handleShare = (postId: string) => {
    // In a real app, this would open share options
    console.log("Share post:", postId);
  };

  const handleSave = (postId: string) => {
    // In a real app, this would save the post
    console.log("Save post:", postId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3">
          <h1 className="text-xl font-bold text-center">Foodies</h1>
          <p className="text-sm text-gray-500 text-center">Victoria Foodie Creators</p>
        </div>
      </div>

      {/* Collaborators Carousel */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex space-x-4 overflow-x-auto">
            {/* All Foodies Option */}
            <div className="flex-shrink-0 text-center">
              <button
                onClick={() => setSelectedFoodie(null)}
                className={`w-16 h-16 rounded-full border-2 flex items-center justify-center ${
                  selectedFoodie === null
                    ? "border-foodio-orange bg-foodio-orange text-white"
                    : "border-gray-300 bg-gray-100"
                }`}
              >
                <span className="text-sm font-medium">All</span>
              </button>
              <p className="text-xs mt-1 text-gray-600">All Posts</p>
            </div>

            {/* Individual Collaborators */}
            {FOODIE_COLLABORATORS.map((collaborator) => (
              <div key={collaborator.id} className="flex-shrink-0 text-center">
                <button
                  onClick={() => setSelectedFoodie(collaborator.id)}
                  className={`relative w-16 h-16 rounded-full border-2 overflow-hidden ${
                    selectedFoodie === collaborator.id
                      ? "border-foodio-orange"
                      : "border-gray-300"
                  }`}
                >
                  <img
                    src={collaborator.profileImageUrl}
                    alt={collaborator.name}
                    className="w-full h-full object-cover"
                  />
                  {collaborator.verified && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </button>
                <p className="text-xs mt-1 text-gray-600 truncate w-16">
                  {collaborator.name.split(' ')[0]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Collaborator Info */}
      {selectedFoodie && (
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-md mx-auto px-4 py-4">
            {FOODIE_COLLABORATORS.filter(c => c.id === selectedFoodie).map((collaborator) => (
              <div key={collaborator.id} className="flex items-start space-x-3">
                <img
                  src={collaborator.profileImageUrl}
                  alt={collaborator.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold">{collaborator.name}</h3>
                    {collaborator.verified && (
                      <Badge className="bg-blue-500 text-white text-xs">Verified</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{collaborator.instagramHandle}</p>
                  <p className="text-sm text-gray-700 mt-1">{collaborator.bio}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="text-sm text-gray-600">{collaborator.followerCount} followers</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(collaborator.instagramUrl, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-1" />
                      Instagram
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Posts Feed */}
      <div className="max-w-md mx-auto">
        {filteredPosts.map((post) => {
          const collaborator = FOODIE_COLLABORATORS.find(c => c.id === post.foodieId);
          
          return (
            <Card key={post.id} className="mb-4 mx-4 rounded-lg overflow-hidden shadow-sm">
              {/* Post Header */}
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center space-x-3">
                  <img
                    src={collaborator?.profileImageUrl}
                    alt={collaborator?.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-sm">{collaborator?.name}</p>
                    <p className="text-xs text-gray-500">{post.location}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{post.timestamp}</span>
              </div>

              {/* Post Image */}
              <div className="aspect-square">
                <img
                  src={post.imageUrl}
                  alt="Post content"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Post Actions */}
              <div className="p-3">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => handleLike(post.id)}
                      className="hover:text-red-500 transition-colors"
                    >
                      <Heart className="h-6 w-6" />
                    </button>
                    <button
                      onClick={() => handleComment(post.id)}
                      className="hover:text-gray-600 transition-colors"
                    >
                      <MessageCircle className="h-6 w-6" />
                    </button>
                    <button
                      onClick={() => handleShare(post.id)}
                      className="hover:text-gray-600 transition-colors"
                    >
                      <Share className="h-6 w-6" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleSave(post.id)}
                    className="hover:text-gray-600 transition-colors"
                  >
                    <BookmarkIcon className="h-6 w-6" />
                  </button>
                </div>

                {/* Likes */}
                <p className="font-semibold text-sm mb-2">{post.likes.toLocaleString()} likes</p>

                {/* Caption */}
                <div className="text-sm">
                  <span className="font-semibold">{collaborator?.instagramHandle}</span>
                  <span className="ml-1">{post.caption}</span>
                </div>

                {/* Comments Link */}
                <button className="text-sm text-gray-500 mt-1">
                  View all {post.comments} comments
                </button>

                {/* Hashtags */}
                <div className="mt-2">
                  {post.hashtags.map((tag, index) => (
                    <span key={index} className="text-sm text-blue-600 mr-2">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Bottom spacing for navigation */}
      <div className="h-20"></div>

      {/* Bottom Navigation */}
      <BottomNavigation
        currentUserId={user?.id?.toString() || ""}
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