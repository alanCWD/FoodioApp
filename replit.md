# Foodio - Social Food Discovery Platform

## Overview

Foodio is a location-based food discovery platform that connects local F&B businesses with the foodie community. Unlike Instagram, Foodio's feed and user database are location-dependent, promoting restaurants, dishes, and special foodie events. The platform enables content curation by both the foodie community and local businesses, with seamless Instagram integration - business posts automatically sync to their connected Instagram accounts. 

**Test Market**: Victoria, BC (48.4284° N, 123.3656° W) - Users in Victoria see different content than Vancouver users (49.2827° N, 123.1207° W) based on 50km radius location filtering.

Features include location-based discovery, curated stories from recent posts, Instagram-style interface, and direct links to business Instagram pages.

## User Preferences

Preferred communication style: Simple, everyday language.

## Platform Roadmap

Key improvement areas identified for continued development:

### **High Priority**
- Multi-city expansion (Vancouver, Toronto, Calgary)
- Real data integration (Instagram API restoration, Vendasta partnership)  
- Enhanced discovery (advanced search, map integration, personalized recommendations)
- Social features (user profiles, following system, collections)
- Business partnership program (restaurant dashboards, analytics, promotional tools)

### **Medium Priority**  
- Content creation tools (built-in camera, story templates, hashtag generator)
- Events and community features (food events calendar, challenges, local news)
- Mobile experience enhancements (PWA, push notifications, voice search)
- Analytics and insights (engagement tracking, business intelligence)

### **Technical Improvements**
- Performance optimization (image optimization, caching, CDN)
- Security and privacy (data encryption, privacy controls, content moderation)
- API development (public API, webhooks, POS integration)

### **Long-term Vision**
- AI and machine learning (personalized algorithms, food recognition, sentiment analysis)
- International expansion beyond Canada
- Monetization features (premium subscriptions, sponsored content)

## Recent Changes

### January 13, 2025
- ✓ **Simplified Video Review Form**: Created streamlined interface removing unnecessary barriers
- ✓ **Real VocalVideo Integration**: Connected to actual VocalVideo campaign page (https://vocalvideo.com/c/foodio)
- ✓ **Form Validation**: Reduced to essential fields only - restaurant, title, rating, hashtags
- ✓ **Manual Completion Workflow**: Users record on VocalVideo and return to submit review
- ✓ **API Error Resolution**: Fixed fetch parameter ordering and JSON response parsing issues
- ✓ **Create Post Page Conversion**: Converted from modal to dedicated page with mobile-first design
- ✓ **Streamlined Post Creation**: Removed location field (restaurant provides this) and cuisine type (available in Google Business Profile data)
- ✓ **Enhanced Hashtag System**: Added popular hashtag suggestions with tap-to-add functionality for better content discovery
- ✓ **Instagram-Style Repost Feature**: Complete inline repost functionality with bubble editing, emoji picker, and accurate count tracking
- ✓ **Foodies Tab Structure**: Organized Foodies page into Feed, Reels, and Reposts tabs for better content discovery

### January 11, 2025
- ✓ Renamed "Instagram Clone" to "Foodio" in admin panel navigation
- ✓ Replaced emoji gear icon with professional SVG gear icon matching other header icons
- ✓ Updated restaurant images using provided Foodio QR branding:
  - Fisherman's Wharf Seafood Cafe: Dungeness crab image
  - Beacon Hill Bistro: Farm-to-table brunch image
  - Green Cuisine: Buddha bowl/plant-based image
- ✓ Fixed Foodio Victoria story carousel to display QR branding image
- ✓ Added static file serving for attached assets
- ✓ Removed non-hyperlinked hashtags from post captions (hashtags now only in dedicated section)
- ✓ Implemented Instagram-style text truncation with "more"/"less" toggle for long captions
- ✓ Enhanced admin interface with proper navigation and authentication
- ✓ **Completed Business Profiles System**: Full CRUD operations, directory page, search functionality
- ✓ **Navigation Integration**: Added businesses tab in bottom navigation for easy access
- ✓ **Sample Business Data**: Created Victoria, BC restaurant profiles for testing
- ✓ **Video Review System**: Complete implementation with VocalVideo integration for mobile recording
- ✓ **VocalVideo Integration**: Direct integration with VocalVideo campaign page (https://vocalvideo.com/c/foodio)
- ✓ **Video Navigation**: Added video reviews tab in bottom navigation
- ✓ **YouTube Integration**: Automatic video upload to YouTube with restaurant-specific channels
- ✓ **Restaurant Website Embedding**: Generated embed codes for restaurant websites
- ✓ **Foodies Collaborator Page**: Instagram-style feed featuring team members and content creators
- ✓ **Custom Navigation Icons**: Replaced business and profile icons with simplified Foodies icon (circle with utensils)
- ✓ **Simplified Video Review Form**: Streamlined interface with minimal barriers - restaurant dropdown, title, rating, hashtags only
- ✓ **Real VocalVideo Integration**: Uses actual VocalVideo campaign page for authentic video testimonials
- ✓ **Manual Video Completion**: Users record on VocalVideo platform and return to complete review submission
- ✓ **Instagram-Style Repost System**: Inline bubble editing with comment support, emoji picker, and accurate repost count synchronization
- ✅ **Vendasta Platform API Integration**: JWT-bearer OAuth2 flow correctly implemented for server-to-server authentication, ready for service account credentials
- ⚠️ Instagram API integration requires credentials setup for actual forwarding
- ⚠️ Vendasta API requires partner credentials for accessing real business database

## Multi-City Expansion Architecture

The platform now supports multiple cities with individual Instagram accounts:

- **City Management**: Each city has its own Instagram account, location radius, and API credentials
- **Admin Interface**: Secure admin panel for managing city settings and Instagram integrations
- **Location-Based Content**: Users see content filtered by their city's geographic boundaries
- **Scalable Instagram Integration**: Each city forwards content to its dedicated Instagram account

Current Cities:
- Victoria, BC (@foodio.victoria) - Active test market

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern component development
- **Routing**: Wouter for lightweight client-side routing with clean URL structures
- **State Management**: TanStack Query for server state management, caching, and synchronization
- **UI Framework**: Radix UI primitives with shadcn/ui components for accessible, customizable interface elements
- **Styling**: Tailwind CSS with custom design tokens and responsive design patterns
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript for consistent type safety across the full stack
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **Authentication**: Replit Auth integration with session-based authentication using OpenID Connect
- **File Handling**: Uppy for client-side file uploads with Google Cloud Storage integration

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless hosting for scalability
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Core Entities**: 
  - Users with profile customization (bio, location, favorite cuisines)
  - Posts with image content, captions, location tags, and cuisine categories
  - Stories with time-based expiration for ephemeral content
  - Social interactions (likes, comments, follows, saves)
  - Session management for authentication state

### Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect for secure, managed authentication
- **Session Management**: PostgreSQL-backed sessions with configurable TTL
- **Access Control**: Role-based permissions with middleware protection for authenticated routes
- **Security**: HTTP-only cookies, CSRF protection, and secure session handling

### File Storage & Media Management
- **Storage Provider**: Google Cloud Storage for scalable object storage
- **Upload Strategy**: Direct-to-cloud uploads with presigned URLs for performance
- **Access Control**: Custom ACL system with granular permissions (read/write) based on user groups
- **File Processing**: Uppy dashboard for drag-drop uploads, progress tracking, and error handling

### API Design
- **Architecture**: RESTful API with consistent response patterns and error handling
- **Endpoints**: Organized by resource type (users, posts, stories, auth, object storage)
- **Data Validation**: Zod schemas for request/response validation and type generation
- **Error Handling**: Centralized error middleware with standardized error responses

## External Dependencies

### Cloud Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling and automatic scaling
- **Google Cloud Storage**: Object storage for user-uploaded images and media files
- **Replit Infrastructure**: Development environment, deployment platform, and authentication services

### Key Libraries
- **Database & ORM**: Drizzle ORM with Neon serverless adapter for PostgreSQL operations
- **Authentication**: Replit Auth SDK with passport integration for session management
- **File Uploads**: Uppy ecosystem (core, dashboard, AWS S3 adapter) for comprehensive file handling
- **UI Components**: Radix UI primitives providing accessible, unstyled components
- **State Management**: TanStack Query for server state, caching, and background synchronization
- **Validation**: Zod for runtime type checking and schema validation
- **Styling**: Tailwind CSS with PostCSS for utility-first styling approach

### Development Tools
- **Build System**: Vite with React plugin for fast development and optimized builds
- **Type Checking**: TypeScript with strict configuration for compile-time safety
- **Code Quality**: ESLint and Prettier for consistent code formatting and standards
- **Development Server**: Express with Vite middleware for seamless full-stack development