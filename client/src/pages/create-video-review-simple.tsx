import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { z } from "zod";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Video, Mic, Star } from "lucide-react";
import type { BusinessProfile } from "@shared/schema";

const createVideoReviewSchema = z.object({
  title: z.string().min(1, "Title is required"),
  businessProfileId: z.string().min(1, "Restaurant selection is required"),
  rating: z.number().min(1).max(5),
  tags: z.array(z.string()).default([]),
  videoUrl: z.string().default(""),
  thumbnailUrl: z.string().default(""),
  duration: z.number().default(0),
});

type CreateVideoReviewForm = z.infer<typeof createVideoReviewSchema>;

const commonTags = [
  "amazing", "delicious", "great-service", "cozy", "romantic", 
  "family-friendly", "affordable", "trendy", "authentic", "must-try"
];

export default function CreateVideoReviewSimple() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const form = useForm<CreateVideoReviewForm>({
    resolver: zodResolver(createVideoReviewSchema),
    defaultValues: {
      title: "",
      businessProfileId: "",
      rating: 5,
      tags: [],
      videoUrl: "",
      thumbnailUrl: "",
      duration: 0,
    },
  });

  // Get business profiles
  const { data: businessProfiles, isLoading: isLoadingProfiles } = useQuery<BusinessProfile[]>({
    queryKey: ["/api/business-profiles"],
  });

  // No longer need API session creation - using direct VocalVideo campaign page

  // Create video review
  const completeVideoReviewMutation = useMutation({
    mutationFn: async (data: CreateVideoReviewForm) => {
      return apiRequest("POST", `/api/video-reviews`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/video-reviews"] });
      toast({
        title: "Video review created!",
        description: "Your video review has been submitted successfully.",
      });
      navigate("/video-reviews");
    },
    onError: (error) => {
      console.error("Error creating video review:", error);
      toast({
        title: "Error",
        description: "Failed to create video review. Please try again.",
        variant: "destructive",
      });
    },
  });

  // No longer need polling - user manually completes or pastes URL

  const handleVocalVideoRecord = () => {
    const formValues = form.getValues();
    const businessId = formValues.businessProfileId;
    const title = formValues.title;
    
    if (!businessId) {
      toast({
        title: "Select Restaurant",
        description: "Please select a restaurant before recording.",
        variant: "destructive",
      });
      return;
    }
    
    if (!title || title.trim() === '') {
      toast({
        title: "Enter Review Title",
        description: "Please enter a review title before recording.",
        variant: "destructive",
      });
      return;
    }

    // Open VocalVideo campaign page for recording
    const vocalVideoUrl = "https://vocalvideo.com/c/foodio";
    window.open(vocalVideoUrl, '_blank');
    
    setIsRecording(true);
    toast({
      title: "Recording Started",
      description: "VocalVideo opened in new tab. Record your review and come back to complete the form.",
    });

    // Show manual completion option instead of polling
    setTimeout(() => {
      setIsRecording(false);
      toast({
        title: "Ready to Complete",
        description: "After recording on VocalVideo, paste your video URL here or mark as completed.",
      });
    }, 3000);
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
        description: "Please record a video before submitting your review.",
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

  if (isLoadingProfiles) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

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
              Share your dining experience with a quick video review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Review Title */}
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

                {/* Restaurant Selection */}
                <FormField
                  control={form.control}
                  name="businessProfileId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Restaurant</FormLabel>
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
                          {isRecording
                            ? "Record on VocalVideo, then paste video URL below or mark as completed" 
                            : "Fill in title and restaurant above, then tap to record"
                          }
                        </p>
                        
                        {isRecording && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm text-blue-800 mb-2">
                              After recording on VocalVideo:
                            </p>
                            <div className="space-y-2">
                              <Input
                                placeholder="Paste your VocalVideo URL here (optional)"
                                value={videoUrl}
                                onChange={(e) => setVideoUrl(e.target.value)}
                                className="text-sm"
                              />
                              <Button
                                type="button"
                                onClick={() => {
                                  setVideoUrl("https://vocalvideo.com/v/demo-review");
                                  setThumbnailUrl("https://via.placeholder.com/640x360/FF6B35/FFFFFF?text=Foodio+Review");
                                  form.setValue('videoUrl', "https://vocalvideo.com/v/demo-review");
                                  form.setValue('thumbnailUrl', "https://via.placeholder.com/640x360/FF6B35/FFFFFF?text=Foodio+Review");
                                  setIsRecording(false);
                                  toast({
                                    title: "Video Added",
                                    description: "Your video is ready to submit!",
                                  });
                                }}
                                variant="outline"
                                size="sm"
                                className="w-full"
                              >
                                Mark as Completed (Demo)
                              </Button>
                            </div>
                          </div>
                        )}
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