import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";
import { Camera, CheckCircle, XCircle, AlertCircle } from "lucide-react";

export default function AuthTest() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-foodio-orange/10 via-white to-foodio-gold/10">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Camera className="h-8 w-8 text-foodio-orange" />
            <h1 className="text-3xl font-bold text-foodio-dark">Foodio Auth Test</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-6 w-6 text-blue-600" />
                Authentication Status
              </CardTitle>
              <CardDescription>
                Debug information for Foodio authentication system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Loading Status */}
                <div className="flex items-center space-x-2">
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  ) : (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  )}
                  <span className="text-sm font-medium">
                    {isLoading ? 'Loading...' : 'Loaded'}
                  </span>
                </div>

                {/* Authentication Status */}
                <div className="flex items-center space-x-2">
                  {isAuthenticated ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span className="text-sm font-medium">
                    {isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
                  </span>
                </div>

                {/* User Data Status */}
                <div className="flex items-center space-x-2">
                  {user ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span className="text-sm font-medium">
                    {user ? 'User Data Available' : 'No User Data'}
                  </span>
                </div>
              </div>

              {/* User Info */}
              {user && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">User Information:</h3>
                  <div className="text-sm space-y-1">
                    <p><span className="font-medium">ID:</span> {(user as User).id}</p>
                    <p><span className="font-medium">Email:</span> {(user as User).email || 'Not provided'}</p>
                    <p><span className="font-medium">First Name:</span> {(user as User).firstName || 'Not provided'}</p>
                    <p><span className="font-medium">Last Name:</span> {(user as User).lastName || 'Not provided'}</p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                {!isAuthenticated ? (
                  <>
                    <Button 
                      onClick={() => window.location.href = "/api/login"}
                      className="bg-foodio-orange hover:bg-foodio-orange-dark"
                    >
                      Try Sign In
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => window.location.href = "/"}
                    >
                      Go to Home Page
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      onClick={() => window.location.href = "/"}
                      className="bg-foodio-orange hover:bg-foodio-orange-dark"
                    >
                      Go to Foodio App
                    </Button>
                    <Button 
                      onClick={() => window.location.href = "/admin"}
                      variant="outline"
                    >
                      Admin Panel
                    </Button>
                    <Button 
                      onClick={() => window.location.href = "/api/logout"}
                      variant="destructive"
                    >
                      Sign Out
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Environment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-6 w-6 text-blue-600" />
                Environment Information
              </CardTitle>
              <CardDescription>
                System configuration details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p><span className="font-medium">Domain:</span> {window.location.hostname}</p>
                  <p><span className="font-medium">Protocol:</span> {window.location.protocol}</p>
                  <p><span className="font-medium">Port:</span> {window.location.port || 'default'}</p>
                </div>
                <div>
                  <p><span className="font-medium">Path:</span> {window.location.pathname}</p>
                  <p><span className="font-medium">User Agent:</span> {navigator.userAgent.slice(0, 50)}...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}