import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { insertVideoReviewSchema, type BusinessProfile } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Star, Video, MapPin, Mic } from "lucide-react";

const createVideoReviewSchema = insertVideoReviewSchema.extend({
  rating: z.number().min(1).max(5),
  title: z.string().min(1, "Title is required"),
  videoUrl: z.string().min(1, "Video is required"),
  thumbnailUrl: z.string().min(1, "Thumbnail is required"),
});

type CreateVideoReviewForm = z.infer<typeof createVideoReviewSchema>;

const cuisineTypes = [
  "Italian", "Chinese", "Japanese", "Mexican", "Indian", "Thai", "French", 
  "Mediterranean", "American", "Korean", "Vietnamese", "Greek", "Spanish", 
  "Lebanese", "Ethiopian", "Moroccan", "Brazilian", "Peruvian", "Fusion"
];

const priceRanges = [
  { value: "$", label: "$ - Budget friendly" },
  { value: "$$", label: "$$ - Moderate" },
  { value: "$$$", label: "$$$ - Expensive" },
  { value: "$$$$", label: "$$$$ - Very expensive" },
];

const commonTags = [
  "great-service", "romantic", "family-friendly", "casual-dining", "fine-dining",
  "outdoor-seating", "good-for-groups", "date-night", "business-lunch", "brunch",
  "late-night", "vegetarian-friendly", "vegan-options", "gluten-free", "kid-friendly"
];

export default function CreateVideoReview() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [thumbnailUrl, setThumbnailUrl] = useState<string>("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [recordingStep, setRecordingStep] = useState<'setup' | 'recording' | 'completed'>('setup');

  // VocalVideo session creation mutation
  const createSessionMutation = useMutation({
    mutationFn: async (data: { businessId: string; dishName: string }) => {
      const response = await fetch("/api/video-reviews/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create session");
      return await response.json();
    },
    onSuccess: (result) => {
      setSessionId(result.sessionId);
      setRecordingStep('recording');
      // Open VocalVideo in new window/tab for mobile recording
      window.open(result.recordingUrl, '_blank');
      // Start polling for completion
      pollSessionStatus(result.sessionId);
    },
    onError: (error) => {
      toast({
        title: "Recording Failed",
        description: "Failed to start video recording session",
        variant: "destructive",
      });
    },
  });

  // Poll session status to detect completion
  const pollSessionStatus = async (sessionId: string) => {
    const maxAttempts = 60; // 5 minutes max
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await fetch(`/api/video-reviews/session/${sessionId}`);
        if (!response.ok) throw new Error("Failed to get session");
        const result = await response.json();
        
        if (result.session.status === 'completed') {
          setVideoUrl(result.session.videoUrl);
          setThumbnailUrl(result.session.thumbnailUrl);
          setRecordingStep('completed');
          toast({
            title: "Recording Complete!",
            description: "Your video has been recorded successfully",
          });
          return;
        }
        
        if (result.session.status === 'failed') {
          toast({
            title: "Recording Failed",
            description: "Video recording failed. Please try again.",
            variant: "destructive",
          });
          setRecordingStep('setup');
          return;
        }

        // Continue polling if still recording
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 5000); // Poll every 5 seconds
        } else {
          toast({
            title: "Recording Timeout",
            description: "Recording is taking longer than expected. Please check your session.",
            variant: "destructive",
          });
          setRecordingStep('setup');
        }
      } catch (error) {
        console.error('Error polling session status:', error);
        setRecordingStep('setup');
      }
    };

    poll();
  };

  // Check for VocalVideo callback data on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const callbackSessionId = urlParams.get('sessionId');
    
    if (callbackSessionId) {
      setSessionId(callbackSessionId);
      pollSessionStatus(callbackSessionId);
    }
  }, []);

  const { data: businessProfiles } = useQuery<BusinessProfile[]>({
    queryKey: ["/api/business-profiles"],
  });

  const form = useForm<CreateVideoReviewForm>({
    resolver: zodResolver(createVideoReviewSchema),
    defaultValues: {
      title: "",
      description: "",
      rating: 5,
      cuisine: "",
      priceRange: "",
      dishReviewed: "",
      location: "",
      tags: [],
      businessProfileId: "",
      videoUrl: "",
      thumbnailUrl: "",
      duration: 0,
      isPublic: true,
    },
  });

  const completeVideoReviewMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/video-reviews/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          sessionId: sessionId
        }),
      });
      if (!response.ok) throw new Error("Failed to complete video review");
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Video review created and uploaded to YouTube!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/video-reviews"] });
      navigate("/video-reviews");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create video review. Please try again.",
        variant: "destructive",
      });
      console.error("Error creating video review:", error);
    },
  });

  const handleVocalVideoRecord = () => {
    // Get selected business and dish information
    const formValues = form.getValues();
    const businessId = formValues.businessProfileId;
    const dishName = formValues.dishReviewed;
    
    console.log("Form values:", { businessId, dishName, formValues });
    
    if (!businessId) {
      toast({
        title: "Select Restaurant",
        description: "Please select a restaurant before recording your video.",
        variant: "destructive",
      });
      return;
    }
    
    if (!dishName || dishName.trim() === '') {
      toast({
        title: "Enter Dish Name",
        description: "Please enter the name of the dish you're reviewing before recording.",
        variant: "destructive",
      });
      return;
    }

    // Create real VocalVideo session for recording
    createSessionMutation.mutate({ businessId, dishName: dishName.trim() });
  };

  const handleVocalVideoCallback = (videoData: { url: string; thumbnail: string; duration: number }) => {
    setVideoUrl(videoData.url);
    setThumbnailUrl(videoData.thumbnail);
    form.setValue('videoUrl', videoData.url);
    form.setValue('thumbnailUrl', videoData.thumbnail);
    form.setValue('duration', videoData.duration);
    setIsRecording(false);
    
    toast({
      title: "Video recorded!",
      description: "Your video has been recorded successfully.",
    });
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => {
      const newTags = prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag];
      form.setValue('tags', newTags);
      return newTags;
    });
  };

  const onSubmit = (data: CreateVideoReviewForm) => {
    if (!videoUrl) {
      toast({
        title: "Video required",
        description: "Please upload a video before submitting your review.",
        variant: "destructive",
      });
      return;
    }

    completeVideoReviewMutation.mutate({
      ...data,
      tags: selectedTags,
      videoUrl,
      thumbnailUrl,
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-6 w-6" />
              Create Video Review
            </CardTitle>
            <CardDescription>
              Share your dining experience with the Foodio community through a video review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2">Ready to Record Your Video Review?</h3>
                  <p className="text-sm text-blue-800">
                    First, select a restaurant and dish below, then click "Record Video Review" to start recording on your mobile device.
                  </p>
                </div>

                {/* Basic Info */}
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Review Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Amazing pasta at Little Italy!" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Tell us about your experience..."
                          className="resize-none"
                          rows={4}
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Share details about the food, service, and atmosphere
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Rating */}
                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rating</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => field.onChange(star)}
                              className="p-1"
                            >
                              <Star 
                                className={`h-6 w-6 ${
                                  star <= field.value 
                                    ? 'fill-yellow-400 text-yellow-400' 
                                    : 'text-gray-300'
                                }`} 
                              />
                            </button>
                          ))}
                          <span className="ml-2 text-sm text-gray-600">
                            {field.value}/5 stars
                          </span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Restaurant Selection */}
                <FormField
                  control={form.control}
                  name="businessProfileId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Restaurant *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a restaurant" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {businessProfiles?.map((profile) => (
                            <SelectItem key={profile.id} value={profile.id}>
                              {profile.businessName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select the restaurant you're reviewing (required for video recording)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Location and Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="cuisine"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cuisine Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select cuisine" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {cuisineTypes.map((cuisine) => (
                              <SelectItem key={cuisine} value={cuisine.toLowerCase()}>
                                {cuisine}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="priceRange"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price Range</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select price range" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {priceRanges.map((range) => (
                              <SelectItem key={range.value} value={range.value}>
                                {range.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Video Recording Section */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold">Video Recording</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Video className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    
                    {!videoUrl ? (
                      <div className="space-y-4">
                        <Button
                          type="button"
                          onClick={handleVocalVideoRecord}
                          disabled={isRecording}
                          className="bg-red-500 hover:bg-red-600 text-white"
                        >
                          <Mic className="h-4 w-4 mr-2" />
                          {isRecording ? "Recording..." : "Record Video Review"}
                        </Button>
                        <p className="text-xs text-gray-500">
                          Select restaurant and dish above, then tap to start recording
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="relative">
                          <img
                            src={thumbnailUrl}
                            alt="Video thumbnail"
                            className="w-full max-w-sm mx-auto rounded-lg"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Video className="h-8 w-8 text-white opacity-80" />
                          </div>
                        </div>
                        <p className="text-sm text-green-600">✅ Video recorded successfully</p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setVideoUrl("");
                            setThumbnailUrl("");
                            form.setValue('videoUrl', "");
                            form.setValue('thumbnailUrl', "");
                          }}
                        >
                          Record New Video
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="dishReviewed"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dish Reviewed *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Margherita Pizza, Beef Tacos" {...field} />
                      </FormControl>
                      <FormDescription>
                        What specific dish are you reviewing? (required for video recording)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Location
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Downtown Victoria, BC" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Tags */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold">Tags</Label>
                  <div className="flex flex-wrap gap-2">
                    {commonTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleTagToggle(tag)}
                        className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                          selectedTags.includes(tag)
                            ? 'bg-foodio-orange text-white border-foodio-orange'
                            : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">
                    Select tags that describe your experience
                  </p>
                </div>

                {/* Submit Button */}
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/video-reviews")}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 bg-foodio-orange hover:bg-foodio-orange-dark"
                    disabled={completeVideoReviewMutation.isPending || !videoUrl}
                  >
                    {completeVideoReviewMutation.isPending ? "Creating..." : "Create Review"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}