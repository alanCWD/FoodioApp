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

const sampleUsers = [
  {
    id: "chef_maria",
    email: "maria@example.com",
    firstName: "Maria",
    lastName: "Rodriguez",
    profileImageUrl: profileImages[0],
    bio: "Professional chef sharing authentic Mexican flavors 🌮 NYC • Cookbook author",
    location: "New York, NY",
    favoriteCuisines: ["Mexican", "Latin American", "Fusion"],
  },
  {
    id: "foodie_james",
    email: "james@example.com", 
    firstName: "James",
    lastName: "Chen",
    profileImageUrl: profileImages[1],
    bio: "Food blogger | Michelin star hunter 🌟 Currently in Tokyo",
    location: "Tokyo, Japan",
    favoriteCuisines: ["Japanese", "French", "Italian"],
  },
  {
    id: "baker_sophie",
    email: "sophie@example.com",
    firstName: "Sophie",
    lastName: "Williams",
    profileImageUrl: profileImages[2],
    bio: "Pastry chef & bread baker 🥐 Farm-to-table advocate | Portland",
    location: "Portland, OR",
    favoriteCuisines: ["French", "American", "Bakery"],
  },
  {
    id: "grill_master",
    email: "alex@example.com",
    firstName: "Alex",
    lastName: "Johnson",
    profileImageUrl: profileImages[3],
    bio: "BBQ enthusiast 🔥 Weekend warrior chef | Austin TX",
    location: "Austin, TX",
    favoriteCuisines: ["BBQ", "Southern", "American"],
  },
  {
    id: "vegan_life",
    email: "priya@example.com",
    firstName: "Priya",
    lastName: "Patel",
    profileImageUrl: profileImages[4],
    bio: "Plant-based chef 🌱 Sustainable cooking | Recipe developer",
    location: "Los Angeles, CA",
    favoriteCuisines: ["Vegan", "Indian", "Mediterranean"],
  },
  {
    id: "street_eats",
    email: "carlos@example.com",
    firstName: "Carlos",
    lastName: "Mendoza",
    profileImageUrl: profileImages[5],
    bio: "Street food explorer 🚚 Finding hidden gems worldwide",
    location: "Mexico City, Mexico",
    favoriteCuisines: ["Street Food", "Mexican", "Asian"],
  },
  {
    id: "wine_sarah",
    email: "sarah@example.com",
    firstName: "Sarah",
    lastName: "Thompson",
    profileImageUrl: profileImages[6],
    bio: "Sommelier & food pairing expert 🍷 San Francisco fine dining",
    location: "San Francisco, CA",
    favoriteCuisines: ["French", "Italian", "Californian"],
  },
  {
    id: "dessert_queen",
    email: "emma@example.com",
    firstName: "Emma",
    lastName: "Davis",
    profileImageUrl: profileImages[7],
    bio: "Dessert artist 🍰 Creating sweet masterpieces daily",
    location: "Paris, France",
    favoriteCuisines: ["French", "Desserts", "Pastry"],
  },
];

const samplePosts = [
  {
    userId: "chef_maria",
    imageUrl: foodImages[2],
    caption: "Homemade carnitas tacos with fresh guacamole and pico de gallo! Nothing beats authentic Mexican street food 🌮✨",
    location: "Casa Maria, NYC",
    cuisine: "Mexican",
    hashtags: ["#tacos", "#carnitas", "#mexicanfood", "#streetfood", "#authentic", "#homemade", "#nyceats"],
  },
  {
    userId: "foodie_james",
    imageUrl: foodImages[6],
    caption: "Omakase experience at Sukiyabashi Jiro. This otoro melts in your mouth like butter 🍣 Worth every yen!",
    location: "Sukiyabashi Jiro, Tokyo",
    cuisine: "Japanese",
    hashtags: ["#sushi", "#omakase", "#jiro", "#otoro", "#tokyo", "#michelin", "#japanesefood"],
  },
  {
    userId: "baker_sophie",
    imageUrl: foodImages[0],
    caption: "Fluffy sourdough pancakes with Oregon blueberries and maple syrup. Weekend mornings done right! 🥞",
    location: "Sophie's Kitchen, Portland",
    cuisine: "American",
    hashtags: ["#pancakes", "#sourdough", "#breakfast", "#oregonblueberries", "#weekend", "#homemade"],
  },
  {
    userId: "grill_master",
    imageUrl: foodImages[11],
    caption: "16-hour smoked brisket with my secret dry rub. The smoke ring is perfect! 🔥 BBQ season is here",
    location: "Backyard BBQ, Austin",
    cuisine: "BBQ",
    hashtags: ["#brisket", "#bbq", "#smoked", "#austin", "#texasbbq", "#16hours", "#smokering"],
  },
  {
    userId: "vegan_life",
    imageUrl: foodImages[3],
    caption: "Rainbow Buddha bowl with tahini dressing 🌈 Proof that plant-based eating is colorful and delicious!",
    location: "Green Kitchen, LA",
    cuisine: "Vegan",
    hashtags: ["#buddhabowl", "#vegan", "#plantbased", "#rainbow", "#healthy", "#tahini", "#colorful"],
  },
  {
    userId: "street_eats",
    imageUrl: foodImages[10],
    caption: "Best ramen I've had outside of Japan! This tonkotsu broth has been simmering for 24 hours 🍜",
    location: "Ramen Alley, Mexico City",
    cuisine: "Japanese",
    hashtags: ["#ramen", "#tonkotsu", "#24hours", "#mexicocity", "#authentic", "#noodles", "#brothgame"],
  },
  {
    userId: "wine_sarah",
    imageUrl: foodImages[5],
    caption: "Wagyu A5 paired with 2015 Burgundy. The marbling on this steak is absolutely stunning 🥩🍷",
    location: "Le Bernardin, San Francisco",
    cuisine: "French",
    hashtags: ["#wagyu", "#a5", "#burgundy", "#pairing", "#marbling", "#finedining", "#steak"],
  },
  {
    userId: "dessert_queen",
    imageUrl: foodImages[7],
    caption: "Chocolate soufflé with raspberry coulis. The key is perfect timing - it waits for no one! ⏰🍫",
    location: "Pâtisserie Emma, Paris",
    cuisine: "French",
    hashtags: ["#souffle", "#chocolate", "#raspberry", "#timing", "#french", "#pastry", "#dessert"],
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