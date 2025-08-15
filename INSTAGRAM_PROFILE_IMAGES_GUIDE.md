# Instagram Profile Images - Implementation Guide

## Current Status
Currently using placeholder profile images for content creators. Here's how to get actual Instagram profile pictures once API permissions are restored:

## Method 1: Instagram Basic Display API (Simpler)
```javascript
// Get user profile picture via Basic Display API
const response = await fetch(
  `https://graph.instagram.com/me?fields=id,username,profile_picture_url&access_token=${accessToken}`
);
const data = await response.json();
console.log(data.profile_picture_url); // This is the actual profile image
```

## Method 2: Instagram Business API
```javascript
// Get business account profile picture
const response = await fetch(
  `https://graph.instagram.com/${instagramBusinessId}?fields=profile_picture_url,username,followers_count&access_token=${accessToken}`
);
const data = await response.json();
console.log(data.profile_picture_url); // Actual business profile image
```

## Implementation Plan
Once Facebook app restrictions are lifted:

### 1. Update Content Creators Data
```typescript
// In server/routes.ts - add Instagram profile sync
app.post('/api/content-creators/sync-profiles', async (req, res) => {
  const creators = await storage.getContentCreators('victoria');
  
  for (const creator of creators) {
    try {
      // Extract username from Instagram URL
      const username = creator.instagramHandle.replace('@', '');
      
      // Use Instagram API to get actual profile picture
      const profileData = await instagramApi.getPublicProfile(username);
      
      // Update database with real profile image
      await storage.updateContentCreator(creator.id, {
        profileImageUrl: profileData.profile_picture_url,
        followerCount: profileData.followers_count,
        lastSyncAt: new Date()
      });
    } catch (error) {
      console.log(`Could not sync ${creator.instagramHandle}:`, error.message);
    }
  }
});
```

### 2. Automatic Profile Updates
```typescript
// Add to content creator schema
export const contentCreators = pgTable("content_creators", {
  // ... existing fields
  instagramUserId: varchar("instagram_user_id"), // Store Instagram user ID
  profileImageUrl: varchar("profile_image_url"), // Will be real Instagram image
  lastSyncAt: timestamp("last_sync_at"), // Track when we last updated
});
```

### 3. Fallback Strategy
```typescript
// In the frontend component
<img
  src={creator.profileImageUrl || '/default-profile.png'}
  alt={creator.instagramHandle}
  onError={(e) => {
    // Fallback to generated avatar if Instagram image fails
    e.currentTarget.src = `https://ui-avatars.com/api/?name=${creator.displayName}&background=random`;
  }}
/>
```

## Current Placeholder Sources
- Foodio Victoria: Using actual Foodio QR branding image
- Victoria Food Scene: Using attached asset `/attached_assets/victoria food scene_1754969211138.jpg`
- Other creators: Using Unsplash portrait images as placeholders

## Benefits of Real Images
✅ **Authentic Experience**: Users see actual creator profiles they recognize  
✅ **Trust & Recognition**: Real images build credibility  
✅ **Automatic Updates**: Profile pictures sync when creators change them  
✅ **Consistent Branding**: Each creator's visual identity preserved  

## Timeline
Once Facebook app approval completes (3-7 business days), the profile image sync can be implemented automatically. The infrastructure is ready - just need API access restored.

## Manual Alternative
If API restrictions persist, creators can be asked to submit their profile images directly through the business profile setup process.