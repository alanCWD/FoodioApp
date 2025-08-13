import { db } from "./db";
import { adminUsers, cityInstagramSettings, businessProfiles, users, stories, posts } from "@shared/schema";
import { eq } from "drizzle-orm";

export async function seedSampleData() {
  try {
    console.log("Seeding admin data...");

    // Add Victoria, BC as default city
    const existingVictoria = await db
      .select()
      .from(cityInstagramSettings)
      .where(eq(cityInstagramSettings.cityCode, "vic"))
      .limit(1);

    if (existingVictoria.length === 0) {
      await db.insert(cityInstagramSettings).values({
        cityName: "Victoria, BC",
        cityCode: "vic",
        latitude: "48.4284",
        longitude: "-123.3656",
        radiusKm: "50",
        instagramAccount: "@foodio.victoria",
        isActive: true,
      });
      console.log("Added Victoria, BC to city settings");
    }

    // Add yourself as admin (replace with actual user ID)
    const adminUserId = "46036792"; // Your user ID from the logs
    const existingAdmin = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.userId, adminUserId))
      .limit(1);

    if (existingAdmin.length === 0) {
      await db.insert(adminUsers).values({
        userId: adminUserId,
        role: "super_admin",
        cityAccess: ["vic"], // Victoria access
      });
      console.log("Added admin user");
    }

    // Add sample business profiles if none exist
    const existingProfiles = await db.select().from(businessProfiles).limit(1);
    if (existingProfiles.length === 0) {
      // Create sample user for business (if doesn't exist)
      const sampleBusinessUser = await db
        .select()
        .from(users)
        .where(eq(users.id, adminUserId))
        .limit(1);

      if (sampleBusinessUser.length > 0) {
        await db.insert(businessProfiles).values([
          {
            userId: adminUserId,
            businessName: "Fisherman's Wharf Seafood Cafe",
            businessType: "restaurant",
            description: "Fresh local seafood with stunning harbor views. Specializing in Dungeness crab, salmon, and fish & chips made from daily catches.",
            address: "1 Dallas Road, Victoria, BC V8V 1A1",
            phone: "(250) 555-0123",
            website: "https://fishermanswharf.victoria.ca",
            hours: "Mon-Sun: 11am-9pm",
            cuisine: "Seafood",
            priceRange: "moderate",
            latitude: 48.4194,
            longitude: -123.3804,
            isActive: true,
          },
          {
            userId: adminUserId,
            businessName: "Beacon Hill Bistro",
            businessType: "restaurant",
            description: "Farm-to-table dining featuring local ingredients from Vancouver Island farms. Cozy atmosphere perfect for brunch and dinner.",
            address: "1001 Douglas Street, Victoria, BC V8W 2C5",
            phone: "(250) 555-0456",
            website: "https://beaconhillbistro.com",
            hours: "Tue-Sun: 8am-10pm, Closed Mondays",
            cuisine: "Canadian",
            priceRange: "upscale",
            latitude: 48.4222,
            longitude: -123.3657,
            isActive: true,
          },
          {
            userId: adminUserId,
            businessName: "Green Cuisine",
            businessType: "restaurant",
            description: "Victoria's premier plant-based restaurant offering creative vegan dishes, Buddha bowls, and fresh smoothies. Locally sourced organic ingredients.",
            address: "560 Johnson Street, Victoria, BC V8W 3C6",
            phone: "(250) 555-0789",
            website: "https://greencuisine.ca",
            hours: "Mon-Sat: 7am-9pm, Sun: 8am-8pm",
            cuisine: "Vegan",
            priceRange: "moderate",
            latitude: 48.4284,
            longitude: -123.3695,
            isActive: true,
          },
        ]);
        console.log("Added sample business profiles");
      }
    }

    // Add sample stories if none exist
    const existingStories = await db.select().from(stories).limit(1);
    const sampleBusinessUser = await db
      .select()
      .from(users)
      .where(eq(users.id, adminUserId))
      .limit(1);
      
    if (existingStories.length === 0 && sampleBusinessUser.length > 0) {
      // Create sample posts first if none exist
      const existingPosts = await db.select().from(posts).limit(1);
      if (existingPosts.length === 0) {
        await db.insert(posts).values([
          {
            userId: adminUserId,
            imageUrl: "/attached_assets/victoria food scene_1754969211138.jpg",
            caption: "Exploring Victoria's amazing food scene! 🍽️ #VictoriaEats #LocalFood",
            location: "Victoria, BC",
            latitude: "48.4284",
            longitude: "-123.3656",
            hashtags: ["VictoriaEats", "LocalFood", "FoodScene", "YYJ"],
            cuisine: "Mixed",
          },
          {
            userId: adminUserId,
            imageUrl: "/attached_assets/Foodio QR_1754952556280.png", 
            caption: "Love discovering new restaurants with Foodio! Perfect for finding hidden gems in Victoria 🎯",
            location: "Downtown Victoria",
            latitude: "48.4284",
            longitude: "-123.3656",
            hashtags: ["Foodio", "RestaurantDiscovery", "VictoriaBC", "FoodieLife"],
            cuisine: "Mixed",
          }
        ]);
        console.log("Added sample posts");
      }

      // Now add sample stories
      await db.insert(stories).values([
        {
          userId: adminUserId,
          imageUrl: "/attached_assets/victoria food scene_1754969211138.jpg",
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
        },
        {
          userId: adminUserId,
          imageUrl: "/attached_assets/Foodio QR_1754952556280.png",
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
        }
      ]);
      console.log("Added sample stories");
    }

    console.log("Admin data seeded successfully");
  } catch (error) {
    console.error("Error seeding admin data:", error);
  }
}