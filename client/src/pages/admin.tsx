import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Settings, MapPin, Instagram, Plus, Edit2, Save, X, Home, LogOut, Camera } from "lucide-react";
import type { CityInstagramSettings, InsertCityInstagramSettings } from "@shared/schema";

interface CitySettingsFormData {
  cityName: string;
  cityCode: string;
  latitude: string;
  longitude: string;
  radiusKm: string;
  instagramAccount: string;
  instagramAppId: string;
  instagramAppSecret: string;
  instagramAccessToken: string;
  instagramBusinessId: string;
  facebookPageId: string;
  isActive: boolean;
}

export default function AdminPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();
  const [editingCity, setEditingCity] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<CitySettingsFormData>({
    cityName: "",
    cityCode: "",
    latitude: "",
    longitude: "",
    radiusKm: "50",
    instagramAccount: "",
    instagramAppId: "",
    instagramAppSecret: "",
    instagramAccessToken: "",
    instagramBusinessId: "",
    facebookPageId: "",
    isActive: true,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  // Fetch city Instagram settings
  const { data: citySettings, isLoading: settingsLoading } = useQuery<CityInstagramSettings[]>({
    queryKey: ["/api/admin/city-settings"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Fetch admin status
  const { data: adminStatus } = useQuery<{ isAdmin: boolean }>({
    queryKey: ["/api/admin/status"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Create city settings mutation
  const createCityMutation = useMutation({
    mutationFn: async (data: InsertCityInstagramSettings) => {
      await apiRequest("POST", "/api/admin/city-settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/city-settings"] });
      setShowAddForm(false);
      resetForm();
      toast({
        title: "Success",
        description: "City Instagram settings created successfully",
      });
    },
    onError: handleMutationError,
  });

  // Update city settings mutation
  const updateCityMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CityInstagramSettings> }) => {
      await apiRequest("PUT", `/api/admin/city-settings/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/city-settings"] });
      setEditingCity(null);
      resetForm();
      toast({
        title: "Success",
        description: "City Instagram settings updated successfully",
      });
    },
    onError: handleMutationError,
  });

  function handleMutationError(error: Error) {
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
      description: "Failed to save settings. Please try again.",
      variant: "destructive",
    });
  }

  function resetForm() {
    setFormData({
      cityName: "",
      cityCode: "",
      latitude: "",
      longitude: "",
      radiusKm: "50",
      instagramAccount: "",
      instagramAppId: "",
      instagramAppSecret: "",
      instagramAccessToken: "",
      instagramBusinessId: "",
      facebookPageId: "",
      isActive: true,
    });
  }

  function handleEditCity(city: CityInstagramSettings) {
    setEditingCity(city.id);
    setFormData({
      cityName: city.cityName,
      cityCode: city.cityCode,
      latitude: city.latitude,
      longitude: city.longitude,
      radiusKm: city.radiusKm,
      instagramAccount: city.instagramAccount,
      instagramAppId: city.instagramAppId || "",
      instagramAppSecret: city.instagramAppSecret || "",
      instagramAccessToken: city.instagramAccessToken || "",
      instagramBusinessId: city.instagramBusinessId || "",
      facebookPageId: city.facebookPageId || "",
      isActive: city.isActive ?? true,
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    const data = {
      ...formData,
      latitude: formData.latitude,
      longitude: formData.longitude,
      radiusKm: formData.radiusKm,
    };

    if (editingCity) {
      updateCityMutation.mutate({ id: editingCity, data });
    } else {
      createCityMutation.mutate(data);
    }
  }

  if (isLoading || settingsLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p>Loading admin panel...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!adminStatus?.isAdmin) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Access Denied
            </CardTitle>
            <CardDescription>
              You don't have admin permissions to access this page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Settings className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Foodio Admin Panel</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation('/')}
                className="flex items-center space-x-2"
              >
                <Camera className="h-4 w-4" />
                <span>Foodio</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation('/')}
                className="flex items-center space-x-2"
              >
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-6 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Settings className="h-8 w-8" />
              City Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage Instagram settings for each city expansion
            </p>
          </div>
          <Button onClick={() => setShowAddForm(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add City
          </Button>
        </div>

        <Tabs defaultValue="cities" className="space-y-6">
        <TabsList>
          <TabsTrigger value="cities">City Settings</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Active Cities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {citySettings?.filter((city: CityInstagramSettings) => city.isActive).length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Total Cities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {citySettings?.length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Configured APIs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {citySettings?.filter((city: CityInstagramSettings) => city.instagramAccessToken).length || 0}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cities">
          <div className="space-y-6">
            {/* Add/Edit Form */}
            {(showAddForm || editingCity) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{editingCity ? "Edit City Settings" : "Add New City"}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowAddForm(false);
                        setEditingCity(null);
                        resetForm();
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="cityName">City Name</Label>
                        <Input
                          id="cityName"
                          value={formData.cityName}
                          onChange={(e) => setFormData({ ...formData, cityName: e.target.value })}
                          placeholder="Victoria, BC"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="cityCode">City Code</Label>
                        <Input
                          id="cityCode"
                          value={formData.cityCode}
                          onChange={(e) => setFormData({ ...formData, cityCode: e.target.value })}
                          placeholder="vic"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="latitude">Latitude</Label>
                        <Input
                          id="latitude"
                          type="number"
                          step="any"
                          value={formData.latitude}
                          onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                          placeholder="48.4284"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="longitude">Longitude</Label>
                        <Input
                          id="longitude"
                          type="number"
                          step="any"
                          value={formData.longitude}
                          onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                          placeholder="-123.3656"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="radiusKm">Radius (km)</Label>
                        <Input
                          id="radiusKm"
                          type="number"
                          value={formData.radiusKm}
                          onChange={(e) => setFormData({ ...formData, radiusKm: e.target.value })}
                          placeholder="50"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="instagramAccount">Instagram Account</Label>
                        <Input
                          id="instagramAccount"
                          value={formData.instagramAccount}
                          onChange={(e) => setFormData({ ...formData, instagramAccount: e.target.value })}
                          placeholder="@foodio.victoria"
                          required
                        />
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Instagram className="h-5 w-5" />
                        Instagram API Settings
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="instagramAppId">App ID</Label>
                          <Input
                            id="instagramAppId"
                            value={formData.instagramAppId}
                            onChange={(e) => setFormData({ ...formData, instagramAppId: e.target.value })}
                            placeholder="Facebook App ID"
                          />
                        </div>
                        <div>
                          <Label htmlFor="instagramAppSecret">App Secret</Label>
                          <Input
                            id="instagramAppSecret"
                            type="password"
                            value={formData.instagramAppSecret}
                            onChange={(e) => setFormData({ ...formData, instagramAppSecret: e.target.value })}
                            placeholder="Facebook App Secret"
                          />
                        </div>
                        <div>
                          <Label htmlFor="instagramAccessToken">Access Token</Label>
                          <Input
                            id="instagramAccessToken"
                            type="password"
                            value={formData.instagramAccessToken}
                            onChange={(e) => setFormData({ ...formData, instagramAccessToken: e.target.value })}
                            placeholder="Long-lived access token"
                          />
                        </div>
                        <div>
                          <Label htmlFor="instagramBusinessId">Business ID</Label>
                          <Input
                            id="instagramBusinessId"
                            value={formData.instagramBusinessId}
                            onChange={(e) => setFormData({ ...formData, instagramBusinessId: e.target.value })}
                            placeholder="Instagram Business Account ID"
                          />
                        </div>
                        <div>
                          <Label htmlFor="facebookPageId">Facebook Page ID</Label>
                          <Input
                            id="facebookPageId"
                            value={formData.facebookPageId}
                            onChange={(e) => setFormData({ ...formData, facebookPageId: e.target.value })}
                            placeholder="Linked Facebook Page ID"
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="isActive"
                            checked={formData.isActive}
                            onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                          />
                          <Label htmlFor="isActive">Active</Label>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        type="submit" 
                        disabled={createCityMutation.isPending || updateCityMutation.isPending}
                        className="flex items-center gap-2"
                      >
                        <Save className="h-4 w-4" />
                        {editingCity ? "Update" : "Create"} City
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowAddForm(false);
                          setEditingCity(null);
                          resetForm();
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Cities List */}
            <div className="grid gap-4">
              {citySettings?.map((city: CityInstagramSettings) => (
                <Card key={city.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-gray-500" />
                        <div>
                          <CardTitle className="text-lg">{city.cityName}</CardTitle>
                          <CardDescription>
                            {city.instagramAccount} • {city.cityCode}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={city.isActive ? "default" : "secondary"}>
                          {city.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Badge variant={city.instagramAccessToken ? "default" : "destructive"}>
                          {city.instagramAccessToken ? "API Configured" : "API Missing"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditCity(city)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Location:</span>
                        <div>{city.latitude}, {city.longitude}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Radius:</span>
                        <div>{city.radiusKm} km</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Instagram:</span>
                        <div className="truncate">{city.instagramAccount}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">App ID:</span>
                        <div className="truncate">{city.instagramAppId || "Not set"}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}