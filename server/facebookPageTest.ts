/**
 * Alternative Instagram Access via Facebook Pages
 * Test different approaches to access Instagram data
 */

export async function testFacebookPageAccess() {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN || '';
  const instagramUserId = '17841464501637895';
  
  console.log('=== Facebook Page Instagram Test ===');
  console.log('Token length:', accessToken.length);
  
  const results: any = {
    tests: {},
    instagram_user_id: instagramUserId
  };
  
  // Test 1: Try direct Instagram Business Account access (may work with page token)
  try {
    const instagramResponse = await fetch(
      `https://graph.facebook.com/v18.0/${instagramUserId}?fields=id,username,account_type,media_count,followers_count,follows_count,name,biography&access_token=${accessToken}`
    );
    
    results.tests.direct_instagram = {
      status: instagramResponse.status,
      success: instagramResponse.ok
    };
    
    if (instagramResponse.ok) {
      const data = await instagramResponse.json();
      results.tests.direct_instagram.data = data;
      results.instagram_profile = data;
      console.log('✅ Instagram Direct Access Success:', data.username);
    } else {
      const errorData = await instagramResponse.json();
      results.tests.direct_instagram.error = errorData;
      console.log('❌ Instagram Direct Access Failed:', errorData.error?.message);
    }
  } catch (error) {
    results.tests.direct_instagram = {
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
  
  // Test 2: Try getting user's pages (if token has page permissions)
  try {
    const pagesResponse = await fetch(
      `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`
    );
    
    results.tests.pages_access = {
      status: pagesResponse.status,
      success: pagesResponse.ok
    };
    
    if (pagesResponse.ok) {
      const pagesData = await pagesResponse.json();
      results.tests.pages_access.data = pagesData;
      console.log('✅ Pages Access Success, found', pagesData.data?.length || 0, 'pages');
      
      // Look for Instagram connections in pages
      for (const page of pagesData.data || []) {
        try {
          const pageInstagramResponse = await fetch(
            `https://graph.facebook.com/v18.0/${page.id}?fields=instagram_business_account&access_token=${page.access_token || accessToken}`
          );
          
          if (pageInstagramResponse.ok) {
            const pageInstagramData = await pageInstagramResponse.json();
            if (pageInstagramData.instagram_business_account) {
              results.instagram_connection = {
                page_id: page.id,
                page_name: page.name,
                instagram_account: pageInstagramData.instagram_business_account
              };
              console.log('✅ Found Instagram connection:', page.name, '→', pageInstagramData.instagram_business_account.id);
            }
          }
        } catch (error) {
          console.log('Page Instagram check failed for:', page.name);
        }
      }
    } else {
      const errorData = await pagesResponse.json();
      results.tests.pages_access.error = errorData;
      console.log('❌ Pages Access Failed:', errorData.error?.message);
    }
  } catch (error) {
    results.tests.pages_access = {
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
  
  // Test 3: Try using Facebook App ID as page ID (fallback)
  try {
    const appAsPageResponse = await fetch(
      `https://graph.facebook.com/v18.0/2066005740603183?fields=instagram_business_account&access_token=${accessToken}`
    );
    
    results.tests.app_as_page = {
      status: appAsPageResponse.status,
      success: appAsPageResponse.ok
    };
    
    if (appAsPageResponse.ok) {
      const data = await appAsPageResponse.json();
      results.tests.app_as_page.data = data;
    } else {
      const errorData = await appAsPageResponse.json();
      results.tests.app_as_page.error = errorData;
    }
  } catch (error) {
    results.tests.app_as_page = {
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
  
  return results;
}