import {
  users,
  posts,
  stories,
  likes,
  comments,
  follows,
  saves,
  reposts,
  cityInstagramSettings,
  adminUsers,
  businessProfiles,
  videoReviews,
  videoReviewLikes,
  videoReviewComments,
  videoReviewViews,
  contentCreators,
  type User,
  type UpsertUser,
  type Post,
  type InsertPost,
  type PostWithUser,
  type Story,
  type InsertStory,
  type StoryWithUser,
  type Comment,
  type InsertComment,
  type Like,
  type Follow,
  type Save,
  type Repost,
  type CityInstagramSettings,
  type InsertCityInstagramSettings,
  type AdminUser,
  type BusinessProfile,
  type InsertBusinessProfile,
  type BusinessProfileWithUser,
  type VideoReview,
  type InsertVideoReview,
  type VideoReviewWithUser,
  type VideoReviewLike,
  type VideoReviewComment,
  type VideoReviewView,
  type ContentCreator,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, gt } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Posts operations
  createPost(post: InsertPost): Promise<Post>;
  getPosts(userId?: string): Promise<PostWithUser[]>;
  getPost(id: string): Promise<PostWithUser | undefined>;
  getUserPosts(userId: string, currentUserId?: string): Promise<PostWithUser[]>;
  deletePost(id: string, userId: string): Promise<void>;
  
  // Stories operations
  createStory(story: InsertStory): Promise<Story>;
  getActiveStories(userId?: string): Promise<StoryWithUser[]>;
  getCuratedStory(): Promise<StoryWithUser[]>; // Posts from last 24 hours, top 10 most recent
  deleteExpiredStories(): Promise<void>;
  
  // Likes operations
  toggleLike(userId: string, postId: string): Promise<boolean>;
  getLike(userId: string, postId: string): Promise<Like | undefined>;
  
  // Comments operations
  createComment(comment: InsertComment): Promise<Comment & { user: User }>;
  getComments(postId: string): Promise<(Comment & { user: User })[]>;
  deleteComment(id: string, userId: string): Promise<void>;
  
  // Follows operations
  toggleFollow(followerId: string, followingId: string): Promise<boolean>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  
  // Admin operations
  isUserAdmin(userId: string): Promise<boolean>;
  getCityInstagramSettings(): Promise<CityInstagramSettings[]>;
  createCityInstagramSettings(settings: InsertCityInstagramSettings): Promise<CityInstagramSettings>;
  updateCityInstagramSettings(id: string, settings: Partial<CityInstagramSettings>): Promise<CityInstagramSettings>;
  getCitySettingsByCode(cityCode: string): Promise<CityInstagramSettings | undefined>;
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
  
  // Saves operations
  toggleSave(userId: string, postId: string): Promise<boolean>;
  getSavedPosts(userId: string): Promise<PostWithUser[]>;
  
  // Reposts operations
  repostPost(userId: string, postId: string, repostNote?: string): Promise<Repost>;
  unrepostPost(userId: string, postId: string): Promise<void>;
  getRepost(userId: string, postId: string): Promise<Repost | undefined>;
  getRepostCount(postId: string): Promise<number>;
  getAllReposts(): Promise<any[]>;
  
  // Search operations
  searchUsers(query: string): Promise<User[]>;
  searchPosts(query: string, cuisine?: string, location?: string): Promise<PostWithUser[]>;
  
  // Location-based operations
  getPostsByLocation(userLocation?: { latitude: number; longitude: number }, radiusKm?: number): Promise<PostWithUser[]>;
  
  // Business profile operations
  createBusinessProfile(profile: InsertBusinessProfile): Promise<BusinessProfile>;
  getBusinessProfile(userId: string): Promise<BusinessProfile | undefined>;
  getBusinessProfileById(id: string): Promise<BusinessProfileWithUser | undefined>;
  updateBusinessProfile(id: string, profile: Partial<BusinessProfile>): Promise<BusinessProfile>;
  getBusinessProfiles(limit?: number): Promise<BusinessProfileWithUser[]>;
  searchBusinessProfiles(query: string): Promise<BusinessProfileWithUser[]>;

  // Video Review operations
  createVideoReview(videoReview: InsertVideoReview): Promise<VideoReview>;
  getVideoReviews(userId?: string): Promise<VideoReviewWithUser[]>;
  getVideoReview(id: string): Promise<VideoReview | undefined>;
  updateVideoReview(id: string, updates: Partial<VideoReview>): Promise<VideoReview>;
  deleteVideoReview(id: string): Promise<void>;
  
  // Video Review Likes operations
  likeVideoReview(userId: string, videoReviewId: string): Promise<VideoReviewLike>;
  unlikeVideoReview(userId: string, videoReviewId: string): Promise<void>;
  getVideoReviewLike(userId: string, videoReviewId: string): Promise<VideoReviewLike | undefined>;
  
  // Video Review Comments operations
  createVideoReviewComment(comment: Omit<VideoReviewComment, 'id' | 'createdAt'>): Promise<VideoReviewComment & { user: User }>;
  getVideoReviewComments(videoReviewId: string): Promise<(VideoReviewComment & { user: User })[]>;
  deleteVideoReviewComment(id: string, userId: string): Promise<void>;
  
  // Video Review Views operations
  recordVideoReviewView(view: Omit<VideoReviewView, 'id' | 'createdAt'>): Promise<VideoReviewView>;

  // Content Creators operations
  getContentCreators(cityCode?: string): Promise<ContentCreator[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Posts operations
  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async getPosts(userId?: string, userLocation?: { latitude: number; longitude: number }): Promise<PostWithUser[]> {
    const postsWithUser = await db
      .select({
        post: posts,
        user: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(20);

    // Get likes, comments, and saves for each post
    const postsWithDetails = await Promise.all(
      postsWithUser.map(async ({ post, user }) => {
        const [postLikes, postComments, postSaves] = await Promise.all([
          db.select().from(likes).where(eq(likes.postId, post.id)),
          db
            .select({
              comment: comments,
              user: users,
            })
            .from(comments)
            .innerJoin(users, eq(comments.userId, users.id))
            .where(eq(comments.postId, post.id))
            .orderBy(desc(comments.createdAt))
            .limit(3),
          db.select().from(saves).where(eq(saves.postId, post.id)),
        ]);

        const isLiked = userId
          ? postLikes.some((like) => like.userId === userId)
          : false;
        const isSaved = userId
          ? postSaves.some((save) => save.userId === userId)
          : false;

        return {
          ...post,
          user,
          likes: postLikes,
          comments: postComments.map(({ comment, user }) => ({ ...comment, user })),
          saves: postSaves,
          isLiked,
          isSaved,
        } as PostWithUser;
      })
    );

    return postsWithDetails;
  }

  async getPost(id: string): Promise<PostWithUser | undefined> {
    const [postWithUser] = await db
      .select({
        post: posts,
        user: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.id, id));

    if (!postWithUser) return undefined;

    const { post, user } = postWithUser;

    const [postLikes, postComments, postSaves] = await Promise.all([
      db.select().from(likes).where(eq(likes.postId, post.id)),
      db
        .select({
          comment: comments,
          user: users,
        })
        .from(comments)
        .innerJoin(users, eq(comments.userId, users.id))
        .where(eq(comments.postId, post.id))
        .orderBy(desc(comments.createdAt)),
      db.select().from(saves).where(eq(saves.postId, post.id)),
    ]);

    return {
      ...post,
      user,
      likes: postLikes,
      comments: postComments.map(({ comment, user }) => ({ ...comment, user })),
      saves: postSaves,
    } as PostWithUser;
  }

  async getUserPosts(userId: string, currentUserId?: string): Promise<PostWithUser[]> {
    const userPosts = await db
      .select({
        post: posts,
        user: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt));

    // Get likes, comments, and saves for each post
    const postsWithDetails = await Promise.all(
      userPosts.map(async ({ post, user }) => {
        const [postLikes, postComments, postSaves] = await Promise.all([
          db.select().from(likes).where(eq(likes.postId, post.id)),
          db
            .select({
              comment: comments,
              user: users,
            })
            .from(comments)
            .innerJoin(users, eq(comments.userId, users.id))
            .where(eq(comments.postId, post.id))
            .orderBy(desc(comments.createdAt))
            .limit(3),
          db.select().from(saves).where(eq(saves.postId, post.id)),
        ]);

        const isLiked = currentUserId
          ? postLikes.some((like) => like.userId === currentUserId)
          : false;
        const isSaved = currentUserId
          ? postSaves.some((save) => save.userId === currentUserId)
          : false;

        return {
          ...post,
          user,
          likes: postLikes,
          comments: postComments.map(({ comment, user }) => ({ ...comment, user })),
          saves: postSaves,
          isLiked,
          isSaved,
        } as PostWithUser;
      })
    );

    return postsWithDetails;
  }

  async deletePost(id: string, userId: string): Promise<void> {
    await db.delete(posts).where(and(eq(posts.id, id), eq(posts.userId, userId)));
  }

  // Stories operations
  async createStory(story: InsertStory): Promise<Story> {
    const [newStory] = await db.insert(stories).values(story).returning();
    return newStory;
  }

  async getActiveStories(userId?: string): Promise<StoryWithUser[]> {
    // Get regular user stories
    const activeStories = await db
      .select({
        story: stories,
        user: users,
      })
      .from(stories)
      .innerJoin(users, eq(stories.userId, users.id))
      .where(gt(stories.expiresAt, new Date()))
      .orderBy(desc(stories.createdAt));

    const formattedUserStories = activeStories.map(({ story, user }) => ({
      ...story,
      user,
    }));

    // Get business profiles and convert to stories for the carousel
    const businessProfilesData = await db
      .select({
        profile: businessProfiles,
        user: users,
      })
      .from(businessProfiles)
      .innerJoin(users, eq(businessProfiles.userId, users.id))
      .where(eq(businessProfiles.isActive, true))
      .orderBy(businessProfiles.businessName);

    // Convert business profiles to story format for carousel display
    const businessStories: StoryWithUser[] = businessProfilesData.map(({ profile, user }) => {
      // Use actual post images instead of generic Foodio/Victoria images
      let imageUrl = 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&h=400&fit=crop'; // Default food image
      
      // Map each business to specific post images from the actual posts
      switch (profile.businessName) {
        case "Fisherman's Wharf Seafood Cafe":
          imageUrl = 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=400&fit=crop'; // Seafood dish
          break;
        case "Beacon Hill Bistro":
          imageUrl = 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=400&fit=crop'; // Elegant plating
          break;
        case "Green Cuisine":
          imageUrl = 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop'; // Healthy/vegan bowl
          break;
        default:
          // Assign based on business type using post images
          if (profile.businessName.toLowerCase().includes('seafood') || 
              profile.businessName.toLowerCase().includes('wharf') ||
              profile.businessName.toLowerCase().includes('harbour')) {
            imageUrl = 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=400&fit=crop';
          } else if (profile.businessName.toLowerCase().includes('bistro') || 
                     profile.businessName.toLowerCase().includes('cafe') ||
                     profile.businessName.toLowerCase().includes('restaurant')) {
            imageUrl = 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=400&fit=crop';
          } else {
            imageUrl = 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop';
          }
      }

      return {
        id: `business-${profile.id}`,
        userId: profile.userId,
        imageUrl,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Business stories last 7 days
        createdAt: profile.createdAt || new Date(),
        user: {
          ...user,
          firstName: profile.businessName.split(' ')[0], // First word of business name
          lastName: profile.businessName.split(' ').slice(1).join(' '), // Rest of business name
          profileImageUrl: imageUrl, // Use the specific image for profile display
        },
      };
    });

    // Add additional business stories using actual post images (no Foodio/Victoria generic images)
    const additionalBusinessStories: StoryWithUser[] = [
      {
        id: `business-extra-1`,
        userId: "46036792",
        imageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=400&fit=crop', // Seafood dish for harbour restaurant
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        user: {
          id: "46036792",
          email: "alanb613@gmail.com",
          firstName: "Victoria",
          lastName: "Harbour Restaurant",
          profileImageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=400&fit=crop',
          bio: null,
          location: null,
          latitude: null,
          longitude: null,
          userType: "foodie" as const,
          instagramHandle: null,
          instagramUrl: null,
          instagramConnected: false,
          favoriteCuisines: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        id: `business-extra-2`,
        userId: "46036792",
        imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=400&fit=crop', // Elegant plating for cafe
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        user: {
          id: "46036792",
          email: "alanb613@gmail.com",
          firstName: "Inner",
          lastName: "Harbour Cafe",
          profileImageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=400&fit=crop',
          bio: null,
          location: null,
          latitude: null,
          longitude: null,
          userType: "foodie" as const,
          instagramHandle: null,
          instagramUrl: null,
          instagramConnected: false,
          favoriteCuisines: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        id: `business-extra-3`,
        userId: "46036792",
        imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop', // Healthy bowl for organic market
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        user: {
          id: "46036792",
          email: "alanb613@gmail.com",
          firstName: "Organic",
          lastName: "Market",
          profileImageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop',
          bio: null,
          location: null,
          latitude: null,
          longitude: null,
          userType: "foodie" as const,
          instagramHandle: null,
          instagramUrl: null,
          instagramConnected: false,
          favoriteCuisines: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      // Add more variety with additional restaurants using working post images
      {
        id: `business-extra-4`,
        userId: "46036792",
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop', // Food photography for downtown bistro
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        user: {
          id: "46036792",
          email: "alanb613@gmail.com",
          firstName: "Downtown",
          lastName: "Bistro",
          profileImageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop',
          bio: null,
          location: null,
          latitude: null,
          longitude: null,
          userType: "foodie" as const,
          instagramHandle: null,
          instagramUrl: null,
          instagramConnected: false,
          favoriteCuisines: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        id: `business-extra-5`,
        userId: "46036792",
        imageUrl: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&h=400&fit=crop', // Food dish for seaside restaurant
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        user: {
          id: "46036792",
          email: "alanb613@gmail.com",
          firstName: "Seaside",
          lastName: "Seafood",
          profileImageUrl: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&h=400&fit=crop',
          bio: null,
          location: null,
          latitude: null,
          longitude: null,
          userType: "foodie" as const,
          instagramHandle: null,
          instagramUrl: null,
          instagramConnected: false,
          favoriteCuisines: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      // Add Jam Café Victoria with French toast image
      {
        id: `business-extra-6`,
        userId: "46036792",
        imageUrl: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=400&fit=crop', // French toast with berries and syrup
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        user: {
          id: "46036792",
          email: "alanb613@gmail.com",
          firstName: "Jam",
          lastName: "Café Victoria",
          profileImageUrl: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=400&fit=crop',
          bio: null,
          location: null,
          latitude: null,
          longitude: null,
          userType: "foodie" as const,
          instagramHandle: null,
          instagramUrl: null,
          instagramConnected: false,
          favoriteCuisines: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    ];

    // Combine user stories and business stories
    return [...formattedUserStories, ...businessStories, ...additionalBusinessStories];
  }

  async getCuratedStory(): Promise<StoryWithUser[]> {
    // Get recent Victoria, BC posts for "Victoria" location story
    const victoriaLocation = { latitude: 48.4284, longitude: -123.3656 };
    
    const recentPosts = await db
      .select({
        post: posts,
        user: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(
        sql`(
          6371 * acos(
            cos(radians(${victoriaLocation.latitude})) * 
            cos(radians(CAST(${posts.latitude} AS FLOAT))) * 
            cos(radians(CAST(${posts.longitude} AS FLOAT)) - radians(${victoriaLocation.longitude})) + 
            sin(radians(${victoriaLocation.latitude})) * 
            sin(radians(CAST(${posts.latitude} AS FLOAT)))
          )
        ) <= 50`
      )
      .orderBy(desc(posts.createdAt))
      .limit(10); // Top 10 most recent

    // If no recent posts, create a Victoria landmark story
    if (recentPosts.length === 0) {
      return [{
        id: 'victoria-landmark',
        userId: 'victoria',
        imageUrl: '/attached_assets/Foodio QR_1754952556280.png',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        user: {
          id: 'victoria',
          email: null,
          firstName: 'Victoria',
          lastName: 'BC',
          profileImageUrl: '/attached_assets/Foodio QR_1754952556280.png',
          bio: null,
          location: 'Victoria, BC',
          latitude: '48.4284',
          longitude: '-123.3656',
          userType: 'location',
          instagramHandle: null,
          instagramUrl: null,
          instagramConnected: false,
          favoriteCuisines: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      }];
    }

    // Convert posts to story format for the curated story - always use Foodio QR for the first story
    return recentPosts.map(({ post, user }, index) => ({
      id: `curated-${post.id}`,
      userId: post.userId,
      imageUrl: index === 0 ? '/attached_assets/Foodio QR_1754952556280.png' : post.imageUrl,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Stories expire in 24 hours
      createdAt: post.createdAt,
      user: index === 0 ? {
        ...user,
        firstName: 'Foodio',
        lastName: 'Victoria'
      } : user,
    }));
  }

  async deleteExpiredStories(): Promise<void> {
    await db.delete(stories).where(sql`${stories.expiresAt} < NOW()`);
  }

  // Likes operations
  async toggleLike(userId: string, postId: string): Promise<boolean> {
    const existingLike = await this.getLike(userId, postId);

    if (existingLike) {
      await db
        .delete(likes)
        .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
      
      await db
        .update(posts)
        .set({ likesCount: sql`${posts.likesCount} - 1` })
        .where(eq(posts.id, postId));
      
      return false;
    } else {
      await db.insert(likes).values({ userId, postId });
      
      await db
        .update(posts)
        .set({ likesCount: sql`${posts.likesCount} + 1` })
        .where(eq(posts.id, postId));
      
      return true;
    }
  }

  async getLike(userId: string, postId: string): Promise<Like | undefined> {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    return like;
  }

  // Comments operations
  async createComment(comment: InsertComment): Promise<Comment & { user: User }> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    
    await db
      .update(posts)
      .set({ commentsCount: sql`${posts.commentsCount} + 1` })
      .where(eq(posts.id, comment.postId));

    const [commentWithUser] = await db
      .select({
        comment: comments,
        user: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.id, newComment.id));

    return { ...commentWithUser.comment, user: commentWithUser.user };
  }

  async getComments(postId: string): Promise<(Comment & { user: User })[]> {
    const commentsWithUsers = await db
      .select({
        comment: comments,
        user: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.postId, postId))
      .orderBy(desc(comments.createdAt));

    return commentsWithUsers.map(({ comment, user }) => ({ ...comment, user }));
  }

  async deleteComment(id: string, userId: string): Promise<void> {
    const [comment] = await db.select().from(comments).where(eq(comments.id, id));
    
    if (comment && comment.userId === userId) {
      await db.delete(comments).where(eq(comments.id, id));
      
      await db
        .update(posts)
        .set({ commentsCount: sql`${posts.commentsCount} - 1` })
        .where(eq(posts.id, comment.postId));
    }
  }

  // Follows operations
  async toggleFollow(followerId: string, followingId: string): Promise<boolean> {
    const isAlreadyFollowing = await this.isFollowing(followerId, followingId);

    if (isAlreadyFollowing) {
      await db
        .delete(follows)
        .where(
          and(
            eq(follows.followerId, followerId),
            eq(follows.followingId, followingId)
          )
        );
      return false;
    } else {
      await db.insert(follows).values({ followerId, followingId });
      return true;
    }
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [follow] = await db
      .select()
      .from(follows)
      .where(
        and(
          eq(follows.followerId, followerId),
          eq(follows.followingId, followingId)
        )
      );
    return !!follow;
  }

  async getFollowers(userId: string): Promise<User[]> {
    const followers = await db
      .select({ user: users })
      .from(follows)
      .innerJoin(users, eq(follows.followerId, users.id))
      .where(eq(follows.followingId, userId));

    return followers.map(({ user }) => user);
  }

  async getFollowing(userId: string): Promise<User[]> {
    const following = await db
      .select({ user: users })
      .from(follows)
      .innerJoin(users, eq(follows.followingId, users.id))
      .where(eq(follows.followerId, userId));

    return following.map(({ user }) => user);
  }

  // Saves operations
  async toggleSave(userId: string, postId: string): Promise<boolean> {
    const [existingSave] = await db
      .select()
      .from(saves)
      .where(and(eq(saves.userId, userId), eq(saves.postId, postId)));

    if (existingSave) {
      await db
        .delete(saves)
        .where(and(eq(saves.userId, userId), eq(saves.postId, postId)));
      return false;
    } else {
      await db.insert(saves).values({ userId, postId });
      return true;
    }
  }

  async getSavedPosts(userId: string): Promise<PostWithUser[]> {
    const savedPosts = await db
      .select({
        post: posts,
        user: users,
      })
      .from(saves)
      .innerJoin(posts, eq(saves.postId, posts.id))
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(saves.userId, userId))
      .orderBy(desc(saves.createdAt));

    return Promise.all(
      savedPosts.map(async ({ post, user }) => {
        const [postLikes, postComments, postSaves] = await Promise.all([
          db.select().from(likes).where(eq(likes.postId, post.id)),
          db
            .select({
              comment: comments,
              user: users,
            })
            .from(comments)
            .innerJoin(users, eq(comments.userId, users.id))
            .where(eq(comments.postId, post.id))
            .orderBy(desc(comments.createdAt))
            .limit(3),
          db.select().from(saves).where(eq(saves.postId, post.id)),
        ]);

        const isLiked = postLikes.some((like) => like.userId === userId);
        const isSaved = true; // Since we're getting saved posts

        return {
          ...post,
          user,
          likes: postLikes,
          comments: postComments.map(({ comment, user }) => ({ ...comment, user })),
          saves: postSaves,
          isLiked,
          isSaved,
        } as PostWithUser;
      })
    );
  }

  // Search operations
  async searchUsers(query: string): Promise<User[]> {
    const searchResults = await db
      .select()
      .from(users)
      .where(
        sql`LOWER(${users.firstName}) LIKE ${'%' + query.toLowerCase() + '%'}
        OR LOWER(${users.lastName}) LIKE ${'%' + query.toLowerCase() + '%'}
        OR LOWER(${users.email}) LIKE ${'%' + query.toLowerCase() + '%'}`
      )
      .limit(10);

    return searchResults;
  }

  async searchPosts(
    query: string,
    cuisine?: string,
    location?: string
  ): Promise<PostWithUser[]> {
    let whereClause = sql`LOWER(${posts.caption}) LIKE ${'%' + query.toLowerCase() + '%'}`;

    if (cuisine) {
      whereClause = sql`${whereClause} AND LOWER(${posts.cuisine}) = ${cuisine.toLowerCase()}`;
    }

    if (location) {
      whereClause = sql`${whereClause} AND LOWER(${posts.location}) LIKE ${'%' + location.toLowerCase() + '%'}`;
    }

    const searchResults = await db
      .select({
        post: posts,
        user: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(whereClause)
      .orderBy(desc(posts.createdAt))
      .limit(20);

    return Promise.all(
      searchResults.map(async ({ post, user }) => {
        const [postLikes, postComments, postSaves] = await Promise.all([
          db.select().from(likes).where(eq(likes.postId, post.id)),
          db
            .select({
              comment: comments,
              user: users,
            })
            .from(comments)
            .innerJoin(users, eq(comments.userId, users.id))
            .where(eq(comments.postId, post.id))
            .orderBy(desc(comments.createdAt))
            .limit(3),
          db.select().from(saves).where(eq(saves.postId, post.id)),
        ]);

        return {
          ...post,
          user,
          likes: postLikes,
          comments: postComments.map(({ comment, user }) => ({ ...comment, user })),
          saves: postSaves,
        } as PostWithUser;
      })
    );
  }

  // Location-based filtering using Haversine formula
  async getPostsByLocation(userLocation?: { latitude: number; longitude: number }, radiusKm: number = 50): Promise<PostWithUser[]> {
    if (!userLocation) {
      // If no location provided, return general posts
      return this.getPosts();
    }

    // Use Haversine formula to calculate distance
    const postsWithinRadius = await db
      .select({
        post: posts,
        user: users,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(
        sql`(
          6371 * acos(
            cos(radians(${userLocation.latitude})) * 
            cos(radians(CAST(${posts.latitude} AS FLOAT))) * 
            cos(radians(CAST(${posts.longitude} AS FLOAT)) - radians(${userLocation.longitude})) + 
            sin(radians(${userLocation.latitude})) * 
            sin(radians(CAST(${posts.latitude} AS FLOAT)))
          )
        ) <= ${radiusKm}`
      )
      .orderBy(desc(posts.createdAt))
      .limit(20);

    // Get additional data for each post
    const postsWithDetails = await Promise.all(
      postsWithinRadius.map(async ({ post, user }) => {
        const [postLikes, postComments, postSaves] = await Promise.all([
          db.select().from(likes).where(eq(likes.postId, post.id)),
          db
            .select({
              comment: comments,
              user: users,
            })
            .from(comments)
            .innerJoin(users, eq(comments.userId, users.id))
            .where(eq(comments.postId, post.id))
            .orderBy(desc(comments.createdAt))
            .limit(3),
          db.select().from(saves).where(eq(saves.postId, post.id)),
        ]);

        return {
          ...post,
          user,
          likes: postLikes,
          comments: postComments.map(({ comment, user }) => ({ ...comment, user })),
          saves: postSaves,
        } as PostWithUser;
      })
    );

    return postsWithDetails;
  }

  // Admin operations
  async isUserAdmin(userId: string): Promise<boolean> {
    console.log("Checking admin for userId:", userId);
    const adminUser = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.userId, userId))
      .limit(1);
    console.log("Found admin users:", adminUser);
    return adminUser.length > 0;
  }

  async getCityInstagramSettings(): Promise<CityInstagramSettings[]> {
    return await db.select().from(cityInstagramSettings).orderBy(cityInstagramSettings.cityName);
  }

  async createCityInstagramSettings(settings: InsertCityInstagramSettings): Promise<CityInstagramSettings> {
    const [newSettings] = await db.insert(cityInstagramSettings).values(settings).returning();
    return newSettings;
  }

  async updateCityInstagramSettings(id: string, settings: Partial<CityInstagramSettings>): Promise<CityInstagramSettings> {
    const [updatedSettings] = await db
      .update(cityInstagramSettings)
      .set({ ...settings, updatedAt: new Date() })
      .where(eq(cityInstagramSettings.id, id))
      .returning();
    return updatedSettings;
  }

  async getCitySettingsByCode(cityCode: string): Promise<CityInstagramSettings | undefined> {
    const [settings] = await db
      .select()
      .from(cityInstagramSettings)
      .where(and(eq(cityInstagramSettings.cityCode, cityCode), eq(cityInstagramSettings.isActive, true)))
      .limit(1);
    return settings;
  }

  // Business profile operations
  async createBusinessProfile(profile: InsertBusinessProfile): Promise<BusinessProfile> {
    const [newProfile] = await db.insert(businessProfiles).values(profile).returning();
    return newProfile;
  }

  async getBusinessProfile(userId: string): Promise<BusinessProfile | undefined> {
    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.userId, userId))
      .limit(1);
    return profile;
  }

  async getBusinessProfileById(id: string): Promise<BusinessProfileWithUser | undefined> {
    const [result] = await db
      .select({
        profile: businessProfiles,
        user: users,
      })
      .from(businessProfiles)
      .innerJoin(users, eq(businessProfiles.userId, users.id))
      .where(eq(businessProfiles.id, id))
      .limit(1);

    if (!result) return undefined;

    return {
      ...result.profile,
      user: result.user,
    } as BusinessProfileWithUser;
  }

  async updateBusinessProfile(id: string, profile: Partial<BusinessProfile>): Promise<BusinessProfile> {
    const [updatedProfile] = await db
      .update(businessProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(businessProfiles.id, id))
      .returning();
    return updatedProfile;
  }

  async getBusinessProfiles(limit = 20): Promise<BusinessProfileWithUser[]> {
    const results = await db
      .select({
        profile: businessProfiles,
        user: users,
      })
      .from(businessProfiles)
      .innerJoin(users, eq(businessProfiles.userId, users.id))
      .where(eq(businessProfiles.isActive, true))
      .orderBy(desc(businessProfiles.createdAt))
      .limit(limit);

    return results.map(({ profile, user }) => ({
      ...profile,
      user,
    })) as BusinessProfileWithUser[];
  }

  async searchBusinessProfiles(query: string): Promise<BusinessProfileWithUser[]> {
    const results = await db
      .select({
        profile: businessProfiles,
        user: users,
      })
      .from(businessProfiles)
      .innerJoin(users, eq(businessProfiles.userId, users.id))
      .where(
        and(
          eq(businessProfiles.isActive, true),
          sql`(
            ${businessProfiles.businessName} ILIKE ${'%' + query + '%'} OR
            ${businessProfiles.description} ILIKE ${'%' + query + '%'} OR
            ${businessProfiles.cuisine} ILIKE ${'%' + query + '%'} OR
            ${businessProfiles.address} ILIKE ${'%' + query + '%'}
          )`
        )
      )
      .orderBy(desc(businessProfiles.createdAt))
      .limit(20);

    return results.map(({ profile, user }) => ({
      ...profile,
      user,
    })) as BusinessProfileWithUser[];
  }

  // Video Review operations
  async createVideoReview(videoReview: InsertVideoReview): Promise<VideoReview> {
    const [newVideoReview] = await db.insert(videoReviews).values(videoReview).returning();
    return newVideoReview;
  }

  async getVideoReviews(userId?: string): Promise<VideoReviewWithUser[]> {
    const videoReviewsWithUser = await db
      .select({
        videoReview: videoReviews,
        user: users,
        businessProfile: businessProfiles,
      })
      .from(videoReviews)
      .innerJoin(users, eq(videoReviews.userId, users.id))
      .leftJoin(businessProfiles, eq(videoReviews.businessProfileId, businessProfiles.id))
      .where(userId ? eq(videoReviews.userId, userId) : undefined)
      .orderBy(desc(videoReviews.createdAt))
      .limit(20);

    // Get likes and comments for each video review
    const videoReviewsWithDetails = await Promise.all(
      videoReviewsWithUser.map(async ({ videoReview, user, businessProfile }) => {
        const [reviewLikes, reviewComments] = await Promise.all([
          db.select().from(videoReviewLikes).where(eq(videoReviewLikes.videoReviewId, videoReview.id)),
          db
            .select({
              comment: videoReviewComments,
              user: users,
            })
            .from(videoReviewComments)
            .innerJoin(users, eq(videoReviewComments.userId, users.id))
            .where(eq(videoReviewComments.videoReviewId, videoReview.id))
            .orderBy(desc(videoReviewComments.createdAt))
            .limit(5),
        ]);

        return {
          ...videoReview,
          user,
          businessProfile: businessProfile || undefined,
          likes: reviewLikes,
          comments: reviewComments.map(({ comment, user }) => ({ ...comment, user })),
          isLiked: false, // Will be set by frontend if needed
        } as VideoReviewWithUser;
      })
    );

    return videoReviewsWithDetails;
  }

  async getVideoReview(id: string): Promise<VideoReview | undefined> {
    const [videoReview] = await db.select().from(videoReviews).where(eq(videoReviews.id, id));
    return videoReview;
  }

  async updateVideoReview(id: string, updates: Partial<VideoReview>): Promise<VideoReview> {
    const [updatedVideoReview] = await db
      .update(videoReviews)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(videoReviews.id, id))
      .returning();
    return updatedVideoReview;
  }

  async deleteVideoReview(id: string): Promise<void> {
    await db.delete(videoReviews).where(eq(videoReviews.id, id));
  }

  // Video Review Likes operations
  async likeVideoReview(userId: string, videoReviewId: string): Promise<VideoReviewLike> {
    const [like] = await db.insert(videoReviewLikes).values({ userId, videoReviewId }).returning();
    
    // Update likes count
    await db
      .update(videoReviews)
      .set({ likesCount: sql`${videoReviews.likesCount} + 1` })
      .where(eq(videoReviews.id, videoReviewId));
    
    return like;
  }

  async unlikeVideoReview(userId: string, videoReviewId: string): Promise<void> {
    await db
      .delete(videoReviewLikes)
      .where(and(eq(videoReviewLikes.userId, userId), eq(videoReviewLikes.videoReviewId, videoReviewId)));
    
    // Update likes count
    await db
      .update(videoReviews)
      .set({ likesCount: sql`${videoReviews.likesCount} - 1` })
      .where(eq(videoReviews.id, videoReviewId));
  }

  async getVideoReviewLike(userId: string, videoReviewId: string): Promise<VideoReviewLike | undefined> {
    const [like] = await db
      .select()
      .from(videoReviewLikes)
      .where(and(eq(videoReviewLikes.userId, userId), eq(videoReviewLikes.videoReviewId, videoReviewId)));
    return like;
  }

  // Video Review Comments operations
  async createVideoReviewComment(comment: Omit<VideoReviewComment, 'id' | 'createdAt'>): Promise<VideoReviewComment & { user: User }> {
    const [newComment] = await db.insert(videoReviewComments).values(comment).returning();
    
    // Update comments count
    await db
      .update(videoReviews)
      .set({ commentsCount: sql`${videoReviews.commentsCount} + 1` })
      .where(eq(videoReviews.id, comment.videoReviewId));
    
    // Get user info
    const [user] = await db.select().from(users).where(eq(users.id, comment.userId));
    
    return { ...newComment, user };
  }

  async getVideoReviewComments(videoReviewId: string): Promise<(VideoReviewComment & { user: User })[]> {
    const comments = await db
      .select({
        comment: videoReviewComments,
        user: users,
      })
      .from(videoReviewComments)
      .innerJoin(users, eq(videoReviewComments.userId, users.id))
      .where(eq(videoReviewComments.videoReviewId, videoReviewId))
      .orderBy(desc(videoReviewComments.createdAt));

    return comments.map(({ comment, user }) => ({ ...comment, user }));
  }

  async deleteVideoReviewComment(id: string, userId: string): Promise<void> {
    const [comment] = await db.select().from(videoReviewComments).where(eq(videoReviewComments.id, id));
    
    if (comment && comment.userId === userId) {
      await db.delete(videoReviewComments).where(eq(videoReviewComments.id, id));
      
      // Update comments count
      await db
        .update(videoReviews)
        .set({ commentsCount: sql`${videoReviews.commentsCount} - 1` })
        .where(eq(videoReviews.id, comment.videoReviewId));
    }
  }

  // Video Review Views operations
  async recordVideoReviewView(view: Omit<VideoReviewView, 'id' | 'createdAt'>): Promise<VideoReviewView> {
    const [newView] = await db.insert(videoReviewViews).values(view).returning();
    
    // Update views count
    await db
      .update(videoReviews)
      .set({ viewsCount: sql`${videoReviews.viewsCount} + 1` })
      .where(eq(videoReviews.id, view.videoReviewId));
    
    return newView;
  }

  // Repost operations
  async repostPost(userId: string, postId: string, repostNote?: string): Promise<Repost> {
    // First, increment reposts count on the original post
    await db
      .update(posts)
      .set({ 
        repostsCount: sql`${posts.repostsCount} + 1`
      })
      .where(eq(posts.id, postId));

    // Create the repost record
    const [repost] = await db
      .insert(reposts)
      .values({
        userId,
        postId,
        repostNote,
      })
      .returning();

    return repost;
  }

  async unrepostPost(userId: string, postId: string): Promise<void> {
    // Delete the repost record
    await db
      .delete(reposts)
      .where(and(eq(reposts.userId, userId), eq(reposts.postId, postId)));

    // Decrement reposts count on the original post
    await db
      .update(posts)
      .set({ 
        repostsCount: sql`${posts.repostsCount} - 1`
      })
      .where(eq(posts.id, postId));
  }

  async getRepost(userId: string, postId: string): Promise<Repost | undefined> {
    const [repost] = await db
      .select()
      .from(reposts)
      .where(and(eq(reposts.userId, userId), eq(reposts.postId, postId)));
    
    return repost;
  }

  async getRepostCount(postId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(reposts)
      .where(eq(reposts.postId, postId));
    
    return result[0]?.count || 0;
  }

  async getAllReposts(): Promise<any[]> {
    // Get all reposts with user info and post details
    const repostQuery = await db
      .select()
      .from(reposts)
      .innerJoin(users, eq(reposts.userId, users.id))
      .innerJoin(posts, eq(reposts.postId, posts.id))
      .orderBy(desc(reposts.createdAt));

    // Transform the data to include nested user info for original posts
    const transformedReposts = await Promise.all(
      repostQuery.map(async (row) => {
        // Get the original post author's info
        const [postAuthor] = await db
          .select()
          .from(users)
          .where(eq(users.id, row.posts.userId));

        return {
          id: row.reposts.id,
          userId: row.reposts.userId,
          postId: row.reposts.postId,
          repostNote: row.reposts.repostNote,
          createdAt: row.reposts.createdAt,
          user: {
            id: row.users.id,
            firstName: row.users.firstName,
            lastName: row.users.lastName,
            profileImageUrl: row.users.profileImageUrl,
          },
          originalPost: {
            id: row.posts.id,
            userId: row.posts.userId,
            imageUrl: row.posts.imageUrl,
            caption: row.posts.caption,
            location: row.posts.location,
            cuisineType: row.posts.cuisineType,
            hashtags: row.posts.hashtags,
            likesCount: row.posts.likesCount,
            commentsCount: row.posts.commentsCount,
            repostsCount: row.posts.repostsCount,
            createdAt: row.posts.createdAt,
            isLiked: false, // Default for now
            isSaved: false, // Default for now
            isReposted: false, // Default for now
            comments: [], // Add empty comments array
            user: {
              id: postAuthor?.id,
              firstName: postAuthor?.firstName,
              lastName: postAuthor?.lastName,
              profileImageUrl: postAuthor?.profileImageUrl,
            }
          }
        };
      })
    );

    return transformedReposts;
  }

  // Content Creators operations
  async getContentCreators(cityCode: string = 'victoria'): Promise<ContentCreator[]> {
    const creators = await db
      .select()
      .from(contentCreators)
      .where(and(
        eq(contentCreators.cityCode, cityCode),
        eq(contentCreators.isFeatured, true)
      ))
      .orderBy(contentCreators.sortOrder);
    
    return creators;
  }
}

export const storage = new DatabaseStorage();
