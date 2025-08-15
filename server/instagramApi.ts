/**
 * Instagram Business API Integration
 * Fetches real-time data from @foodio.victoria Instagram account
 */

interface InstagramMediaItem {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url: string;
  permalink: string;
  caption?: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
  thumbnail_url?: string;
}

interface InstagramUserProfile {
  id: string;
  username: string;
  account_type: string;
  media_count: number;
  followers_count: number;
  follows_count: number;
  name?: string;
  biography?: string;
  website?: string;
  profile_picture_url?: string;
}

interface InstagramInsight {
  name: string;
  period: string;
  values: Array<{
    value: number;
    end_time: string;
  }>;
  title: string;
  description: string;
}

export class InstagramBusinessAPI {
  private accessToken: string;
  private baseUrl = 'https://graph.facebook.com/v18.0';
  private accountId: string | null = null;

  constructor() {
    this.accessToken = process.env.INSTAGRAM_BUSINESS_ACCESS_TOKEN || '';
    if (!this.accessToken) {
      throw new Error('Instagram Business Access Token not configured');
    }
  }

  /**
   * Get Instagram Business Account ID
   * Try different approaches for finding the account
   */
  async getBusinessAccountId(): Promise<string> {
    if (this.accountId) {
      return this.accountId;
    }

    try {
      // Try direct approach first - if token is for Instagram Business Account
      try {
        const directResponse = await fetch(
          `${this.baseUrl}/me?fields=id,username,account_type&access_token=${this.accessToken}`
        );
        
        if (directResponse.ok) {
          const data = await directResponse.json();
          if (data.id && data.account_type) {
            this.accountId = data.id;
            console.log(`Found Instagram Business Account (direct): ${this.accountId}`);
            return this.accountId;
          }
        }
      } catch (error) {
        console.log('Direct approach failed, trying pages approach...');
      }

      // Fallback: Get user's pages (Facebook pages connected to Instagram)
      const pagesResponse = await fetch(
        `${this.baseUrl}/me/accounts?fields=id,name,access_token,instagram_business_account&access_token=${this.accessToken}`
      );

      if (!pagesResponse.ok) {
        const errorText = await pagesResponse.text();
        console.error('Pages API response:', errorText);
        
        // If we can't access pages, the token might be directly for Instagram
        // Try using the token as-is with a hardcoded account ID approach
        throw new Error(`Pages API error: ${pagesResponse.status} ${pagesResponse.statusText} - ${errorText}`);
      }

      const pagesData = await pagesResponse.json();
      console.log('Pages data:', JSON.stringify(pagesData, null, 2));

      // Find the page with Instagram business account
      for (const page of pagesData.data || []) {
        if (page.instagram_business_account?.id) {
          this.accountId = page.instagram_business_account.id;
          console.log(`Found Instagram Business Account via page: ${this.accountId}`);
          return this.accountId;
        }
      }

      throw new Error('No Instagram Business Account found in pages');
    } catch (error) {
      console.error('Error getting Instagram Business Account ID:', error);
      throw error;
    }
  }

  /**
   * Get user profile information
   */
  async getUserProfile(): Promise<InstagramUserProfile> {
    try {
      const accountId = await this.getBusinessAccountId();
      
      const response = await fetch(
        `${this.baseUrl}/${accountId}?fields=id,username,account_type,media_count,followers_count,follows_count,name,biography,website,profile_picture_url&access_token=${this.accessToken}`
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Profile API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const profileData = await response.json();
      return profileData;
    } catch (error) {
      console.error('Error fetching Instagram profile:', error);
      throw error;
    }
  }

  /**
   * Get recent media posts
   */
  async getRecentMedia(limit: number = 25): Promise<InstagramMediaItem[]> {
    try {
      const accountId = await this.getBusinessAccountId();
      
      const response = await fetch(
        `${this.baseUrl}/${accountId}/media?fields=id,media_type,media_url,permalink,caption,timestamp,like_count,comments_count,thumbnail_url&limit=${limit}&access_token=${this.accessToken}`
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Media API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const mediaData = await response.json();
      return mediaData.data || [];
    } catch (error) {
      console.error('Error fetching Instagram media:', error);
      throw error;
    }
  }

  /**
   * Get account insights (analytics)
   */
  async getAccountInsights(): Promise<InstagramInsight[]> {
    try {
      const accountId = await this.getBusinessAccountId();
      
      const metrics = [
        'impressions',
        'reach',
        'profile_views',
        'website_clicks',
        'follower_count'
      ];

      const response = await fetch(
        `${this.baseUrl}/${accountId}/insights?metric=${metrics.join(',')}&period=day&access_token=${this.accessToken}`
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Insights API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const insightsData = await response.json();
      return insightsData.data || [];
    } catch (error) {
      console.error('Error fetching Instagram insights:', error);
      // Return empty array instead of throwing to allow app to continue
      return [];
    }
  }

  /**
   * Convert Instagram media to internal post format
   */
  convertToInternalPost(media: InstagramMediaItem, userId: string): any {
    return {
      id: `instagram-${media.id}`,
      userId: userId,
      username: 'foodio.victoria',
      userAvatarUrl: 'https://images.unsplash.com/photo-1559628233-ede1e4971c4d?w=100&h=100&fit=crop&crop=face',
      imageUrl: media.media_url,
      caption: media.caption || '',
      location: 'Victoria, BC',
      timestamp: media.timestamp,
      likes: media.like_count || 0,
      comments: media.comments_count || 0,
      isLiked: false,
      isSaved: false,
      tags: this.extractHashtags(media.caption || ''),
      instagramPermalink: media.permalink,
      source: 'instagram'
    };
  }

  /**
   * Extract hashtags from caption
   */
  private extractHashtags(caption: string): string[] {
    const hashtags = caption.match(/#\w+/g);
    return hashtags ? hashtags.map(tag => tag.substring(1)) : [];
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getUserProfile();
      console.log('Instagram Business API connection successful');
      return true;
    } catch (error) {
      console.error('Instagram Business API connection failed:', error);
      return false;
    }
  }
}

export const instagramApi = new InstagramBusinessAPI();