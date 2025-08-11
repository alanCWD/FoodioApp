import { db } from "./db";
import { users, posts, stories, likes, comments, follows } from "@shared/schema";
import { sql } from "drizzle-orm";

// Placeholder food images from unsplash and foodie websites
const foodImages = [
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=400&fit=crop", // Pancakes
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=400&fit=crop", // Pizza
  "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=400&fit=crop", // Burger
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop", // Salad
  "https://images.unsplash.com/photo-1563379091339-03246963d996?w=400&h=400&fit=crop", // Tacos
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop", // Steak
  "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=400&fit=crop", // Sushi
  "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=400&h=400&fit=crop", // Dessert
  "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=400&h=400&fit=crop", // Pasta
  "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400&h=400&fit=crop", // Coffee
  "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400&h=400&fit=crop", // Ramen
  "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400&h=400&fit=crop", // Barbecue
  "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&h=400&fit=crop", // Indian curry
  "https://images.unsplash.com/photo-1565895405229-71886693b2ab?w=400&h=400&fit=crop", // Seafood
  "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400&h=400&fit=crop", // Smoothie bowl
];

const profileImages = [
  "https://images.unsplash.com/photo-1494790108755-2616b612b98c?w=150&h=150&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&h=150&fit=crop&crop=face",
];

// Victoria, BC coordinates: 48.4284° N, 123.3656° W
// Vancouver, BC coordinates: 49.2827° N, 123.1207° W (for comparison)
const sampleUsers = [
  {
    id: "fishermans_wharf_cafe",
    email: "info@fishermanswharf.ca",
    firstName: "Fisherman's Wharf",
    lastName: "Seafood Cafe",
    profileImageUrl: profileImages[0],
    bio: "Fresh seafood daily 🦀 • Float home dining • Victoria's Inner Harbour",
    location: "Victoria, BC",
    latitude: 48.4284,
    longitude: -123.3656,
    userType: "business",
    instagramHandle: "fishermanswharf_vic",
    instagramUrl: "https://instagram.com/fishermanswharf_vic",
    favoriteCuisines: ["Seafood", "Canadian", "Pacific Northwest"],
  },
  {
    id: "beacon_hill_bistro",
    email: "chef@beaconhillbistro.ca",
    firstName: "Beacon Hill",
    lastName: "Bistro",
    profileImageUrl: profileImages[1],
    bio: "Farm-to-table dining near Beacon Hill Park 🌿 • Local ingredients only",
    location: "Victoria, BC",
    latitude: 48.4085,
    longitude: -123.3656,
    userType: "business",
    instagramHandle: "beaconhillbistro",
    instagramUrl: "https://instagram.com/beaconhillbistro",
    favoriteCuisines: ["Canadian", "Farm-to-table", "Modern"],
  },
  {
    id: "chinatown_dim_sum",
    email: "orders@victoriachinatown.ca",
    firstName: "Victoria Chinatown",
    lastName: "Dim Sum House",
    profileImageUrl: profileImages[2],
    bio: "Authentic dim sum in Canada's oldest Chinatown 🥟 • Family recipes since 1982",
    location: "Victoria, BC",
    latitude: 48.4297,
    longitude: -123.3678,
    userType: "business",
    instagramHandle: "vic_chinatown_dimsum",
    instagramUrl: "https://instagram.com/vic_chinatown_dimsum",
    favoriteCuisines: ["Chinese", "Dim Sum", "Asian"],
  },
  {
    id: "james_bay_coffee",
    email: "hello@jamesbaycoffee.ca",
    firstName: "James Bay",
    lastName: "Coffee Roasters",
    profileImageUrl: profileImages[3],
    bio: "Local coffee roastery ☕ • Single origin beans • James Bay neighborhood",
    location: "Victoria, BC",
    latitude: 48.4194,
    longitude: -123.3656,
    userType: "business",
    instagramHandle: "jamesbaycoffee",
    instagramUrl: "https://instagram.com/jamesbaycoffee",
    favoriteCuisines: ["Coffee", "Pastries", "Breakfast"],
  },
  {
    id: "green_cuisine_vic",
    email: "hello@greencuisinevic.ca",
    firstName: "Green Cuisine",
    lastName: "Victoria",
    profileImageUrl: profileImages[4],
    bio: "Plant-based dining 🌱 • Local organic ingredients • Downtown Victoria",
    location: "Victoria, BC",
    latitude: 48.4284,
    longitude: -123.3656,
    userType: "business",
    instagramHandle: "greencuisinevic",
    instagramUrl: "https://instagram.com/greencuisinevic",
    favoriteCuisines: ["Vegan", "Organic", "Health"],
  },
  {
    id: "the_french_laundry",
    email: "info@frenchlaundrybc.ca",
    firstName: "The French",
    lastName: "Laundry Bistro",
    profileImageUrl: profileImages[5],
    bio: "French bistro in historic Bastion Square 🥐 • Wine bar • Classic French cuisine",
    location: "Victoria, BC",
    latitude: 48.4284,
    longitude: -123.3656,
    userType: "business",
    instagramHandle: "frenchlaundrybc",
    instagramUrl: "https://instagram.com/frenchlaundrybc",
    favoriteCuisines: ["French", "European", "Wine"],
  },
  {
    id: "red_fish_blue_fish",
    email: "orders@redfishbluefish.com",
    firstName: "Red Fish",
    lastName: "Blue Fish",
    profileImageUrl: profileImages[6],
    bio: "Waterfront fish & chips 🐟 • Sustainable seafood • Inner Harbour container restaurant",
    location: "Victoria, BC",
    latitude: 48.4195,
    longitude: -123.3671,
    userType: "business",
    instagramHandle: "redfishbluefishvic",
    instagramUrl: "https://instagram.com/redfishbluefishvic",
    favoriteCuisines: ["Seafood", "Fish & Chips", "Casual"],
  },
  {
    id: "jam_cafe_vic",
    email: "hello@jamcafe.com",
    firstName: "Jam Café",
    lastName: "Victoria",
    profileImageUrl: profileImages[7],
    bio: "Brunch specialists 🥞 • Famous sticky toffee French toast • Johnson Street",
    location: "Victoria, BC",
    latitude: 48.4284,
    longitude: -123.3656,
    userType: "business",
    instagramHandle: "jamcafevictoria",
    instagramUrl: "https://instagram.com/jamcafevictoria",
    favoriteCuisines: ["Brunch", "Breakfast", "Canadian"],
  },
];

const samplePosts = [
  {
    userId: "fishermans_wharf_cafe",
    imageUrl: foodImages[13], // Seafood
    caption: "Fresh Dungeness crab caught this morning! 🦀 Served with garlic butter and local herbs. The float homes make the perfect dining backdrop! #VictoriaSeafood #FreshCatch",
    location: "Fisherman's Wharf, Victoria BC",
    latitude: 48.4195,
    longitude: -123.3671,
    cuisine: "Seafood",
    hashtags: ["#victoriaSeafood", "#dungeness", "#crab", "#freshcatch", "#fishermanswharf", "#localcatch"],
  },
  {
    userId: "beacon_hill_bistro",
    imageUrl: foodImages[0], // Pancakes
    caption: "Farm-to-table weekend brunch 🥞 Local eggs from Saanich farms, organic maple syrup, and seasonal berries. Taste the difference local makes! #SupportLocal #VictoriaBrunch",
    location: "Beacon Hill Bistro, Victoria BC",
    latitude: 48.4085,
    longitude: -123.3656,
    cuisine: "Farm-to-table",
    hashtags: ["#farmtotable", "#localingredients", "#saanichfarms", "#victoriabunch", "#organic"],
  },
  {
    userId: "chinatown_dim_sum",
    imageUrl: foodImages[12], // Asian
    caption: "Traditional har gow (shrimp dumplings) made fresh daily 🥟 Our family recipe from Hong Kong, served in Canada's oldest Chinatown! #VictoriaChinatown #AuthenticDimSum",
    location: "Victoria Chinatown, Victoria BC",
    latitude: 48.4297,
    longitude: -123.3678,
    cuisine: "Chinese",
    hashtags: ["#dimsum", "#hargow", "#victoriaChinatown", "#authentic", "#familyrecipe"],
  },
  {
    userId: "james_bay_coffee",
    imageUrl: foodImages[9], // Coffee
    caption: "Single origin from Guatemala roasted this morning ☕ Notes of chocolate and orange. Perfect with a view of the Inner Harbour! #FreshRoasted #SingleOrigin",
    location: "James Bay Coffee, Victoria BC",
    latitude: 48.4194,
    longitude: -123.3656,
    cuisine: "Coffee",
    hashtags: ["#freshroasted", "#singleorigin", "#guatemala", "#jamesbay", "#victoriacoffee"],
  },
  {
    userId: "red_fish_blue_fish",
    imageUrl: foodImages[6], // Fish
    caption: "Halibut fish & chips with hand-cut fries 🐟 Sustainably caught BC halibut, beer battered to perfection. Container dining at its finest! #SustainableSeafood #BCFish",
    location: "Inner Harbour, Victoria BC",
    latitude: 48.4195,
    longitude: -123.3671,
    cuisine: "Fish & Chips",
    hashtags: ["#fishandchips", "#sustainableseafood", "#bchalibut", "#innerHarbour", "#containerRestaurant"],
  },
  {
    userId: "jam_cafe_vic",
    imageUrl: foodImages[7], // Dessert/Sweet
    caption: "Our famous sticky toffee French toast 🍞 Brioche soaked in vanilla custard, topped with sticky toffee sauce and fresh berries. Weekend lineup worth it! #FamousBreakfast #StickyToffee",
    location: "Jam Café Victoria, Victoria BC",  
    latitude: 48.4284,
    longitude: -123.3656,
    cuisine: "Brunch",
    hashtags: ["#stickyToffee", "#frenchToast", "#jamCafe", "#victoriaBreakfast", "#weekendBrunch"],
  },
  {
    userId: "the_french_laundry",
    imageUrl: foodImages[5], // Steak/Fine dining
    caption: "Pan-seared duck breast with wild mushroom risotto 🦆 Locally foraged chanterelles and pinot noir reduction. Classic French technique meets BC ingredients! #FrenchCuisine #LocalIngredients",
    location: "Bastion Square, Victoria BC",
    latitude: 48.4284,
    longitude: -123.3656,
    cuisine: "French",
    hashtags: ["#frenchCuisine", "#duck", "#chanterelles", "#bastionSquare", "#fineDining"],
  },
  {
    userId: "green_cuisine_vic",
    imageUrl: foodImages[3], // Salad/Healthy
    caption: "West Coast Buddha bowl 🌱 Quinoa, roasted vegetables, tahini dressing, and locally sprouted seeds. Plant-powered and delicious! #PlantBased #WestCoast",
    location: "Green Cuisine Victoria, Victoria BC",
    latitude: 48.4284,
    longitude: -123.3656,
    cuisine: "Vegan",
    hashtags: ["#plantBased", "#buddhabowl", "#westCoast", "#organic", "#healthy"],
  },
  {
    userId: "chef_maria",
    imageUrl: foodImages[1],
    caption: "Wood-fired Neapolitan pizza with san marzano tomatoes and fresh mozzarella di bufala 🍕",
    location: "Maria's Pizzeria, NYC",
    cuisine: "Italian",
    hashtags: ["#pizza", "#neapolitan", "#woodfired", "#sanmarzano", "#mozzarella", "#authentic", "#italian"],
  },
  {
    userId: "foodie_james",
    imageUrl: foodImages[8],
    caption: "Handmade pappardelle with wild boar ragu. 3 hours of slow cooking creates magic ✨",
    location: "Osteria del Borgo, Florence",
    cuisine: "Italian",
    hashtags: ["#pappardelle", "#wildboar", "#ragu", "#handmade", "#slowcook", "#florence", "#pasta"],
  },
  {
    userId: "baker_sophie",
    imageUrl: foodImages[9],
    caption: "Single origin Ethiopian pour-over with notes of blueberry and chocolate 🫐☕",
    location: "Stumptown Coffee, Portland",
    cuisine: "Coffee",
    hashtags: ["#coffee", "#pourover", "#ethiopian", "#singleorigin", "#blueberry", "#chocolate", "#portland"],
  },
  {
    userId: "grill_master",
    imageUrl: foodImages[13],
    caption: "Gulf shrimp boil with andouille sausage, corn, and potatoes. Cajun spices on point! 🦐",
    location: "Backyard Boil, Austin",
    cuisine: "Cajun",
    hashtags: ["#shrimpboil", "#gulf", "#andouille", "#cajun", "#spices", "#corn", "#austin"],
  },
  {
    userId: "vegan_life",
    imageUrl: foodImages[14],
    caption: "Acai bowl topped with fresh berries, granola, and coconut flakes. Fuel for the soul! 💜",
    location: "Juice Bar LA",
    cuisine: "Healthy",
    hashtags: ["#acaibowl", "#berries", "#granola", "#coconut", "#healthy", "#fuel", "#breakfast"],
  },
  {
    userId: "street_eats",
    imageUrl: foodImages[12],
    caption: "Butter chicken from the best hole-in-the-wall in Delhi. The sauce is liquid gold! 🍛",
    location: "Karim's, Old Delhi",
    cuisine: "Indian",
    hashtags: ["#butterchicken", "#delhi", "#karims", "#liquidgold", "#indian", "#authentic", "#spicy"],
  },
];

const sampleComments = [
  { userId: "foodie_james", content: "This looks absolutely incredible! 🤤", postIndex: 0 },
  { userId: "baker_sophie", content: "Perfect technique on those tacos!", postIndex: 0 },
  { userId: "chef_maria", content: "Jiro-san is a legend! So jealous 😍", postIndex: 1 },
  { userId: "grill_master", content: "That otoro looks pristine", postIndex: 1 },
  { userId: "vegan_life", content: "Sourdough pancakes are the best kind!", postIndex: 2 },
  { userId: "wine_sarah", content: "Oregon blueberries hit different 💙", postIndex: 2 },
  { userId: "street_eats", content: "16 hours?! That dedication though 🔥", postIndex: 3 },
  { userId: "dessert_queen", content: "The smoke ring is perfection!", postIndex: 3 },
  { userId: "chef_maria", content: "Colors so vibrant! Plant power 🌱", postIndex: 4 },
  { userId: "foodie_james", content: "This Buddha bowl is art", postIndex: 4 },
];

export async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");

    // Clear existing data
    await db.delete(comments);
    await db.delete(likes);
    await db.delete(follows);
    await db.delete(stories);
    await db.delete(posts);
    await db.delete(users).where(sql`id != '46036792'`); // Keep current user

    console.log("🧹 Cleared existing data");

    // Insert users
    await db.insert(users).values(sampleUsers);
    console.log("👥 Inserted sample users");

    // Insert posts
    const insertedPosts = await db.insert(posts).values(samplePosts).returning();
    console.log("📸 Inserted sample posts");

    // Insert stories (recent posts as stories)
    const storyData = sampleUsers.slice(0, 6).map((user, index) => ({
      userId: user.id,
      imageUrl: foodImages[index],
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    }));
    
    await db.insert(stories).values(storyData);
    console.log("📱 Inserted sample stories");

    // Add some likes
    const likesData: { userId: string; postId: string }[] = [];
    insertedPosts.forEach((post, postIndex) => {
      // Random likes from different users
      const likers = sampleUsers.slice(0, Math.floor(Math.random() * 4) + 2);
      likers.forEach(user => {
        if (user.id !== post.userId) { // Don't like your own post
          likesData.push({
            userId: user.id,
            postId: post.id,
          });
        }
      });
    });

    await db.insert(likes).values(likesData);
    console.log("❤️ Added sample likes");

    // Add comments
    const commentsData = sampleComments.map(comment => ({
      userId: comment.userId,
      postId: insertedPosts[comment.postIndex].id,
      content: comment.content,
    }));

    await db.insert(comments).values(commentsData);
    console.log("💬 Added sample comments");

    // Add some follows
    const followsData: { followerId: string; followingId: string }[] = [];
    sampleUsers.forEach(user => {
      // Each user follows 2-4 random other users
      const toFollow = sampleUsers
        .filter(u => u.id !== user.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, Math.floor(Math.random() * 3) + 2);
      
      toFollow.forEach(followUser => {
        followsData.push({
          followerId: user.id,
          followingId: followUser.id,
        });
      });
    });

    await db.insert(follows).values(followsData);
    console.log("👥 Added sample follows");

    console.log("✅ Database seeding completed successfully!");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}