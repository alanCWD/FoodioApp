/**
 * Instagram Basic Display API Integration
 * Alternative approach when Business API is restricted
 */

interface InstagramBasicProfile {
  id: string;
  username: string;
  media_count?: number;
  account_type?: string;
}

interface InstagramBasicMedia {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url: string;
  permalink: string;
  caption?: string;
  timestamp: string;
}

export class InstagramBasicAPI {
  private accessToken: string;
  private userId: string;
  private baseUrl = 'https://graph.instagram.com';

  constructor() {
    this.accessToken = process.env.INSTAGRAM_ACCESS_TOKEN || '';
    this.userId = process.env.INSTAGRAM_USER_ID || '';
  }

  /**
   * Test connection with Basic Display API
   */
  async testBasicConnection(): Promise<any> {
    try {
      // Try Instagram Basic Display API endpoints
      const meResponse = await fetch(
        `${this.baseUrl}/me?fields=id,username&access_token=${this.accessToken}`
      );

      if (meResponse.ok) {
        const data = await meResponse.json();
        return {
          success: true,
          api_type: 'Instagram Basic Display',
          profile: data
        };
      }

      // Fallback: try with user ID directly
      if (this.userId && this.userId !== '2066005740603183') {
        const userResponse = await fetch(
          `${this.baseUrl}/${this.userId}?fields=id,username&access_token=${this.accessToken}`
        );

        if (userResponse.ok) {
          const userData = await userResponse.json();
          return {
            success: true,
            api_type: 'Instagram Basic Display (User ID)',
            profile: userData
          };
        }
      }

      return {
        success: false,
        error: 'Basic Display API connection failed',
        status: meResponse.status
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get user media using Basic Display API
   */
  async getBasicMedia(limit: number = 12): Promise<InstagramBasicMedia[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/me/media?fields=id,media_type,media_url,permalink,caption,timestamp&limit=${limit}&access_token=${this.accessToken}`
      );

      if (!response.ok) {
        throw new Error(`Media API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.data || [];

    } catch (error) {
      console.error('Error fetching basic media:', error);
      return [];
    }
  }

  /**
   * Convert Basic Display data to internal post format
   */
  convertBasicToInternalPost(item: InstagramBasicMedia, userId: string) {
    return {
      id: `instagram-${item.id}`,
      userId: userId,
      imageUrl: item.media_url,
      caption: item.caption || '',
      location: 'Victoria, BC',
      createdAt: new Date(item.timestamp),
      likes: 0, // Basic API doesn't provide likes
      comments: 0, // Basic API doesn't provide comments
      hashtags: this.extractHashtags(item.caption || ''),
      isVerified: true,
      source: 'instagram_basic'
    };
  }

  private extractHashtags(caption: string): string[] {
    const hashtags = caption.match(/#\w+/g) || [];
    return hashtags.map(tag => tag.substring(1));
  }
}

export const instagramBasicApi = new InstagramBasicAPI();