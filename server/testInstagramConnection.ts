/**
 * Simple Instagram API Connection Test
 * Direct test of Instagram credentials
 */

export async function testInstagramConnection() {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN || '';
  const userId = process.env.INSTAGRAM_USER_ID || '';
  
  console.log('=== Instagram Connection Test ===');
  console.log('Token length:', accessToken.length);
  console.log('User ID:', userId);
  console.log('Facebook App ID:', process.env.FACEBOOK_APP_ID || 'not set');
  
  // Use the correct Instagram User ID
  const correctUserId = '17841464501637895';
  const finalUserId = correctUserId; // Always use the correct ID
  console.log('Using Instagram User ID:', finalUserId);
  
  // Check if we have a User Access Token (longer than 44 chars) vs App Token
  const tokenType = accessToken.length > 50 ? 'User Access Token' : 'App Access Token';
  console.log('Token type detected:', tokenType);
  
  if (!accessToken || !userId) {
    return {
      success: false,
      error: 'Missing Instagram credentials',
      details: { 
        hasToken: !!accessToken, 
        hasUserId: !!userId 
      }
    };
  }

  try {
    // Test Instagram Business API call
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${finalUserId}?fields=id,username,account_type,media_count,followers_count,follows_count,name,biography,website&access_token=${accessToken}`
    );

    console.log('API Response Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      return {
        success: false,
        error: `API Error: ${response.status} ${response.statusText}`,
        details: { responseBody: errorText }
      };
    }

    const data = await response.json();
    console.log('Success! Instagram data:', {
      username: data.username,
      followers: data.followers_count,
      posts: data.media_count
    });

    return {
      success: true,
      data,
      summary: {
        username: data.username,
        followers: data.followers_count,
        following: data.follows_count,
        posts: data.media_count
      }
    };

  } catch (error) {
    console.error('Connection test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}