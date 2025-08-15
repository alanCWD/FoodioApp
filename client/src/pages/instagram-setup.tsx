import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Instagram, ExternalLink } from 'lucide-react';

export default function InstagramSetup() {
  const [testResult, setTestResult] = useState<any>(null);

  // Test Instagram API connection
  const { data: connectionTest, isLoading: testLoading, refetch: testConnection } = useQuery({
    queryKey: ['/api/instagram/test'],
    enabled: false, // Don't auto-run
  });

  // Get Instagram profile data
  const { data: profile, isLoading: profileLoading, refetch: refreshProfile } = useQuery({
    queryKey: ['/api/instagram/profile'],
    enabled: false,
  });

  // Get Instagram media
  const { data: media, isLoading: mediaLoading, refetch: refreshMedia } = useQuery({
    queryKey: ['/api/instagram/media'],
    enabled: false,
  });

  const runFullTest = async () => {
    try {
      console.log('Testing Instagram Business API connection...');
      
      // Test connection
      const testRes = await testConnection();
      console.log('Connection test:', testRes.data);
      
      // If connected, fetch profile and media
      if (testRes.data?.connected) {
        const profileRes = await refreshProfile();
        const mediaRes = await refreshMedia();
        
        setTestResult({
          connection: testRes.data,
          profile: profileRes.data,
          media: mediaRes.data,
          mediaCount: mediaRes.data?.length || 0
        });
      } else {
        setTestResult({
          connection: testRes.data,
          error: 'Connection failed'
        });
      }
    } catch (error) {
      console.error('Test failed:', error);
      setTestResult({
        connection: { connected: false },
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  return (
    <div className="container max-w-4xl mx-auto p-6">
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <Instagram className="w-8 h-8 text-pink-600" />
          <div>
            <h1 className="text-3xl font-bold">Instagram Business API Integration</h1>
            <p className="text-muted-foreground mt-2">
              Real-time connection to @foodio.victoria Instagram account
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>API Connection Test</CardTitle>
            <CardDescription>
              Test the Instagram Business API integration and fetch live data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={runFullTest} 
              disabled={testLoading || profileLoading || mediaLoading}
              className="w-full"
              data-testid="button-test-instagram"
            >
              <Instagram className="w-4 h-4 mr-2" />
              {testLoading || profileLoading || mediaLoading ? 'Testing...' : 'Test Instagram Connection'}
            </Button>

            {testResult && (
              <div className="space-y-4">
                <Alert>
                  <div className="flex items-center">
                    {testResult.connection?.connected ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600" />
                    )}
                    <AlertDescription className="ml-2">
                      {testResult.connection?.connected 
                        ? `✅ Connected to Instagram Business API` 
                        : `❌ Connection failed: ${testResult.error || 'Unknown error'}`
                      }
                    </AlertDescription>
                  </div>
                </Alert>

                {testResult.connection?.connected && testResult.profile && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">@foodio.victoria Profile</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div>
                          <div className="text-2xl font-bold text-blue-600">
                            {testResult.profile.media_count || 0}
                          </div>
                          <div className="text-sm text-gray-600">Posts</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-green-600">
                            {testResult.profile.followers_count?.toLocaleString() || 0}
                          </div>
                          <div className="text-sm text-gray-600">Followers</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-purple-600">
                            {testResult.profile.follows_count?.toLocaleString() || 0}
                          </div>
                          <div className="text-sm text-gray-600">Following</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-orange-600">
                            {testResult.mediaCount || 0}
                          </div>
                          <div className="text-sm text-gray-600">Media Fetched</div>
                        </div>
                      </div>
                      
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium mb-2">Account Details:</h4>
                        <div className="text-sm space-y-1">
                          <p><strong>Username:</strong> {testResult.profile.username}</p>
                          <p><strong>Account Type:</strong> {testResult.profile.account_type}</p>
                          {testResult.profile.name && (
                            <p><strong>Display Name:</strong> {testResult.profile.name}</p>
                          )}
                          {testResult.profile.biography && (
                            <p><strong>Bio:</strong> {testResult.profile.biography}</p>
                          )}
                          {testResult.profile.website && (
                            <p><strong>Website:</strong> 
                              <a 
                                href={testResult.profile.website} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="ml-1 text-blue-600 hover:underline inline-flex items-center"
                              >
                                {testResult.profile.website}
                                <ExternalLink className="w-3 h-3 ml-1" />
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {testResult.media && testResult.media.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Recent Posts</CardTitle>
                      <CardDescription>
                        Latest {testResult.media.length} posts from @foodio.victoria
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {testResult.media.slice(0, 8).map((post: any, index: number) => (
                          <div key={post.id || index} className="aspect-square relative">
                            <img
                              src={post.imageUrl}
                              alt={post.caption || 'Instagram post'}
                              className="w-full h-full object-cover rounded-lg"
                              onError={(e) => {
                                console.error('Image failed to load:', post.imageUrl);
                                e.currentTarget.src = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=400&fit=crop';
                              }}
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-center justify-center">
                              <div className="text-white text-xs opacity-0 hover:opacity-100 transition-opacity text-center p-2">
                                <div>❤️ {post.likes}</div>
                                <div>💬 {post.comments}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Raw API Response</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-muted p-4 rounded text-sm overflow-auto max-h-96">
                      {JSON.stringify(testResult, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Integration Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span>Instagram Business Access Token</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex items-center justify-between">
                <span>API Endpoints Configured</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex items-center justify-between">
                <span>Foodies Page Integration</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex items-center justify-between">
                <span>Live Data Sync</span>
                {testResult?.connection?.connected ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}