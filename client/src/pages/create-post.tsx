import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Camera, X } from "lucide-react";
import type { UploadResult } from "@uppy/core";
import type { BusinessProfile } from "@shared/schema";

export default function CreatePost() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [imageUrl, setImageUrl] = useState("");
  const [reviewTitle, setReviewTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [hashtags, setHashtags] = useState("");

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

  // Fetch business profiles for restaurant dropdown
  const { data: businessProfiles } = useQuery<BusinessProfile[]>({
    queryKey: ["/api/business-profiles"],
    enabled: isAuthenticated,
  });

  const createPostMutation = useMutation({
    mutationFn: async () => {
      if (!imageUrl) {
        throw new Error("Please select an image");
      }

      const hashtagsArray = hashtags
        .split("#")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      await apiRequest("POST", "/api/posts", {
        imageUrl,
        caption: description || reviewTitle || null,
        location: selectedRestaurant ? `Restaurant: ${selectedRestaurant}` : null,
        cuisine: null,
        hashtags: hashtagsArray.length > 0 ? hashtagsArray : null,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your post has been created!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setLocation("/");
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
        description: error.message || "Failed to create post",
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload");
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      setImageUrl(uploadedFile.uploadURL || "");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPostMutation.mutate();
  };

  const popularHashtags = [
    "#foodie", "#delicious", "#restaurant", "#VictoriaBC", "#localfood",
    "#foodporn", "#yummy", "#tasty", "#fresh", "#homemade", "#seasonal",
    "#organic", "#brunch", "#dinner", "#lunch", "#breakfast", "#dessert",
    "#cocktails", "#wine", "#coffee", "#instafood", "#foodstagram",
    "#victoriafoods", "#islandeats", "#pacificnorthwest", "#farmtotable",
    "#sustainable", "#glutenfree", "#vegan", "#vegetarian"
  ];

  if (authLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-white" />;
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-gray-200 z-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setLocation("/")}
            className="text-gray-700 hover:text-gray-900"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <h1 className="text-lg font-semibold">New Post</h1>
          <Button
            type="submit"
            form="create-post-form"
            disabled={!imageUrl || createPostMutation.isPending}
            className="bg-foodio-orange hover:bg-foodio-orange-dark text-sm px-4 py-2 h-auto"
          >
            {createPostMutation.isPending ? "Posting..." : "Share"}
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="p-4">
        <form id="create-post-form" onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload */}
          <div>
            <Label className="text-base font-medium">Photo</Label>
            <div className="mt-2">
              {!imageUrl ? (
                <ObjectUploader
                  maxNumberOfFiles={1}
                  maxFileSize={10485760} // 10MB
                  onGetUploadParameters={handleGetUploadParameters}
                  onComplete={handleUploadComplete}
                  buttonClassName="w-full h-auto p-0 bg-transparent hover:bg-transparent border-0"
                >
                  <div className="w-full aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:border-gray-400 transition-colors bg-gray-50">
                    <Camera className="h-12 w-12 text-gray-400 mb-2" />
                    <p className="text-gray-600 text-sm">Tap to add photo</p>
                  </div>
                </ObjectUploader>
              ) : (
                <div className="relative">
                  <img
                    src={imageUrl}
                    alt="Selected"
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1 hover:bg-opacity-70"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Review Title */}
          <div>
            <Label htmlFor="reviewTitle" className="text-base font-medium">Review Title</Label>
            <Input
              id="reviewTitle"
              type="text"
              placeholder="Give your review a catchy title..."
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="mt-2"
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be the main title for your review
            </p>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="text-base font-medium">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your experience, the food, atmosphere, or what makes this place special..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 min-h-[100px] resize-none"
              rows={4}
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be used for the YouTube video description
            </p>
          </div>

          {/* Restaurant */}
          <div>
            <Label htmlFor="restaurant" className="text-base font-medium">Restaurant</Label>
            <Select value={selectedRestaurant} onValueChange={setSelectedRestaurant}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select a restaurant..." />
              </SelectTrigger>
              <SelectContent>
                {businessProfiles?.map((restaurant) => (
                  <SelectItem key={restaurant.id} value={restaurant.businessName}>
                    {restaurant.businessName}
                  </SelectItem>
                )) ?? (
                  <>
                    <SelectItem value="Fisherman's Wharf Seafood Cafe">Fisherman's Wharf Seafood Cafe</SelectItem>
                    <SelectItem value="Beacon Hill Bistro">Beacon Hill Bistro</SelectItem>
                    <SelectItem value="Green Cuisine">Green Cuisine</SelectItem>
                    <SelectItem value="Blue Fox Cafe">Blue Fox Cafe</SelectItem>
                    <SelectItem value="Red Fish Blue Fish">Red Fish Blue Fish</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Hashtags */}
          <div>
            <Label htmlFor="hashtags" className="text-base font-medium">Hashtags</Label>
            <Input
              id="hashtags"
              type="text"
              placeholder="#foodie #delicious #VictoriaBC #localfood"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              className="mt-2"
            />
            <div className="mt-2">
              <p className="text-xs text-gray-500 mb-2">Popular hashtags (tap to add):</p>
              <div className="flex flex-wrap gap-1">
                {popularHashtags.slice(0, 12).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      if (!hashtags.includes(tag)) {
                        setHashtags(prev => prev ? `${prev} ${tag}` : tag);
                      }
                    }}
                    className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}