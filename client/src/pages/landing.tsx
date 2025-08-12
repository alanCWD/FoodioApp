import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Heart, MapPin, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-foodio-orange/10 via-white to-foodio-gold/10">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Camera className="h-8 w-8 text-foodio-orange" />
            <h1 className="text-3xl font-bold text-foodio-dark">Foodio</h1>
          </div>
          <Button 
            onClick={() => window.location.href = "/api/login"}
            className="bg-foodio-orange hover:bg-foodio-orange-dark"
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-foodio-dark mb-6">
            Discover Hidden Culinary Gems
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            A food-focused social platform that helps you discover amazing restaurants, 
            connect with fellow food lovers, and share your culinary adventures.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <Button 
              onClick={() => window.location.href = "/api/login"}
              className="bg-foodio-orange hover:bg-foodio-orange-dark text-white px-8 py-4 text-lg rounded-full"
            >
              Join Foodio Today
            </Button>
            <Button 
              onClick={() => window.location.href = "/auth-test"}
              variant="outline"
              className="px-6 py-3 text-sm"
            >
              Debug Authentication
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <Card className="text-center border-0 shadow-lg">
            <CardHeader>
              <Camera className="h-12 w-12 text-foodio-orange mx-auto mb-4" />
              <CardTitle className="text-foodio-dark">Share Your Food Journey</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-600">
                Post photos and videos of your favorite dishes, hidden gems, and culinary discoveries.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center border-0 shadow-lg">
            <CardHeader>
              <MapPin className="h-12 w-12 text-foodio-orange mx-auto mb-4" />
              <CardTitle className="text-foodio-dark">Discover Local Spots</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-600">
                Find amazing restaurants, pop-up events, and chef's tables near you or anywhere in the world.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center border-0 shadow-lg">
            <CardHeader>
              <Users className="h-12 w-12 text-foodio-orange mx-auto mb-4" />
              <CardTitle className="text-foodio-dark">Connect with Foodies</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-600">
                Follow food bloggers, chefs, and fellow food enthusiasts to get inspired daily.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center border-0 shadow-lg">
            <CardHeader>
              <Heart className="h-12 w-12 text-foodio-orange mx-auto mb-4" />
              <CardTitle className="text-foodio-dark">Save & Share</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-gray-600">
                Save your favorite posts, create collections, and share recommendations with friends.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-foodio-light rounded-2xl p-12">
          <h2 className="text-3xl font-bold text-foodio-dark mb-4">
            Ready to Start Your Foodie Adventure?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of food lovers sharing their culinary discoveries
          </p>
          <Button 
            onClick={() => window.location.href = "/api/login"}
            className="bg-foodio-orange hover:bg-foodio-orange-dark text-white px-8 py-4 text-lg rounded-full"
          >
            Get Started Now
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-foodio-dark text-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Camera className="h-6 w-6" />
            <span className="text-xl font-bold">Foodio</span>
          </div>
          <p className="text-gray-400">
            Discover. Share. Connect. The future of food social media.
          </p>
        </div>
      </footer>
    </div>
  );
}
