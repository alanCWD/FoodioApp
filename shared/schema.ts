import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  numeric,
  real,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  bio: text("bio"),
  location: varchar("location"),
  latitude: varchar("latitude"), // For precise location matching
  longitude: varchar("longitude"),
  userType: varchar("user_type").default("foodie"), // "foodie", "restaurant", "chef", "winery"
  instagramHandle: varchar("instagram_handle"), // Connected Instagram account
  instagramUrl: varchar("instagram_url"), // Direct link to Instagram page
  instagramConnected: boolean("instagram_connected").default(false),
  isContentCreator: boolean("is_content_creator").default(false),
  creatorType: varchar("creator_type"), // "foodie", "chef", "blogger", "author"
  vendastaBusinessId: varchar("vendasta_business_id"),
  cityCode: varchar("city_code").default("victoria"), // "victoria", "vancouver", "sidney"
  favoriteCuisines: text("favorite_cuisines").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: varchar("image_url").notNull(),
  caption: text("caption"),
  location: varchar("location"),
  latitude: varchar("latitude"), // For location-based discovery
  longitude: varchar("longitude"),
  cuisine: varchar("cuisine"),
  hashtags: text("hashtags").array(),
  likesCount: integer("likes_count").default(0),
  commentsCount: integer("comments_count").default(0),
  repostsCount: integer("reposts_count").default(0),
  originalPostId: varchar("original_post_id").references(() => posts.id), // For reposts
  repostNote: text("repost_note"), // User's note when reposting
  isRepost: boolean("is_repost").default(false),
  instagramSynced: boolean("instagram_synced").default(false), // Track if synced to Instagram
  instagramPostId: varchar("instagram_post_id"), // Store Instagram post ID
  createdAt: timestamp("created_at").defaultNow(),
});

export const stories = pgTable("stories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: varchar("image_url").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const likes = pgTable("likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  postId: varchar("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  postId: varchar("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const follows = pgTable("follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followingId: varchar("following_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const saves = pgTable("saves", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  postId: varchar("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reposts = pgTable("reposts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  postId: varchar("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  repostNote: text("repost_note"), // User's optional note when reposting
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  posts: many(posts),
  stories: many(stories),
  likes: many(likes),
  comments: many(comments),
  following: many(follows, { relationName: "follower" }),
  followers: many(follows, { relationName: "following" }),
  saves: many(saves),
  reposts: many(reposts),
  businessProfile: one(businessProfiles),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  user: one(users, {
    fields: [posts.userId],
    references: [users.id],
  }),
  businessProfile: one(businessProfiles, {
    fields: [posts.userId],
    references: [businessProfiles.userId],
  }),
  originalPost: one(posts, {
    fields: [posts.originalPostId],
    references: [posts.id],
    relationName: "reposts",
  }),
  reposts: many(posts, {
    relationName: "reposts",
  }),
  likes: many(likes),
  comments: many(comments),
  saves: many(saves),
  userReposts: many(reposts),
}));

export const storiesRelations = relations(stories, ({ one }) => ({
  user: one(users, {
    fields: [stories.userId],
    references: [users.id],
  }),
}));

export const likesRelations = relations(likes, ({ one }) => ({
  user: one(users, {
    fields: [likes.userId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [likes.postId],
    references: [posts.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [comments.postId],
    references: [posts.id],
  }),
}));

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, {
    fields: [follows.followerId],
    references: [users.id],
    relationName: "follower",
  }),
  following: one(users, {
    fields: [follows.followingId],
    references: [users.id],
    relationName: "following",
  }),
}));

export const savesRelations = relations(saves, ({ one }) => ({
  user: one(users, {
    fields: [saves.userId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [saves.postId],
    references: [posts.id],
  }),
}));

export const repostsRelations = relations(reposts, ({ one }) => ({
  user: one(users, {
    fields: [reposts.userId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [reposts.postId],
    references: [posts.id],
  }),
}));

// Schema types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Business profiles table for restaurants
export const businessProfiles = pgTable("business_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  businessName: varchar("business_name").notNull(),
  businessType: varchar("business_type").notNull(), // restaurant, cafe, food_truck, etc.
  description: text("description"),
  address: varchar("address"),
  phone: varchar("phone"),
  website: varchar("website"),
  instagramHandle: varchar("instagram_handle"),
  cuisine: varchar("cuisine"), // Same as posts cuisine
  priceRange: varchar("price_range"), // $, $$, $$$, $$$$
  hours: jsonb("hours"), // Operating hours as JSON
  amenities: text("amenities").array(), // wifi, parking, outdoor_seating, etc.
  profileImageUrl: varchar("profile_image_url"),
  coverImageUrl: varchar("cover_image_url"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  isVerified: boolean("is_verified").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const businessProfileRelations = relations(businessProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [businessProfiles.userId],
    references: [users.id],
  }),
  posts: many(posts),
}));

export type BusinessProfile = typeof businessProfiles.$inferSelect;
export type InsertBusinessProfile = typeof businessProfiles.$inferInsert;
export const insertBusinessProfileSchema = createInsertSchema(businessProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// City Instagram Settings table for multi-city expansion
export const cityInstagramSettings = pgTable("city_instagram_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cityName: varchar("city_name").notNull().unique(),
  cityCode: varchar("city_code").notNull().unique(), // e.g., "vic", "van", "tor"
  latitude: numeric("latitude").notNull(),
  longitude: numeric("longitude").notNull(),
  radiusKm: numeric("radius_km").notNull().default("50"),
  instagramAccount: varchar("instagram_account").notNull(), // e.g., "@foodio.victoria"
  instagramAppId: varchar("instagram_app_id"),
  instagramAppSecret: varchar("instagram_app_secret"), 
  instagramAccessToken: varchar("instagram_access_token"),
  instagramBusinessId: varchar("instagram_business_id"),
  facebookPageId: varchar("facebook_page_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type CityInstagramSettings = typeof cityInstagramSettings.$inferSelect;
export type InsertCityInstagramSettings = typeof cityInstagramSettings.$inferInsert;
export const insertCityInstagramSettingsSchema = createInsertSchema(cityInstagramSettings);

// Featured content creators for each city
export const contentCreators = pgTable("content_creators", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  cityCode: varchar("city_code").notNull(),
  displayName: varchar("display_name").notNull(),
  instagramHandle: varchar("instagram_handle").notNull(),
  instagramUrl: varchar("instagram_url").notNull(),
  profileImageUrl: varchar("profile_image_url"),
  bio: text("bio"),
  creatorType: varchar("creator_type").notNull(), // "foodie", "chef", "blogger", "author"
  followerCount: integer("follower_count"),
  postCount: integer("post_count"),
  isVerified: boolean("is_verified").default(false),
  isFeatured: boolean("is_featured").default(false),
  sortOrder: integer("sort_order").default(0),
  lastSyncAt: timestamp("last_sync_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type ContentCreator = typeof contentCreators.$inferSelect;
export type InsertContentCreator = typeof contentCreators.$inferInsert;
export const insertContentCreatorSchema = createInsertSchema(contentCreators);

// Admin users table for managing city settings
export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").notNull().default("admin"), // admin, super_admin, city_manager
  cityAccess: text("city_access").array(), // cities this admin can manage
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = typeof adminUsers.$inferInsert;
export const insertAdminUserSchema = createInsertSchema(adminUsers);

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
  likesCount: true,
  commentsCount: true,
});
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

export type Repost = typeof reposts.$inferSelect;
export type InsertRepost = typeof reposts.$inferInsert;
export const insertRepostSchema = createInsertSchema(reposts).omit({
  id: true,
  createdAt: true,
});

export const insertStorySchema = createInsertSchema(stories).omit({
  id: true,
  createdAt: true,
});
export type InsertStory = z.infer<typeof insertStorySchema>;
export type Story = typeof stories.$inferSelect;

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;

export type Like = typeof likes.$inferSelect;
export type Follow = typeof follows.$inferSelect;
export type Save = typeof saves.$inferSelect;

// Extended types for API responses
export type PostWithUser = Post & {
  user: User;
  likes: Like[];
  comments: (Comment & { user: User })[];
  saves: Save[];
  originalPost?: PostWithUser; // For reposts
  isLiked?: boolean;
  isSaved?: boolean;
  isReposted?: boolean;
};

export type StoryWithUser = Story & {
  user: User;
};

export type BusinessProfileWithUser = BusinessProfile & {
  user: User;
};

// Video Reviews
export const videoReviews = pgTable("video_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  businessProfileId: varchar("business_profile_id").references(() => businessProfiles.id, { onDelete: "cascade" }),
  
  // Video content
  videoUrl: varchar("video_url").notNull(), // Object storage URL
  thumbnailUrl: varchar("thumbnail_url").notNull(), // Video thumbnail
  title: varchar("title").notNull(),
  description: text("description"),
  duration: integer("duration"), // Duration in seconds
  
  // Review details
  rating: integer("rating").notNull(), // 1-5 stars
  priceRange: varchar("price_range"), // "$", "$$", "$$$", "$$$$"
  cuisine: varchar("cuisine"),
  dishReviewed: varchar("dish_reviewed"), // Specific dish name
  
  // Location and tagging
  location: varchar("location"),
  latitude: varchar("latitude"),
  longitude: varchar("longitude"),
  tags: text("tags").array(), // ["great-service", "romantic", "family-friendly"]
  
  // YouTube integration fields
  youtubeVideoId: varchar("youtube_video_id"), // YouTube video ID after upload
  youtubeChannelId: varchar("youtube_channel_id"), // Which channel it was uploaded to
  youtubeUploadStatus: varchar("youtube_upload_status").default("pending"), // pending, uploading, completed, failed
  youtubeEmbedCode: text("youtube_embed_code"), // Generated embed code for restaurant websites
  
  // Engagement metrics
  viewsCount: integer("views_count").default(0),
  likesCount: integer("likes_count").default(0),
  commentsCount: integer("comments_count").default(0),
  sharesCount: integer("shares_count").default(0),
  
  // Moderation and status
  isPublic: boolean("is_public").default(true),
  isFeatured: boolean("is_featured").default(false),
  moderationStatus: varchar("moderation_status").default("approved"), // "pending", "approved", "rejected"
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Video Review Likes
export const videoReviewLikes = pgTable("video_review_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  videoReviewId: varchar("video_review_id").notNull().references(() => videoReviews.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Video Review Comments
export const videoReviewComments = pgTable("video_review_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  videoReviewId: varchar("video_review_id").notNull().references(() => videoReviews.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  parentCommentId: varchar("parent_comment_id").references(() => videoReviewComments.id, { onDelete: "cascade" }), // For reply threads
  createdAt: timestamp("created_at").defaultNow(),
});

// Video Review Views (for analytics)
export const videoReviewViews = pgTable("video_review_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }), // Nullable for anonymous views
  videoReviewId: varchar("video_review_id").notNull().references(() => videoReviews.id, { onDelete: "cascade" }),
  ipAddress: varchar("ip_address"), // For anonymous view tracking
  userAgent: text("user_agent"),
  viewDuration: integer("view_duration"), // How long they watched in seconds
  createdAt: timestamp("created_at").defaultNow(),
});

// Video Review Relations
export const videoReviewsRelations = relations(videoReviews, ({ one, many }) => ({
  user: one(users, {
    fields: [videoReviews.userId],
    references: [users.id],
  }),
  businessProfile: one(businessProfiles, {
    fields: [videoReviews.businessProfileId],
    references: [businessProfiles.id],
  }),
  likes: many(videoReviewLikes),
  comments: many(videoReviewComments),
  views: many(videoReviewViews),
}));

export const videoReviewLikesRelations = relations(videoReviewLikes, ({ one }) => ({
  user: one(users, {
    fields: [videoReviewLikes.userId],
    references: [users.id],
  }),
  videoReview: one(videoReviews, {
    fields: [videoReviewLikes.videoReviewId],
    references: [videoReviews.id],
  }),
}));

export const videoReviewCommentsRelations = relations(videoReviewComments, ({ one, many }) => ({
  user: one(users, {
    fields: [videoReviewComments.userId],
    references: [users.id],
  }),
  videoReview: one(videoReviews, {
    fields: [videoReviewComments.videoReviewId],
    references: [videoReviews.id],
  }),
  parentComment: one(videoReviewComments, {
    fields: [videoReviewComments.parentCommentId],
    references: [videoReviewComments.id],
    relationName: "parent",
  }),
  replies: many(videoReviewComments, { relationName: "parent" }),
}));

export const videoReviewViewsRelations = relations(videoReviewViews, ({ one }) => ({
  user: one(users, {
    fields: [videoReviewViews.userId],
    references: [users.id],
  }),
  videoReview: one(videoReviews, {
    fields: [videoReviewViews.videoReviewId],
    references: [videoReviews.id],
  }),
}));

// Video Review Types
export type VideoReview = typeof videoReviews.$inferSelect;
export type InsertVideoReview = typeof videoReviews.$inferInsert;
export const insertVideoReviewSchema = createInsertSchema(videoReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  viewsCount: true,
  likesCount: true,
  commentsCount: true,
  sharesCount: true,
});

export type VideoReviewLike = typeof videoReviewLikes.$inferSelect;
export type VideoReviewComment = typeof videoReviewComments.$inferSelect;
export type VideoReviewView = typeof videoReviewViews.$inferSelect;

// Extended types for API responses
export type VideoReviewWithUser = VideoReview & {
  user: User;
  businessProfile?: BusinessProfile;
  likes: VideoReviewLike[];
  comments: (VideoReviewComment & { user: User })[];
  isLiked?: boolean;
};

// Update users relations to include video reviews
export const usersRelationsUpdated = relations(users, ({ many, one }) => ({
  posts: many(posts),
  stories: many(stories),
  likes: many(likes),
  comments: many(comments),
  following: many(follows, { relationName: "follower" }),
  followers: many(follows, { relationName: "following" }),
  saves: many(saves),
  businessProfile: one(businessProfiles),
  videoReviews: many(videoReviews),
  videoReviewLikes: many(videoReviewLikes),
  videoReviewComments: many(videoReviewComments),
}));

// Update business profiles relations to include video reviews
export const businessProfileRelationsUpdated = relations(businessProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [businessProfiles.userId],
    references: [users.id],
  }),
  posts: many(posts),
  videoReviews: many(videoReviews),
}));
