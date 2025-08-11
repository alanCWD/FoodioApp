import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, Globe, Search, Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { BusinessProfileWithUser } from "@shared/schema";

export default function BusinessDirectoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const { data: profiles, isLoading } = useQuery<BusinessProfileWithUser[]>({
    queryKey: ["/api/business-profiles"],
  });

  const { data: searchResults, isLoading: isSearching } = useQuery<BusinessProfileWithUser[]>({
    queryKey: ["/api/search/business-profiles", searchQuery],
    enabled: searchQuery.length > 2,
  });

  const displayProfiles = searchQuery.length > 2 ? searchResults : profiles;

  const getPriceRangeDisplay = (range: string) => {
    const symbols = { budget: "$", moderate: "$$", upscale: "$$$", fine_dining: "$$$$" };
    return symbols[range as keyof typeof symbols] || range;
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Business Directory</h1>
          <p className="text-muted-foreground mt-2">
            Discover local restaurants and food businesses in Victoria
          </p>
        </div>
        {isAuthenticated && (
          <Button 
            onClick={() => setLocation("/create-business-profile")}
            className="bg-foodio-orange hover:bg-foodio-orange/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Your Business
          </Button>
        )}

      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Search businesses, cuisine, location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Loading State */}
      {(isLoading || isSearching) && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}

      {/* Business Grid */}
      {displayProfiles && displayProfiles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProfiles.map((profile) => (
            <Link key={profile.id} href={`/business/${profile.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{profile.businessName}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary">{profile.cuisine}</Badge>
                        <Badge variant="outline">{getPriceRangeDisplay(profile.priceRange)}</Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {profile.description}
                  </p>
                  
                  <div className="space-y-2">
                    {profile.address && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="truncate">{profile.address}</span>
                      </div>
                    )}
                    
                    {profile.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{profile.phone}</span>
                      </div>
                    )}
                    
                    {profile.website && (
                      <div className="flex items-center gap-2 text-sm">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span className="text-primary truncate">Visit Website</span>
                      </div>
                    )}
                  </div>

                  {/* Owner Info */}
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <img
                      src={profile.user.profileImageUrl || "/placeholder-avatar.png"}
                      alt={`${profile.user.firstName || 'User'}`}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                    <span className="text-xs text-muted-foreground">
                      {profile.user.firstName} {profile.user.lastName}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Empty State */}
      {displayProfiles && displayProfiles.length === 0 && !isLoading && !isSearching && (
        <div className="text-center py-12">
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">
            {searchQuery ? "No businesses found" : "No businesses yet"}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery 
              ? "Try adjusting your search terms" 
              : "Be the first to add your business to the directory"
            }
          </p>
          {isAuthenticated && !searchQuery && (
            <Link href="/create-business-profile">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Your Business
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}