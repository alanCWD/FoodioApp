import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Copy, ExternalLink, Youtube, Code2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VideoReviewWithYouTube {
  id: string;
  title: string;
  youtubeVideoId?: string;
  youtubeChannelId?: string;
  youtubeUploadStatus?: string;
  youtubeEmbedCode?: string;
  businessProfile?: {
    businessName: string;
    website?: string;
  };
}

export default function YouTubeEmbedGenerator() {
  const { toast } = useToast();
  const [selectedVideoId, setSelectedVideoId] = useState<string>("");
  const [embedWidth, setEmbedWidth] = useState("560");
  const [embedHeight, setEmbedHeight] = useState("315");

  // Fetch video reviews with YouTube data
  const { data: videoReviews = [], isLoading } = useQuery<VideoReviewWithYouTube[]>({
    queryKey: ["/api/video-reviews"],
  });

  const selectedVideo = videoReviews.find(v => v.id === selectedVideoId);

  const generateCustomEmbedCode = () => {
    if (!selectedVideo?.youtubeVideoId) return "";
    
    return `<iframe width="${embedWidth}" height="${embedHeight}" src="https://www.youtube.com/embed/${selectedVideo.youtubeVideoId}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Embed code copied to clipboard",
    });
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'uploading': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const videosWithYouTube = videoReviews.filter(v => v.youtubeVideoId);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">YouTube Embed Generator</h1>
          <p className="text-gray-600">Generate embed codes for restaurant websites</p>
        </div>

        {/* Video Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Youtube className="h-5 w-5 text-red-500" />
              Select Video Review
            </CardTitle>
            <CardDescription>
              Choose a video review that has been uploaded to YouTube
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Video Review</Label>
              <Select value={selectedVideoId} onValueChange={setSelectedVideoId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a video review..." />
                </SelectTrigger>
                <SelectContent>
                  {videosWithYouTube.map((video) => (
                    <SelectItem key={video.id} value={video.id}>
                      <div className="flex items-center justify-between w-full">
                        <span className="truncate">{video.title}</span>
                        <Badge className={`ml-2 ${getStatusColor(video.youtubeUploadStatus)}`}>
                          {video.youtubeUploadStatus || 'pending'}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {videosWithYouTube.length === 0 && (
                <p className="text-sm text-gray-500">
                  No videos have been uploaded to YouTube yet.
                </p>
              )}
            </div>

            {selectedVideo && (
              <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">{selectedVideo.title}</h4>
                  <Badge className={getStatusColor(selectedVideo.youtubeUploadStatus)}>
                    {selectedVideo.youtubeUploadStatus}
                  </Badge>
                </div>
                {selectedVideo.businessProfile && (
                  <p className="text-sm text-gray-600">
                    Restaurant: {selectedVideo.businessProfile.businessName}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">YouTube ID:</span>
                  <code className="text-sm bg-white px-2 py-1 rounded">
                    {selectedVideo.youtubeVideoId}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(`https://www.youtube.com/watch?v=${selectedVideo.youtubeVideoId}`, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Embed Customization */}
        {selectedVideo?.youtubeVideoId && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code2 className="h-5 w-5" />
                Customize Embed
              </CardTitle>
              <CardDescription>
                Adjust dimensions for your restaurant website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Width (px)</Label>
                  <Input
                    type="number"
                    value={embedWidth}
                    onChange={(e) => setEmbedWidth(e.target.value)}
                    placeholder="560"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Height (px)</Label>
                  <Input
                    type="number"
                    value={embedHeight}
                    onChange={(e) => setEmbedHeight(e.target.value)}
                    placeholder="315"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Embed Code</Label>
                <div className="relative">
                  <Textarea
                    value={generateCustomEmbedCode()}
                    readOnly
                    className="font-mono text-sm"
                    rows={4}
                  />
                  <Button
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(generateCustomEmbedCode())}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-medium text-yellow-800 mb-2">For Restaurant Owners:</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Copy the embed code above</li>
                  <li>• Paste it into your website's HTML where you want the video to appear</li>
                  <li>• The video will be responsive and play directly on your site</li>
                  <li>• Videos help showcase real customer experiences</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Videos Status */}
        <Card>
          <CardHeader>
            <CardTitle>All Video Reviews</CardTitle>
            <CardDescription>
              Upload status for all video reviews
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {isLoading ? (
                <p className="text-gray-500">Loading video reviews...</p>
              ) : videoReviews.length === 0 ? (
                <p className="text-gray-500">No video reviews found.</p>
              ) : (
                videoReviews.map((video) => (
                  <div
                    key={video.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="space-y-1">
                      <h4 className="font-medium">{video.title}</h4>
                      {video.businessProfile && (
                        <p className="text-sm text-gray-600">
                          {video.businessProfile.businessName}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(video.youtubeUploadStatus)}>
                        {video.youtubeUploadStatus || 'pending'}
                      </Badge>
                      {video.youtubeVideoId && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`https://www.youtube.com/watch?v=${video.youtubeVideoId}`, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}