import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MapPin, Phone, Globe, Clock, Star, Edit } from "lucide-react";
import { BusinessProfileForm } from "@/components/BusinessProfileForm";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { BusinessProfileWithUser } from "@shared/schema";

interface BusinessProfilePageProps {
  params: { profileId: string };
}

export default function BusinessProfilePage({ params }: BusinessProfilePageProps) {
  const { profileId } = params;
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const { data: profile, isLoading, error } = useQuery<BusinessProfileWithUser>({
    queryKey: ["/api/business-profiles", profileId],
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<BusinessProfileWithUser>) => {
      const response = await fetch(`/api/business-profiles/${profileId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Business profile updated successfully",
      });
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ["/api/business-profiles", profileId] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update business profile",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold text-muted-foreground">Business not found</h2>
        <Button 
          onClick={() => setLocation("/")} 
          variant="outline" 
          className="mt-4"
        >
          Back to Home
        </Button>
      </div>
    );
  }

  const isOwner = isAuthenticated && user?.id === profile.userId;

  const formatHours = (hours: string) => {
    try {
      const hoursObj = JSON.parse(hours);
      return Object.entries(hoursObj)
        .map(([day, time]) => `${day}: ${time}`)
        .join(", ");
    } catch {
      return hours;
    }
  };

  const getPriceRangeDisplay = (range: string) => {
    const symbols = { budget: "$", moderate: "$$", upscale: "$$$", fine_dining: "$$$$" };
    return symbols[range as keyof typeof symbols] || range;
  };

  if (isEditing) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Edit Business Profile</h1>
          <Button 
            variant="outline" 
            onClick={() => setIsEditing(false)}
          >
            Cancel
          </Button>
        </div>
        <BusinessProfileForm
          initialData={profile}
          onSubmit={(data: any) => updateMutation.mutate(data)}
          isLoading={updateMutation.isPending}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{profile.businessName}</h1>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary">{profile.cuisine}</Badge>
              <Badge variant="outline">{getPriceRangeDisplay(profile.priceRange)}</Badge>
            </div>
          </div>
          {isOwner && (
            <Button onClick={() => setIsEditing(true)} variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          )}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Business Info */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">{profile.description}</p>
                
                <Separator />
                
                <div className="space-y-3">
                  {profile.address && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <span>{profile.address}</span>
                    </div>
                  )}
                  
                  {profile.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-muted-foreground" />
                      <a href={`tel:${profile.phone}`} className="hover:underline">
                        {profile.phone}
                      </a>
                    </div>
                  )}
                  
                  {profile.website && (
                    <div className="flex items-center gap-3">
                      <Globe className="h-5 w-5 text-muted-foreground" />
                      <a 
                        href={profile.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="hover:underline text-primary"
                      >
                        Visit Website
                      </a>
                    </div>
                  )}
                  
                  {profile.hours && (
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <span className="text-sm">{formatHours(profile.hours)}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Owner Info */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Owner</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <img
                    src={profile.user.profileImageUrl || "/placeholder-avatar.png"}
                    alt={`${profile.user.firstName || 'User'} ${profile.user.lastName || ''}`}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-semibold">
                      {profile.user.firstName} {profile.user.lastName}
                    </h3>
                    {profile.user.email && (
                      <p className="text-sm text-muted-foreground">{profile.user.email}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            {(profile.latitude && profile.longitude) && (
              <Card>
                <CardHeader>
                  <CardTitle>Location</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    Lat: {profile.latitude}, Lng: {profile.longitude}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}