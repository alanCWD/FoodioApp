import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video, ExternalLink, CheckCircle, AlertCircle } from "lucide-react";

interface VocalVideoTestResult {
  success: boolean;
  message: string;
  data?: {
    sessionId: string;
    recordingUrl: string;
    instructions: string;
    status: string;
  };
  error?: string;
}

export default function TestVocalVideo() {
  const [testResult, setTestResult] = useState<VocalVideoTestResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testVocalVideoIntegration = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/test-vocalvideo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      
      const result = await response.json();
      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        message: "Network error testing VocalVideo",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-6 w-6 text-orange-500" />
            VocalVideo Integration Test
          </CardTitle>
          <CardDescription>
            Test the real VocalVideo API integration with your API key: VRLVoLNn5f3yG8sv895bK51F
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={testVocalVideoIntegration}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? "Testing VocalVideo API..." : "Test VocalVideo Integration"}
          </Button>

          {testResult && (
            <Card className={`border-2 ${testResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-3">
                  {testResult.success ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  )}
                  <Badge variant={testResult.success ? "default" : "destructive"}>
                    {testResult.success ? "SUCCESS" : "FAILED"}
                  </Badge>
                </div>

                <p className="font-medium mb-3">{testResult.message}</p>

                {testResult.success && testResult.data && (
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Session ID:</p>
                      <p className="text-sm font-mono bg-white p-2 rounded border">{testResult.data.sessionId}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-700">Recording URL:</p>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-mono bg-white p-2 rounded border flex-1 truncate">
                          {testResult.data.recordingUrl}
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(testResult.data!.recordingUrl, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded p-3">
                      <p className="text-sm text-blue-800">
                        <strong>Next Steps:</strong> Click the URL above to open VocalVideo recording interface on your mobile device.
                        Record a test video to verify the complete integration workflow.
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700">Status:</p>
                      <Badge variant="outline" className="bg-green-100">
                        {testResult.data.status}
                      </Badge>
                    </div>
                  </div>
                )}

                {!testResult.success && testResult.error && (
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <p className="text-sm text-red-800">
                      <strong>Error:</strong> {testResult.error}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {testResult?.success && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="pt-4">
                <h4 className="font-medium text-blue-900 mb-2">Real VocalVideo Integration Active!</h4>
                <p className="text-sm text-blue-800">
                  Your VocalVideo API key is working correctly. The recording URL above will open the actual
                  VocalVideo mobile recording interface. This proves the complete integration is ready for 
                  restaurant video reviews in your Foodio app.
                </p>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}