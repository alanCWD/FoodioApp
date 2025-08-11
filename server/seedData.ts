import { db } from "./db";
import { adminUsers, cityInstagramSettings } from "@shared/schema";
import { eq } from "drizzle-orm";

export async function seedAdminData() {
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

    console.log("Admin data seeded successfully");
  } catch (error) {
    console.error("Error seeding admin data:", error);
  }
}