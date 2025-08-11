import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Camera, Heart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Login() {
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      window.location.href = "/";
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return <div className="min-h-screen bg-white" />;
  }

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="max-w-sm w-full space-y-8">
        {/* Logo and branding */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Camera className="text-foodio-orange text-3xl h-8 w-8" />
            <h1 className="text-4xl font-bold text-foodio-dark">Foodio</h1>
          </div>
          <p className="text-gray-600 text-sm">
            Discover local culinary gems and connect with the foodie community
          </p>
        </div>

        {/* Instagram-style phone mockup */}
        <div className="relative mx-auto">
          <div className="w-64 h-80 bg-gray-100 rounded-lg border border-gray-200 p-4 overflow-hidden">
            {/* Mock phone header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Camera className="h-4 w-4 text-foodio-orange" />
                <span className="text-sm font-semibold text-foodio-dark">Foodio</span>
              </div>
              <div className="flex items-center space-x-3">
                <Heart className="h-4 w-4 text-gray-700" />
                <MessageCircle className="h-4 w-4 text-gray-700" />
              </div>
            </div>

            {/* Mock stories */}
            <div className="flex space-x-2 mb-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-12 h-12 rounded-full bg-gradient-to-tr from-foodio-orange to-foodio-gold p-0.5">
                  <div className="w-full h-full rounded-full bg-gray-300"></div>
                </div>
              ))}
            </div>

            {/* Mock feed */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-full bg-gray-300"></div>
                <div className="space-y-1">
                  <div className="h-2 w-16 bg-gray-300 rounded"></div>
                  <div className="h-1.5 w-20 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div className="w-full h-32 bg-gradient-to-br from-foodio-orange/20 to-foodio-gold/20 rounded"></div>
              <div className="space-y-1">
                <div className="h-2 w-24 bg-gray-300 rounded"></div>
                <div className="h-1.5 w-full bg-gray-200 rounded"></div>
                <div className="h-1.5 w-3/4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Login section */}
        <div className="space-y-4">
          <Button
            onClick={handleLogin}
            className="w-full bg-foodio-orange hover:bg-foodio-orange-dark text-white font-semibold py-3 rounded-lg transition-colors"
          >
            Log in with Replit
          </Button>
          
          <div className="text-center text-xs text-gray-500">
            <p>Connect with local restaurants, chefs, and food enthusiasts.</p>
            <p className="mt-1">Discover the best culinary experiences near you.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400">
          <p>&copy; 2024 Foodio. Connecting communities through food.</p>
        </div>
      </div>
    </div>
  );
}