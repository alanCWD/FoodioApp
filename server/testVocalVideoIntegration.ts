import { vocalVideoService } from "./vocalVideoService";

// Simple test function to verify VocalVideo integration
export async function testVocalVideoIntegration() {
  try {
    console.log("🎬 Testing VocalVideo API integration...");
    console.log("API Key configured:", !!process.env.VOCALVIDEO_API_KEY);
    
    const result = await vocalVideoService.createRecordingSession({
      title: "Test Video Review - Foodio Integration",
      description: "Testing VocalVideo integration for restaurant reviews",
      maxDuration: 120,
    });

    if (result.success) {
      console.log("✅ VocalVideo session created successfully!");
      console.log("Session ID:", result.sessionId);
      console.log("Recording URL:", result.recordingUrl);
      return result;
    } else {
      console.log("❌ VocalVideo session creation failed:");
      console.log("Error:", result.message);
      return null;
    }
  } catch (error) {
    console.log("💥 VocalVideo integration test failed:");
    console.error(error);
    return null;
  }
}