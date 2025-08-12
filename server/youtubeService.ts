import { google } from 'googleapis';

interface YouTubeChannel {
  id: string;
  name: string;
  credentials: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
  };
}

interface VideoUploadOptions {
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl?: string;
  tags?: string[];
  restaurantName?: string;
  channelId?: string;
}

interface YouTubeUploadResult {
  success: boolean;
  videoId?: string;
  embedCode?: string;
  error?: string;
}

export class YouTubeService {
  private youtube: any;
  private channels: YouTubeChannel[] = [];

  constructor() {
    // Initialize with channels for different restaurants or regions
    this.initializeChannels();
  }

  private initializeChannels() {
    // Restaurant-specific YouTube channels
    this.channels = [
      {
        id: 'foodio-victoria',
        name: 'Foodio Victoria',
        credentials: {
          clientId: process.env.YOUTUBE_CLIENT_ID || '',
          clientSecret: process.env.YOUTUBE_CLIENT_SECRET || '',
          refreshToken: process.env.YOUTUBE_REFRESH_TOKEN_VICTORIA || '',
        }
      },
      {
        id: 'restaurant-specific',
        name: 'Restaurant Channel',
        credentials: {
          clientId: process.env.YOUTUBE_CLIENT_ID || '',
          clientSecret: process.env.YOUTUBE_CLIENT_SECRET || '',
          refreshToken: process.env.YOUTUBE_REFRESH_TOKEN_RESTAURANT || '',
        }
      }
    ];
  }

  private getChannelCredentials(channelId?: string): YouTubeChannel | null {
    if (!channelId) {
      return this.channels[0]; // Default to first channel
    }
    return this.channels.find(channel => channel.id === channelId) || null;
  }

  private async initializeYouTubeClient(credentials: YouTubeChannel['credentials']) {
    const oauth2Client = new google.auth.OAuth2(
      credentials.clientId,
      credentials.clientSecret,
      'http://localhost' // Redirect URI (not used for server-to-server)
    );

    oauth2Client.setCredentials({
      refresh_token: credentials.refreshToken,
    });

    return google.youtube({
      version: 'v3',
      auth: oauth2Client,
    });
  }

  async uploadVideoToYouTube(options: VideoUploadOptions): Promise<YouTubeUploadResult> {
    try {
      const channel = this.getChannelCredentials(options.channelId);
      if (!channel) {
        return {
          success: false,
          error: 'Invalid YouTube channel configuration'
        };
      }

      const youtube = await this.initializeYouTubeClient(channel.credentials);

      // Download video from VocalVideo URL (or object storage)
      const videoResponse = await fetch(options.videoUrl);
      if (!videoResponse.ok) {
        return {
          success: false,
          error: 'Failed to download video'
        };
      }

      const videoBuffer = await videoResponse.arrayBuffer();

      // Prepare video metadata
      const videoTitle = `${options.title} - ${options.restaurantName || 'Foodio Review'}`;
      const videoDescription = this.generateVideoDescription(options);
      const videoTags = [
        'foodio',
        'restaurant review',
        'food review',
        'victoria bc',
        ...(options.tags || [])
      ];

      // Upload video to YouTube
      const uploadResponse = await youtube.videos.insert({
        part: ['snippet', 'status'],
        requestBody: {
          snippet: {
            title: videoTitle,
            description: videoDescription,
            tags: videoTags,
            categoryId: '26', // Howto & Style category
            defaultLanguage: 'en',
            defaultAudioLanguage: 'en',
          },
          status: {
            privacyStatus: 'public', // Can be 'private', 'unlisted', or 'public'
            selfDeclaredMadeForKids: false,
          },
        },
        media: {
          body: Buffer.from(videoBuffer),
        },
      });

      const videoId = uploadResponse.data.id;
      if (!videoId) {
        return {
          success: false,
          error: 'YouTube upload failed - no video ID returned'
        };
      }

      // Generate embed code for restaurant websites
      const embedCode = this.generateEmbedCode(videoId);

      // Upload thumbnail if provided
      if (options.thumbnailUrl) {
        await this.uploadThumbnail(youtube, videoId, options.thumbnailUrl);
      }

      return {
        success: true,
        videoId,
        embedCode,
      };

    } catch (error) {
      console.error('YouTube upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown upload error'
      };
    }
  }

  private generateVideoDescription(options: VideoUploadOptions): string {
    return `
🍽️ ${options.title}

${options.description || 'A delicious review from Foodio!'}

${options.restaurantName ? `📍 Restaurant: ${options.restaurantName}` : ''}

---
📱 Download Foodio to discover amazing local restaurants and share your own reviews!
🌐 Visit us at: https://foodio.app
📍 Victoria, BC - Supporting Local Food Scene

#Foodio #RestaurantReview #VictoriaBC #LocalFood #FoodReview
    `.trim();
  }

  private generateEmbedCode(videoId: string): string {
    return `<iframe width="560" height="315" src="https://www.youtube.com/embed/${videoId}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
  }

  private async uploadThumbnail(youtube: any, videoId: string, thumbnailUrl: string): Promise<void> {
    try {
      const thumbnailResponse = await fetch(thumbnailUrl);
      if (!thumbnailResponse.ok) return;

      const thumbnailBuffer = await thumbnailResponse.arrayBuffer();

      await youtube.thumbnails.set({
        videoId,
        media: {
          body: Buffer.from(thumbnailBuffer),
        },
      });
    } catch (error) {
      console.error('Thumbnail upload error:', error);
      // Don't fail the entire upload for thumbnail issues
    }
  }

  // Get available YouTube channels for restaurant selection
  getAvailableChannels(): { id: string; name: string }[] {
    return this.channels.map(channel => ({
      id: channel.id,
      name: channel.name
    }));
  }

  // Check if YouTube integration is properly configured
  isConfigured(): boolean {
    return this.channels.some(channel => 
      channel.credentials.clientId && 
      channel.credentials.clientSecret && 
      channel.credentials.refreshToken
    );
  }
}

export const youtubeService = new YouTubeService();