import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { BusinessProfileForm } from "@/components/BusinessProfileForm";
import { apiRequest } from "@/lib/queryClient";

export default function CreateBusinessProfilePage() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/business-profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Success",
        description: "Business profile created successfully",
      });
      setLocation(`/business/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create business profile",
        variant: "destructive",
      });
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold text-muted-foreground">Please log in to create a business profile</h2>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create Business Profile</h1>
        <p className="text-muted-foreground mt-2">
          Share your restaurant or food business with the Foodio community
        </p>
      </div>
      
      <BusinessProfileForm
        onSubmit={(data) => createMutation.mutate(data)}
        isLoading={createMutation.isPending}
      />
    </div>
  );
}