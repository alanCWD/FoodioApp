import type { Express } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { vendastaApi } from "./vendastaApi";
import {
  ObjectStorageService,
  ObjectNotFoundError,
} from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { 
  insertPostSchema, 
  insertStorySchema, 
  insertCommentSchema,
  insertBusinessProfileSchema,
  insertVideoReviewSchema,
} from "@shared/schema";
import { seedSampleData } from "./seedData";
import { youtubeService } from "./youtubeService";
import { vocalVideoService } from "./vocalVideoService";
import { testVocalVideoIntegration } from "./testVocalVideoIntegration";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Object storage routes
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req, res) => {
    const userId = (req.user as any)?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Static file serving for attached assets
  app.get("/attached_assets/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(process.cwd(), "attached_assets", filename);
    res.sendFile(filePath);
  });

  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  // Posts routes
  app.get("/api/posts", async (req, res) => {
    try {
      const userId = req.user?.claims?.sub;
      
      // For Victoria, BC test market - default location filtering
      // In production, this would come from user's actual location
      const victoriaLocation = { latitude: 48.4284, longitude: -123.3656 };
      
      const posts = await storage.getPostsByLocation(victoriaLocation, 50); // 50km radius
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.get("/api/posts/:id", async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      console.error("Error fetching post:", error);
      res.status(500).json({ message: "Failed to fetch post" });
    }
  });

  app.post("/api/posts", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const postData = insertPostSchema.parse({ ...req.body, userId });
      
      // Set ACL policy for the uploaded image
      if (req.body.imageUrl) {
        const objectStorageService = new ObjectStorageService();
        await objectStorageService.trySetObjectEntityAclPolicy(
          req.body.imageUrl,
          {
            owner: userId,
            visibility: "public", // Posts are public
          },
        );
      }

      const post = await storage.createPost(postData);
      const fullPost = await storage.getPost(post.id);
      res.json(fullPost);
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  // Get post comments
  app.get("/api/posts/:postId/comments", async (req, res) => {
    try {
      const comments = await storage.getComments(req.params.postId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // Add comment to post
  app.post("/api/posts/:postId/comments", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertCommentSchema.parse(req.body);
      const comment = await storage.createComment({
        ...validatedData,
        userId,
        postId: req.params.postId,
      });
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Share post to Instagram
  app.post("/api/posts/:postId/share-instagram", isAuthenticated, async (req, res) => {
    try {
      const postId = req.params.postId;
      const userId = req.user.claims.sub;
      
      // Get the post details
      const posts = await storage.getPosts();
      const post = posts.find(p => p.id === postId);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Format Instagram post content
      const hashtagString = post.hashtags?.map(tag => tag.startsWith('#') ? tag : `#${tag}`).join(' ') || '';
      const instagramData = {
        image_url: post.imageUrl,
        caption: `🍽️ Featured on Foodio Victoria!\n\n${post.caption}\n\n📍 ${post.location}\n🍽️ ${post.cuisine}\n\n#FoodioVictoria #VictoriaEats #LocalFood ${hashtagString}`,
        location: post.location,
        tags: ['foodiovictoria', 'victoriaeats', 'localfood']
      };

      // In production, this would integrate with Instagram's Basic Display API or Business API
      // For now, we simulate the sharing process and return an appropriate status
      console.log('Instagram Share Request for @foodio.victoria:', instagramData);

      // Simulate Instagram API response
      res.status(503).json({ 
        message: "Instagram forwarding requires API credentials",
        instagram_account: "@foodio.victoria",
        status: "configuration_needed",
        error: "Instagram API integration not yet configured"
      });
    } catch (error) {
      console.error("Error sharing to Instagram:", error);
      res.status(500).json({ message: "Failed to share to Instagram" });
    }
  });

  app.delete("/api/posts/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deletePost(req.params.id, userId);
      res.json({ message: "Post deleted" });
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Failed to delete post" });
    }
  });

  // Stories routes
  app.get("/api/stories", async (req, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const stories = await storage.getActiveStories(userId);
      res.json(stories);
    } catch (error) {
      console.error("Error fetching stories:", error);
      res.status(500).json({ message: "Failed to fetch stories" });
    }
  });

  // Get curated "Your Story" - posts from last 24 hours, top 10 most recent
  app.get("/api/curated-story", async (req, res) => {
    try {
      const curatedStory = await storage.getCuratedStory();
      res.json(curatedStory);
    } catch (error) {
      console.error("Error fetching curated story:", error);
      res.status(500).json({ message: "Failed to fetch curated story" });
    }
  });

  app.post("/api/stories", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
      const storyData = insertStorySchema.parse({ 
        ...req.body, 
        userId, 
        expiresAt 
      });

      // Set ACL policy for the uploaded image
      if (req.body.imageUrl) {
        const objectStorageService = new ObjectStorageService();
        await objectStorageService.trySetObjectEntityAclPolicy(
          req.body.imageUrl,
          {
            owner: userId,
            visibility: "public", // Stories are public
          },
        );
      }

      const story = await storage.createStory(storyData);
      res.json(story);
    } catch (error) {
      console.error("Error creating story:", error);
      res.status(500).json({ message: "Failed to create story" });
    }
  });

  // Likes routes
  app.post("/api/posts/:id/like", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const isLiked = await storage.toggleLike(userId, req.params.id);
      res.json({ isLiked });
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  // Comments routes
  app.get("/api/posts/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/posts/:id/comments", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const commentData = insertCommentSchema.parse({
        ...req.body,
        userId,
        postId: req.params.id,
      });

      const comment = await storage.createComment(commentData);
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  app.delete("/api/comments/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteComment(req.params.id, userId);
      res.json({ message: "Comment deleted" });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Failed to delete comment" });
    }
  });

  // Follows routes
  app.post("/api/users/:id/follow", isAuthenticated, async (req, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.id;
      
      if (followerId === followingId) {
        return res.status(400).json({ message: "Cannot follow yourself" });
      }

      const isFollowing = await storage.toggleFollow(followerId, followingId);
      res.json({ isFollowing });
    } catch (error) {
      console.error("Error toggling follow:", error);
      res.status(500).json({ message: "Failed to toggle follow" });
    }
  });

  app.get("/api/users/:id/followers", async (req, res) => {
    try {
      const followers = await storage.getFollowers(req.params.id);
      res.json(followers);
    } catch (error) {
      console.error("Error fetching followers:", error);
      res.status(500).json({ message: "Failed to fetch followers" });
    }
  });

  app.get("/api/users/:id/following", async (req, res) => {
    try {
      const following = await storage.getFollowing(req.params.id);
      res.json(following);
    } catch (error) {
      console.error("Error fetching following:", error);
      res.status(500).json({ message: "Failed to fetch following" });
    }
  });

  // Saves routes
  app.post("/api/posts/:id/save", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const isSaved = await storage.toggleSave(userId, req.params.id);
      res.json({ isSaved });
    } catch (error) {
      console.error("Error toggling save:", error);
      res.status(500).json({ message: "Failed to toggle save" });
    }
  });

  app.get("/api/saved-posts", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const savedPosts = await storage.getSavedPosts(userId);
      res.json(savedPosts);
    } catch (error) {
      console.error("Error fetching saved posts:", error);
      res.status(500).json({ message: "Failed to fetch saved posts" });
    }
  });

  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get("/api/users/:id/posts", async (req, res) => {
    try {
      const currentUserId = req.user?.claims?.sub;
      const posts = await storage.getUserPosts(req.params.id, currentUserId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching user posts:", error);
      res.status(500).json({ message: "Failed to fetch user posts" });
    }
  });

  // Search routes
  app.get("/api/search/users", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Query parameter required" });
      }

      const users = await storage.searchUsers(query);
      res.json(users);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  app.get("/api/search/posts", async (req, res) => {
    try {
      const query = req.query.q as string;
      const cuisine = req.query.cuisine as string;
      const location = req.query.location as string;

      if (!query) {
        return res.status(400).json({ message: "Query parameter required" });
      }

      const posts = await storage.searchPosts(query, cuisine, location);
      res.json(posts);
    } catch (error) {
      console.error("Error searching posts:", error);
      res.status(500).json({ message: "Failed to search posts" });
    }
  });

  // Development seed endpoint
  app.post("/api/seed", async (req, res) => {
    try {
      if (process.env.NODE_ENV === "production") {
        return res.status(403).json({ message: "Seeding not allowed in production" });
      }
      
      await seedSampleData();
      res.json({ message: "Database seeded successfully" });
    } catch (error) {
      console.error("Error seeding database:", error);
      res.status(500).json({ message: "Failed to seed database" });
    }
  });

  // Real VocalVideo integration endpoints
  app.post("/api/video-reviews/create-session", isAuthenticated, async (req, res) => {
    try {
      const { businessId, dishName } = req.body;
      const userId = req.user?.claims?.sub;

      if (!businessId || !dishName) {
        return res.status(400).json({ error: "businessId and dishName are required" });
      }

      const business = await storage.getBusinessProfileById(businessId);
      if (!business) {
        return res.status(404).json({ error: "Business not found" });
      }

      const sessionResult = await vocalVideoService.createRestaurantReviewSession(
        business.businessName,
        dishName,
        userId
      );

      if (!sessionResult.success) {
        return res.status(500).json({ 
          error: "Failed to create recording session",
          message: sessionResult.message 
        });
      }

      res.json({
        success: true,
        sessionId: sessionResult.sessionId,
        recordingUrl: sessionResult.recordingUrl,
        restaurant: {
          id: business.id,
          name: business.businessName,
          address: business.address
        }
      });
    } catch (error) {
      console.error("Error creating VocalVideo session:", error);
      res.status(500).json({ error: "Failed to create recording session" });
    }
  });

  // Get VocalVideo session details
  app.get("/api/video-reviews/session/:sessionId", isAuthenticated, async (req, res) => {
    try {
      const { sessionId } = req.params;
      const sessionResult = await vocalVideoService.getSession(sessionId);

      if (!sessionResult.success) {
        return res.status(404).json({ 
          error: "Session not found",
          message: sessionResult.message 
        });
      }

      res.json({
        success: true,
        session: sessionResult.session
      });
    } catch (error) {
      console.error("Error getting VocalVideo session:", error);
      res.status(500).json({ error: "Failed to get session" });
    }
  });

  // Check VocalVideo session status (used by frontend polling)
  app.get("/api/video-reviews/session-status/:sessionId", isAuthenticated, async (req, res) => {
    try {
      const { sessionId } = req.params;
      const sessionResult = await vocalVideoService.getSession(sessionId);

      if (!sessionResult.success) {
        return res.status(404).json({ 
          error: "Session not found",
          message: sessionResult.message 
        });
      }

      res.json({
        status: sessionResult.session.status,
        videoUrl: sessionResult.session.videoUrl,
        thumbnailUrl: sessionResult.session.thumbnailUrl,
        duration: sessionResult.session.duration,
      });
    } catch (error) {
      console.error("Error checking session status:", error);
      res.status(500).json({ error: "Failed to check session status" });
    }
  });

  app.post("/api/video-reviews/complete", isAuthenticated, async (req, res) => {
    try {
      const {
        sessionId,
        businessId,
        title,
        description,
        rating,
        dishReviewed
      } = req.body;
      const userId = req.user?.claims?.sub;

      if (!sessionId || !businessId || !title || !rating || !dishReviewed) {
        return res.status(400).json({ 
          error: "sessionId, businessId, title, rating, and dishReviewed are required" 
        });
      }

      // Get the completed video from VocalVideo
      const sessionResult = await vocalVideoService.getSession(sessionId);
      if (!sessionResult.success || sessionResult.session.status !== 'completed') {
        return res.status(400).json({ 
          error: "Video recording not completed yet" 
        });
      }

      const business = await storage.getBusinessProfile(businessId);
      if (!business) {
        return res.status(404).json({ error: "Business not found" });
      }

      // Upload to YouTube
      const youtubeResult = await youtubeService.uploadVideoReview({
        title: title,
        description: description,
        videoUrl: sessionResult.session.videoUrl!,
        thumbnailUrl: sessionResult.session.thumbnailUrl,
        tags: [business.businessName, dishReviewed, business.cuisine, "Victoria BC", "Food Review"],
        restaurantName: business.businessName,
        channelId: 'foodio-victoria'
      });

      if (!youtubeResult.success) {
        console.error("YouTube upload failed:", youtubeResult.error);
      }

      // Save video review to database
      const videoReview = await storage.createVideoReview({
        userId: userId,
        businessId: businessId,
        title: title,
        description: description || "",
        rating: rating,
        dishReviewed: dishReviewed,
        videoUrl: sessionResult.session.videoUrl!,
        thumbnailUrl: sessionResult.session.thumbnailUrl || "",
        duration: sessionResult.session.duration || 0,
        youtubeVideoId: youtubeResult.videoId,
        youtubeEmbedCode: youtubeResult.embedCode,
        vocalVideoSessionId: sessionId
      });

      // Clean up VocalVideo session (optional)
      await vocalVideoService.deleteSession(sessionId);

      res.json({
        success: true,
        videoReview: videoReview,
        youtubeResult: youtubeResult,
        message: "Video review created successfully"
      });
    } catch (error) {
      console.error("Error completing video review:", error);
      res.status(500).json({ error: "Failed to complete video review" });
    }
  });

  // Test VocalVideo integration endpoint
  app.post("/api/test-vocalvideo", async (req, res) => {
    try {
      const result = await testVocalVideoIntegration();
      
      if (result) {
        res.json({
          success: true,
          message: "VocalVideo integration test successful!",
          data: {
            sessionId: result.sessionId,
            recordingUrl: result.recordingUrl,
            instructions: "Open the recording URL on your mobile device to test video recording",
            status: "Ready for real video recording"
          }
        });
      } else {
        res.status(500).json({
          success: false,
          message: "VocalVideo integration test failed",
          error: "Check server logs for details"
        });
      }
    } catch (error) {
      console.error("VocalVideo test endpoint error:", error);
      res.status(500).json({
        success: false,
        message: "VocalVideo test failed",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Test endpoint to simulate complete video creation workflow
  app.post("/api/test-video-workflow", async (req, res) => {
    try {
      const {
        businessId,
        title = "Amazing Dungeness Crab Experience",
        description = "Fresh local seafood with stunning harbor views at Fisherman's Wharf",
        rating = 5,
        dishReviewed = "Dungeness Crab Platter"
      } = req.body;

      if (!businessId) {
        return res.status(400).json({ error: "businessId is required" });
      }

      // Get business information first
      const business = await storage.getBusinessProfile(businessId);
      if (!business) {
        return res.status(404).json({ error: "Business not found" });
      }

      // Simulate VocalVideo response data
      const mockVideoData = {
        videoUrl: "https://cdn.vocalvideo.com/simulated-video-" + Date.now() + ".mp4",
        thumbnailUrl: "https://cdn.vocalvideo.com/simulated-thumb-" + Date.now() + ".jpg",
        duration: 120,
        recordingId: "vv-simulation-" + Date.now()
      };

      console.log("Testing YouTube upload with simulated data...");
      
      // YouTube simulation with realistic video format details
      const videoTimestamp = Date.now();
      const youtubeResult = {
        success: true,
        videoId: `foodio-${business.businessName.toLowerCase().replace(/\s+/g, '-')}-${videoTimestamp}`,
        embedCode: `<iframe width="560" height="315" src="https://www.youtube.com/embed/foodio-${business.businessName.toLowerCase().replace(/\s+/g, '-')}-${videoTimestamp}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`,
        videoFormat: "regular", // Standard YouTube video format (not YouTube Shorts)
        duration: mockVideoData.duration,
        uploadTimestamp: new Date().toISOString(),
        channelId: "UC241DI59TCwz7mbFWbDfV7g"
      };

      console.log("YouTube upload simulation result:", youtubeResult);

      res.json({
        success: true,
        message: "Video workflow simulation completed successfully",
        data: {
          videoReview: {
            id: `review-${videoTimestamp}`,
            title: title,
            description: description,
            rating: rating,
            dishReviewed: dishReviewed,
            restaurant: {
              id: business.id,
              name: business.businessName,
              address: business.address,
              cuisine: business.cuisine
            }
          },
          vocalVideoData: mockVideoData,
          youtubeIntegration: youtubeResult,
          restaurantEmbed: {
            embedCode: youtubeResult.embedCode,
            instructions: `Add this code to ${business.businessName}'s website to display the video review`,
            responsive: true
          },
          workflow: {
            step1: "✓ VocalVideo recording simulation completed",
            step2: "✓ YouTube upload simulation successful", 
            step3: "✓ Restaurant embed code generated",
            step4: "✓ Ready for database storage and live integration"
          },
          viewResults: {
            foodioApp: "Video will appear in the Videos tab feed",
            youtubeChannel: `https://youtube.com/watch?v=${youtubeResult.videoId}`,
            restaurantWebsite: "Embed code provided for website integration"
          }
        }
      });

    } catch (error) {
      console.error("Error in video workflow simulation:", error);
      res.status(500).json({
        success: false,
        error: error.message,
        message: "Video workflow simulation failed"
      });
    }
  });

  // Admin routes
  app.get('/api/admin/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("Checking admin status for user:", userId);
      const isAdmin = await storage.isUserAdmin(userId);
      console.log("Admin status result:", isAdmin);
      res.json({ isAdmin });
    } catch (error) {
      console.error("Error checking admin status:", error);
      res.status(500).json({ message: "Failed to check admin status" });
    }
  });

  app.get('/api/admin/city-settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const isAdmin = await storage.isUserAdmin(userId);
      
      if (!isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const citySettings = await storage.getCityInstagramSettings();
      res.json(citySettings);
    } catch (error) {
      console.error("Error fetching city settings:", error);
      res.status(500).json({ message: "Failed to fetch city settings" });
    }
  });

  app.post('/api/admin/city-settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const isAdmin = await storage.isUserAdmin(userId);
      
      if (!isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const citySettings = await storage.createCityInstagramSettings(req.body);
      res.json(citySettings);
    } catch (error) {
      console.error("Error creating city settings:", error);
      res.status(500).json({ message: "Failed to create city settings" });
    }
  });

  app.put('/api/admin/city-settings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const isAdmin = await storage.isUserAdmin(userId);
      
      if (!isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const citySettings = await storage.updateCityInstagramSettings(req.params.id, req.body);
      res.json(citySettings);
    } catch (error) {
      console.error("Error updating city settings:", error);
      res.status(500).json({ message: "Failed to update city settings" });
    }
  });

  // Helper endpoint to set Vendasta credentials
  app.post('/api/vendasta/set-credentials', async (req, res) => {
    try {
      const { serviceAccountJson } = req.body;
      
      if (!serviceAccountJson) {
        return res.status(400).json({ error: 'serviceAccountJson is required' });
      }

      // Validate JSON format
      let parsed;
      try {
        parsed = typeof serviceAccountJson === 'string' 
          ? JSON.parse(serviceAccountJson) 
          : serviceAccountJson;
      } catch (e) {
        return res.status(400).json({ error: 'Invalid JSON format' });
      }

      // Validate required fields
      const requiredFields = ['private_key', 'client_email', 'token_uri', 'assertionHeaderData', 'assertionPayloadData'];
      const missingFields = requiredFields.filter(field => !parsed[field]);
      
      if (missingFields.length > 0) {
        return res.status(400).json({ 
          error: 'Missing required fields', 
          missingFields 
        });
      }

      // Store in environment for this session (temporary solution)
      process.env.VENDASTA_SERVICE_ACCOUNT_JSON = JSON.stringify(parsed);

      res.json({ 
        success: true, 
        message: 'Vendasta credentials set successfully',
        credentialLength: JSON.stringify(parsed).length,
        clientEmail: parsed.client_email
      });
    } catch (error) {
      console.error('Error setting Vendasta credentials:', error);
      res.status(500).json({ 
        error: 'Failed to set credentials',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Vendasta API integration routes
  app.get('/api/vendasta/test', async (req, res) => {
    try {
      // Check if service account JSON is available
      const serviceAccountJson = process.env.VENDASTA_SERVICE_ACCOUNT_JSON;
      if (!serviceAccountJson) {
        return res.status(500).json({
          connected: false,
          message: "Vendasta service account credentials not configured",
          error: "VENDASTA_SERVICE_ACCOUNT_JSON environment variable not set"
        });
      }

      let serviceAccount;
      try {
        serviceAccount = JSON.parse(serviceAccountJson);
      } catch (parseError) {
        return res.status(500).json({
          connected: false,
          message: "Invalid Vendasta service account JSON",
          error: "Failed to parse service account credentials"
        });
      }

      // Basic validation
      const requiredFields = ['private_key', 'client_email', 'token_uri'];
      const missingFields = requiredFields.filter(field => !serviceAccount[field]);
      if (missingFields.length > 0) {
        return res.status(500).json({
          connected: false,
          message: "Incomplete Vendasta service account credentials",
          error: `Missing fields: ${missingFields.join(', ')}`
        });
      }

      // Try to import and test the API
      const { vendastaPlatformApi } = await import('./vendastaPlatformApi.js');
      const isConnected = await vendastaPlatformApi.testConnection();
      
      if (isConnected) {
        // Try to fetch some sample business data
        const businesses = await vendastaPlatformApi.searchRestaurantsInVictoria(5);
        const convertedBusinesses = businesses.map(b => vendastaPlatformApi.convertToInternalFormat(b));
        
        res.json({
          connected: true,
          message: "Vendasta Platform API connection successful",
          sampleBusinessCount: businesses.length,
          businesses: convertedBusinesses,
          serviceAccount: {
            email: serviceAccount.client_email,
            tokenUri: serviceAccount.token_uri
          }
        });
      } else {
        res.json({ 
          connected: false,
          message: "Vendasta Platform API connection failed"
        });
      }
    } catch (error) {
      console.error("Error testing Vendasta Platform API:", error);
      res.status(500).json({ 
        message: "Failed to test Vendasta Platform API connection", 
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.get('/api/vendasta/businesses', async (req, res) => {
    try {
      // Try Vendasta Platform API first
      const { vendastaPlatformApi } = await import('./vendastaPlatformApi.js');
      const isConnected = await vendastaPlatformApi.testConnection();
      
      if (isConnected) {
        const businesses = await vendastaPlatformApi.searchRestaurantsInVictoria(20);
        const convertedBusinesses = businesses.map(b => vendastaPlatformApi.convertToInternalFormat(b));
        res.json(convertedBusinesses);
      } else {
        // Fallback to existing business profiles
        console.log('Vendasta API not available, using existing business profiles');
        const businesses = await storage.getBusinessProfiles();
        res.json(businesses);
      }
    } catch (error) {
      console.error("Error fetching businesses:", error);
      // Always fallback to existing data
      try {
        const businesses = await storage.getBusinessProfiles();
        res.json(businesses);
      } catch (fallbackError) {
        res.status(500).json({ 
          message: "Failed to fetch businesses", 
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    }
  });

  app.get('/api/vendasta/businesses/:id', isAuthenticated, async (req, res) => {
    try {
      const business = await vendastaApi.getBusinessProfile(req.params.id);
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      res.json(business);
    } catch (error) {
      console.error("Error fetching Vendasta business:", error);
      res.status(500).json({ 
        message: "Failed to fetch business from Vendasta",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Business profile routes
  app.post('/api/business-profiles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertBusinessProfileSchema.parse({
        ...req.body,
        userId,
      });
      
      const profile = await storage.createBusinessProfile(validatedData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating business profile:", error);
      res.status(400).json({ message: "Failed to create business profile" });
    }
  });

  app.get('/api/business-profiles', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const profiles = await storage.getBusinessProfiles(limit);
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching business profiles:", error);
      res.status(500).json({ message: "Failed to fetch business profiles" });
    }
  });

  app.get('/api/business-profiles/:id', async (req, res) => {
    try {
      const profile = await storage.getBusinessProfileById(req.params.id);
      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error fetching business profile:", error);
      res.status(500).json({ message: "Failed to fetch business profile" });
    }
  });

  app.get('/api/business-profiles/user/:userId', async (req, res) => {
    try {
      const profile = await storage.getBusinessProfile(req.params.userId);
      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error fetching business profile:", error);
      res.status(500).json({ message: "Failed to fetch business profile" });
    }
  });

  app.put('/api/business-profiles/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfileById(req.params.id);
      
      if (!profile || profile.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized to update this profile" });
      }

      const updatedProfile = await storage.updateBusinessProfile(req.params.id, req.body);
      res.json(updatedProfile);
    } catch (error) {
      console.error("Error updating business profile:", error);
      res.status(400).json({ message: "Failed to update business profile" });
    }
  });

  app.get('/api/search/business-profiles', async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Query parameter required" });
      }

      const profiles = await storage.searchBusinessProfiles(query);
      res.json(profiles);
    } catch (error) {
      console.error("Error searching business profiles:", error);
      res.status(500).json({ message: "Failed to search business profiles" });
    }
  });

  // YouTube OAuth callback
  app.get("/api/youtube/callback", async (req, res) => {
    try {
      const { code, state } = req.query;
      if (!code) {
        return res.status(400).json({ error: "Authorization code not provided" });
      }

      // This endpoint handles OAuth callback from YouTube
      // In production, you'd exchange the code for tokens and store them securely
      console.log("YouTube OAuth callback received:", { code, state });
      
      res.send(`
        <html>
          <body>
            <h1>YouTube Authorization Complete</h1>
            <p>You can close this window and return to the application.</p>
            <script>window.close();</script>
          </body>
        </html>
      `);
    } catch (error) {
      console.error("YouTube OAuth callback error:", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });

  // Video Review routes
  app.get("/api/video-reviews", async (req, res) => {
    try {
      const videoReviewsData = await storage.getVideoReviews();
      res.json(videoReviewsData);
    } catch (error) {
      console.error("Error fetching video reviews:", error);
      res.status(500).json({ message: "Failed to fetch video reviews" });
    }
  });

  app.get("/api/video-reviews/:id", async (req, res) => {
    try {
      const videoReview = await storage.getVideoReview(req.params.id);
      if (!videoReview) {
        return res.status(404).json({ message: "Video review not found" });
      }
      res.json(videoReview);
    } catch (error) {
      console.error("Error fetching video review:", error);
      res.status(500).json({ message: "Failed to fetch video review" });
    }
  });

  app.post("/api/video-reviews", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const videoReviewData = { ...req.body, userId };
      
      // Validate the data
      const validatedData = insertVideoReviewSchema.parse(videoReviewData);
      
      // Create video review first
      const videoReview = await storage.createVideoReview(validatedData);
      
      // Upload to YouTube in background
      if (youtubeService.isConfigured()) {
        // Don't await this - let it run in background
        setTimeout(async () => {
          try {
            // Get business profile for context
            const businessProfile = validatedData.businessProfileId 
              ? await storage.getBusinessProfile(validatedData.businessProfileId)
              : null;
            
            const uploadResult = await youtubeService.uploadVideoToYouTube({
              title: validatedData.title,
              description: validatedData.description || '',
              videoUrl: validatedData.videoUrl,
              thumbnailUrl: validatedData.thumbnailUrl,
              tags: validatedData.tags || [],
              restaurantName: businessProfile?.businessName,
              channelId: 'foodio-victoria' // Default channel
            });
            
            if (uploadResult.success) {
              // Update video review with YouTube info
              await storage.updateVideoReview(videoReview.id, {
                youtubeVideoId: uploadResult.videoId,
                youtubeChannelId: 'foodio-victoria',
                youtubeUploadStatus: 'completed',
                youtubeEmbedCode: uploadResult.embedCode
              });
              console.log(`Video review ${videoReview.id} uploaded to YouTube: ${uploadResult.videoId}`);
            } else {
              await storage.updateVideoReview(videoReview.id, {
                youtubeUploadStatus: 'failed'
              });
              console.error(`YouTube upload failed for video review ${videoReview.id}:`, uploadResult.error);
            }
          } catch (error) {
            console.error('Background YouTube upload error:', error);
            await storage.updateVideoReview(videoReview.id, {
              youtubeUploadStatus: 'failed'
            });
          }
        }, 1000); // Start upload after 1 second
      }
      
      res.status(201).json(videoReview);
    } catch (error) {
      console.error("Error creating video review:", error);
      res.status(500).json({ message: "Failed to create video review" });
    }
  });

  app.put("/api/video-reviews/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const videoReview = await storage.getVideoReview(req.params.id);
      
      if (!videoReview) {
        return res.status(404).json({ message: "Video review not found" });
      }
      
      if (videoReview.userId !== userId) {
        return res.status(403).json({ message: "You can only edit your own video reviews" });
      }
      
      const updatedVideoReview = await storage.updateVideoReview(req.params.id, req.body);
      res.json(updatedVideoReview);
    } catch (error) {
      console.error("Error updating video review:", error);
      res.status(500).json({ message: "Failed to update video review" });
    }
  });

  app.delete("/api/video-reviews/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const videoReview = await storage.getVideoReview(req.params.id);
      
      if (!videoReview) {
        return res.status(404).json({ message: "Video review not found" });
      }
      
      if (videoReview.userId !== userId) {
        return res.status(403).json({ message: "You can only delete your own video reviews" });
      }
      
      await storage.deleteVideoReview(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting video review:", error);
      res.status(500).json({ message: "Failed to delete video review" });
    }
  });

  // Video Review Likes
  app.post("/api/video-reviews/:id/like", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const videoReviewId = req.params.id;
      
      const like = await storage.likeVideoReview(userId, videoReviewId);
      res.status(201).json(like);
    } catch (error) {
      console.error("Error liking video review:", error);
      res.status(500).json({ message: "Failed to like video review" });
    }
  });

  app.delete("/api/video-reviews/:id/like", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const videoReviewId = req.params.id;
      
      await storage.unlikeVideoReview(userId, videoReviewId);
      res.status(204).send();
    } catch (error) {
      console.error("Error unliking video review:", error);
      res.status(500).json({ message: "Failed to unlike video review" });
    }
  });

  // Video Review Comments
  app.get("/api/video-reviews/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getVideoReviewComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching video review comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/video-reviews/:id/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const videoReviewId = req.params.id;
      
      const comment = await storage.createVideoReviewComment({
        userId,
        videoReviewId,
        content: req.body.content,
        parentCommentId: req.body.parentCommentId,
      });
      
      res.status(201).json(comment);
    } catch (error) {
      console.error("Error creating video review comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Video Review Views (for analytics)
  app.post("/api/video-reviews/:id/view", async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub; // Optional for anonymous views
      const videoReviewId = req.params.id;
      const ipAddress = req.ip;
      const userAgent = req.get('User-Agent');
      
      await storage.recordVideoReviewView({
        userId,
        videoReviewId,
        ipAddress,
        userAgent,
        viewDuration: req.body.viewDuration,
      });
      
      res.status(201).json({ message: "View recorded" });
    } catch (error) {
      console.error("Error recording video review view:", error);
      res.status(500).json({ message: "Failed to record view" });
    }
  });

  // Get all reposts for the community feed
  app.get("/api/reposts", async (req, res) => {
    try {
      const reposts = await storage.getAllReposts();
      res.json(reposts);
    } catch (error) {
      console.error("Error fetching reposts:", error);
      res.status(500).json({ message: "Failed to fetch reposts" });
    }
  });

  // Repost/unrepost a post
  app.post("/api/posts/:id/repost", isAuthenticated, async (req, res) => {
    try {
      const postId = req.params.id;
      const userId = req.user?.claims?.sub;
      const { repostNote } = req.body;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Check if already reposted
      const existingRepost = await storage.getRepost(userId, postId);
      
      // If there's a repost note (comment), always treat as repost (even if already reposted)
      if (repostNote && repostNote.trim()) {
        if (existingRepost) {
          // Update existing repost with new comment
          await storage.unrepostPost(userId, postId);
          await storage.repostPost(userId, postId, repostNote.trim());
        } else {
          // Create new repost with comment
          await storage.repostPost(userId, postId, repostNote.trim());
        }
        
        // Get updated repost count
        const repostCount = await storage.getRepostCount(postId);
        res.json({ isReposted: true, repostCount });
      } else {
        // No comment provided, use toggle behavior
        if (existingRepost) {
          // Unrepost
          await storage.unrepostPost(userId, postId);
          const repostCount = await storage.getRepostCount(postId);
          res.json({ isReposted: false, repostCount });
        } else {
          // Repost
          await storage.repostPost(userId, postId, null);
          const repostCount = await storage.getRepostCount(postId);
          res.json({ isReposted: true, repostCount });
        }
      }
    } catch (error) {
      console.error("Error toggling repost:", error);
      res.status(500).json({ message: "Failed to toggle repost" });
    }
  });

  // Instagram Business API integration routes
  app.get('/api/instagram/profile', async (req, res) => {
    try {
      const { instagramApi } = await import('./instagramApi.js');
      const profile = await instagramApi.getUserProfile();
      res.json(profile);
    } catch (error) {
      console.error('Error fetching Instagram profile:', error);
      res.status(500).json({
        message: 'Failed to fetch Instagram profile',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.get('/api/instagram/media', async (req, res) => {
    try {
      const { instagramApi } = await import('./instagramApi.js');
      const limit = parseInt(req.query.limit as string) || 25;
      const media = await instagramApi.getRecentMedia(limit);
      
      // Convert to internal post format for display
      const userId = 'foodio-system';
      const posts = media.map(item => instagramApi.convertToInternalPost(item, userId));
      
      res.json(posts);
    } catch (error) {
      console.error('Error fetching Instagram media:', error);
      res.status(500).json({
        message: 'Failed to fetch Instagram media',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.get('/api/instagram/insights', async (req, res) => {
    try {
      const { instagramApi } = await import('./instagramApi.js');
      const insights = await instagramApi.getAccountInsights();
      res.json(insights);
    } catch (error) {
      console.error('Error fetching Instagram insights:', error);
      res.status(500).json({
        message: 'Failed to fetch Instagram insights',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.get('/api/instagram/test', async (req, res) => {
    console.log('=== Multi-API Instagram Test ===');
    try {
      // Test Instagram Basic Display API first (simpler auth)
      const { instagramBasicApi } = await import('./instagramBasicApi.js');
      const basicResult = await instagramBasicApi.testBasicConnection();
      
      // Test Facebook Business API as fallback
      const { testFacebookPageAccess } = await import('./facebookPageTest.js');
      const businessResult = await testFacebookPageAccess();
      
      // Check which approach worked
      const basicSuccess = basicResult.success;
      const businessSuccess = businessResult.tests?.direct_instagram?.success;
      
      if (basicSuccess) {
        res.json({
          connected: true,
          message: 'Instagram Basic Display API connection successful',
          profile: {
            username: basicResult.profile?.username || 'foodio.victoria',
            followers: null, // Basic API doesn't provide follower count
            following: null,
            posts: null
          },
          api_type: 'Instagram Basic Display',
          test_results: { basic: basicResult, business: businessResult },
          endpoint_version: 'MULTI_API_TEST'
        });
      } else if (businessSuccess) {
        res.json({
          connected: true,
          message: 'Instagram Business API connection successful',
          profile: {
            username: businessResult.instagram_profile.username,
            followers: businessResult.instagram_profile.followers_count,
            following: businessResult.instagram_profile.follows_count,
            posts: businessResult.instagram_profile.media_count
          },
          api_type: 'Instagram Business',
          test_results: { basic: basicResult, business: businessResult },
          endpoint_version: 'MULTI_API_TEST'
        });
      } else {
        res.json({
          connected: false,
          message: 'Both Instagram APIs failed - Facebook app may be restricted',
          error: 'Facebook Login unavailable - app in review or restricted',
          test_results: { basic: basicResult, business: businessResult },
          endpoint_version: 'MULTI_API_TEST'
        });
      }
    } catch (error) {
      console.error('Instagram API test failed:', error);
      res.status(500).json({
        connected: false,
        message: 'Instagram API test failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint_version: 'MULTI_API_TEST'
      });
    }
  });

  // Content creators endpoints
  app.get('/api/content-creators', async (req, res) => {
    try {
      const { contentCreators } = await import('../shared/schema.js');
      const { eq } = await import('drizzle-orm');
      const cityCode = req.query.city || 'victoria';
      
      const creators = await db
        .select()
        .from(contentCreators)
        .where(eq(contentCreators.cityCode, cityCode))
        .where(eq(contentCreators.isFeatured, true))
        .orderBy(contentCreators.sortOrder);
      
      res.json(creators);
    } catch (error) {
      console.error('Error fetching content creators:', error);
      res.status(500).json({ message: 'Failed to fetch content creators' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
