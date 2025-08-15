/**
 * Instagram API Debug Helper
 * Test different Instagram API approaches to determine token type
 */

export class InstagramDebugger {
  private accessToken: string;
  private baseUrl = 'https://graph.facebook.com/v18.0';

  constructor() {
    this.accessToken = process.env.INSTAGRAM_BUSINESS_ACCESS_TOKEN || '';
  }

  async debugToken(): Promise<any> {
    const results: any = {
      token_length: this.accessToken.length,
      tests: {}
    };

    // Test 1: Token introspection
    try {
      const introspectResponse = await fetch(
        `${this.baseUrl}/debug_token?input_token=${this.accessToken}&access_token=${this.accessToken}`
      );
      results.tests.token_introspection = {
        status: introspectResponse.status,
        data: await introspectResponse.json()
      };
    } catch (error) {
      results.tests.token_introspection = { error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Test 2: Direct /me call 
    try {
      const meResponse = await fetch(
        `${this.baseUrl}/me?access_token=${this.accessToken}`
      );
      results.tests.me_basic = {
        status: meResponse.status,
        data: await meResponse.json()
      };
    } catch (error) {
      results.tests.me_basic = { error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Test 3: /me with fields
    try {
      const meFieldsResponse = await fetch(
        `${this.baseUrl}/me?fields=id,name,username&access_token=${this.accessToken}`
      );
      results.tests.me_fields = {
        status: meFieldsResponse.status,
        data: await meFieldsResponse.json()
      };
    } catch (error) {
      results.tests.me_fields = { error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Test 4: Check if it's a page token by trying pages
    try {
      const pagesResponse = await fetch(
        `${this.baseUrl}/me/accounts?access_token=${this.accessToken}`
      );
      results.tests.pages = {
        status: pagesResponse.status,
        data: await pagesResponse.json()
      };
    } catch (error) {
      results.tests.pages = { error: error instanceof Error ? error.message : 'Unknown error' };
    }

    // Test 5: Try as Instagram Business Account directly
    const accountId = this.accessToken.split('|')[0]; // Extract account ID from token
    try {
      const directInstagramResponse = await fetch(
        `${this.baseUrl}/${accountId}?fields=id,username,followers_count,media_count&access_token=${this.accessToken}`
      );
      results.tests.direct_instagram = {
        status: directInstagramResponse.status,
        data: await directInstagramResponse.json(),
        tried_account_id: accountId
      };
    } catch (error) {
      results.tests.direct_instagram = { error: error instanceof Error ? error.message : 'Unknown error' };
    }

    return results;
  }

  // Simplified approach: try the account ID directly
  async getInstagramDataDirect(): Promise<any> {
    const accountId = this.accessToken.split('|')[0];
    
    try {
      // Get basic account info
      const accountResponse = await fetch(
        `${this.baseUrl}/${accountId}?fields=id,username,account_type,media_count,followers_count,follows_count,name,biography,website&access_token=${this.accessToken}`
      );

      if (!accountResponse.ok) {
        throw new Error(`Account API error: ${accountResponse.status} ${accountResponse.statusText}`);
      }

      const accountData = await accountResponse.json();

      // Get recent media
      const mediaResponse = await fetch(
        `${this.baseUrl}/${accountId}/media?fields=id,media_type,media_url,permalink,caption,timestamp,like_count,comments_count&limit=12&access_token=${this.accessToken}`
      );

      let mediaData = null;
      if (mediaResponse.ok) {
        mediaData = await mediaResponse.json();
      }

      return {
        account: accountData,
        media: mediaData?.data || [],
        success: true
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        account_id_tried: accountId
      };
    }
  }
}

export const instagramDebugger = new InstagramDebugger();