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
import { ArrowLeft, Camera, MapPin, X } from "lucide-react";
import type { UploadResult } from "@uppy/core";
import type { BusinessProfile } from "@shared/schema";

export default function CreatePost() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [location, setLocationField] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [cuisine, setCuisine] = useState("");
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
        caption: caption || null,
        location: location || null,
        cuisine: cuisine || null,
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

  const cuisineOptions = [
    "Italian", "Asian", "Mexican", "French", "Japanese", "Korean", 
    "Indian", "Mediterranean", "American", "Thai", "Chinese", "Other"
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

          {/* Caption */}
          <div>
            <Label htmlFor="caption" className="text-base font-medium">Caption</Label>
            <Textarea
              id="caption"
              placeholder="Write a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="mt-2 min-h-[80px] resize-none"
              rows={3}
            />
          </div>

          {/* Location */}
          <div>
            <Label htmlFor="location" className="text-base font-medium">Location</Label>
            <div className="relative mt-2">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="location"
                type="text"
                placeholder="Add location (Victoria, BC)..."
                value={location}
                onChange={(e) => setLocationField(e.target.value)}
                className="pl-10"
              />
            </div>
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
                  <SelectItem key={restaurant.id} value={restaurant.id}>
                    {restaurant.name}
                  </SelectItem>
                )) ?? (
                  <>
                    <SelectItem value="fishermans-wharf">Fisherman's Wharf Seafood Cafe</SelectItem>
                    <SelectItem value="beacon-hill">Beacon Hill Bistro</SelectItem>
                    <SelectItem value="green-cuisine">Green Cuisine</SelectItem>
                    <SelectItem value="blue-fox-cafe">Blue Fox Cafe</SelectItem>
                    <SelectItem value="red-fish-blue-fish">Red Fish Blue Fish</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Cuisine */}
          <div>
            <Label htmlFor="cuisine" className="text-base font-medium">Cuisine Type</Label>
            <Select value={cuisine} onValueChange={setCuisine}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select cuisine type..." />
              </SelectTrigger>
              <SelectContent>
                {cuisineOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Hashtags */}
          <div>
            <Label htmlFor="hashtags" className="text-base font-medium">Hashtags</Label>
            <Input
              id="hashtags"
              type="text"
              placeholder="#foodie #delicious #restaurant"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              className="mt-2"
            />
            <p className="text-xs text-gray-500 mt-1">
              Separate hashtags with # (e.g., #foodie #delicious)
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}