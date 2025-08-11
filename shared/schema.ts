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

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  posts: many(posts),
  stories: many(stories),
  likes: many(likes),
  comments: many(comments),
  following: many(follows, { relationName: "follower" }),
  followers: many(follows, { relationName: "following" }),
  saves: many(saves),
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
  likes: many(likes),
  comments: many(comments),
  saves: many(saves),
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
  isLiked?: boolean;
  isSaved?: boolean;
};

export type StoryWithUser = Story & {
  user: User;
};

export type BusinessProfileWithUser = BusinessProfile & {
  user: User;
};
