# Foodio Video Review System Test Plan

## Test Overview
Complete end-to-end testing of the three-platform video review workflow:
1. **Foodio App** - Create video review with VocalVideo integration
2. **YouTube Channel** - Automatic upload to restaurant-specific channel
3. **Restaurant Website** - Generate embed codes for integration

## Prerequisites Setup ✅
- ✅ YouTube OAuth refresh token configured: `YOUTUBE_REFRESH_TOKEN_VICTORIA`
- ✅ YouTube Channel ID: `UC241DI59TCwz7mbFWbDfV7g`
- ✅ Database schema migrated and seeded
- ✅ Sample Victoria restaurants: Fisherman's Wharf, Beacon Hill Bistro, Green Cuisine
- ✅ VocalVideo integration configured

## Test Steps

### Step 1: Access Video Review Creation
1. Open Foodio app in browser
2. Navigate to bottom navigation → "Videos" tab
3. Click "Create Video Review" button
4. Verify business profiles load correctly

### Step 2: VocalVideo Recording Simulation
Since we'll simulate the video after VocalVideo creation:

**Option A: Use VocalVideo Mobile Interface**
1. Click "Start Recording" button
2. Gets redirected to VocalVideo.com mobile interface
3. Complete recording on mobile device
4. VocalVideo returns to Foodio with video data

**Option B: Simulate Video Data (For Testing)**
1. Bypass VocalVideo step
2. Inject mock video data into form:
   ```javascript
   // Simulate VocalVideo callback data
   const mockVideoData = {
     videoUrl: "https://example.com/mock-video.mp4",
     thumbnailUrl: "https://example.com/mock-thumbnail.jpg",
     duration: 120,
     recordingId: "mock-recording-123"
   };
   ```

### Step 3: Complete Review Form
1. **Restaurant Selection**: Choose from dropdown (Fisherman's Wharf, Beacon Hill Bistro, Green Cuisine)
2. **Video Details**:
   - Title: "Amazing Dungeness Crab at Fisherman's Wharf"
   - Description: "Fresh local seafood with stunning harbor views"
   - Rating: 5 stars
   - Dish Reviewed: "Dungeness Crab Platter"
   - Location: "Victoria Inner Harbor"
3. **Additional Info**:
   - Cuisine: "Seafood"
   - Price Range: "$$$ - Expensive"
   - Tags: "great-service", "outdoor-seating", "seafood-lover"

### Step 4: Submit and Process
1. Click "Submit Review" button
2. **Backend Processing**:
   - Save video review to database
   - Trigger YouTube upload via `youtubeService.uploadVideo()`
   - Generate restaurant embed code
   - Create post entry linking to video review

### Step 5: Verify YouTube Upload
1. **Check YouTube Service Response**:
   ```bash
   # Monitor console logs for YouTube upload status
   curl -X POST "http://localhost:5000/api/test-youtube-upload" \
   -H "Content-Type: application/json" \
   -d '{"videoUrl": "mock-url", "title": "Test Upload"}'
   ```

2. **Expected Response**:
   ```json
   {
     "success": true,
     "videoId": "abc123xyz",
     "embedCode": "<iframe width='560' height='315' src='https://www.youtube.com/embed/abc123xyz'></iframe>",
     "channelUrl": "https://www.youtube.com/channel/UC241DI59TCwz7mbFWbDfV7g"
   }
   ```

### Step 6: Verify Database Entry
```bash
curl -X GET "http://localhost:5000/api/video-reviews" \
-H "Content-Type: application/json"
```

Expected data structure:
```json
[
  {
    "id": "review-uuid",
    "businessId": "business-uuid",
    "title": "Amazing Dungeness Crab at Fisherman's Wharf",
    "videoUrl": "https://example.com/video.mp4",
    "youtubeVideoId": "abc123xyz",
    "embedCode": "<iframe...>",
    "rating": 5,
    "status": "published"
  }
]
```

### Step 7: Verify Restaurant Embed Code
1. Check that restaurant profile includes embed code
2. Verify iframe code is properly formatted
3. Test embed code in sample HTML page

### Step 8: Verify App Integration
1. Navigate to "Videos" tab to see published review
2. Check that video appears in main feed
3. Verify video links correctly to YouTube
4. Test video playback functionality

## Test Data Simulation

### Mock VocalVideo Response
```javascript
const simulateVocalVideoCallback = () => {
  const mockData = {
    videoUrl: "https://cdn.vocalvideo.com/mock-video-123.mp4",
    thumbnailUrl: "https://cdn.vocalvideo.com/mock-thumb-123.jpg",
    duration: 180,
    recordingId: "vv-recording-123456",
    timestamp: new Date().toISOString()
  };
  
  // Inject into form or sessionStorage
  sessionStorage.setItem('vocalVideoData', JSON.stringify(mockData));
  
  // Trigger form population
  window.location.reload();
};
```

## Expected Outcomes

### Success Indicators
- ✅ Video review created in Foodio database
- ✅ Video uploaded to YouTube channel UC241DI59TCwz7mbFWbDfV7g
- ✅ Embed code generated for restaurant website
- ✅ Review appears in Foodio app video feed
- ✅ All restaurant metadata properly tagged

### Error Scenarios to Test
1. **YouTube API Failure**: Graceful degradation, save review without YouTube link
2. **Invalid Video URL**: Form validation prevents submission
3. **Missing Business Selection**: Required field validation
4. **Network Timeout**: Retry mechanism and user feedback

## Monitoring and Debugging

### Console Logs to Watch
```
YouTube Service: Initializing upload...
YouTube Service: Video uploaded successfully - ID: abc123
Embed Code Generated: <iframe...>
Database: Video review saved with ID: review-uuid
```

### API Endpoints for Testing
- `POST /api/video-reviews` - Create review
- `GET /api/video-reviews` - List reviews  
- `GET /api/business-profiles` - Available restaurants
- `POST /api/test-youtube-upload` - Test YouTube integration

## Next Steps After Testing
1. Verify mobile responsiveness of VocalVideo integration
2. Test real YouTube upload with actual video files
3. Implement restaurant website integration
4. Add video review moderation workflow
5. Setup analytics tracking for video engagement