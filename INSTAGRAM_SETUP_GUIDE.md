# Instagram Business API Setup Guide

## Current Issue

The current Instagram credentials are:
- **INSTAGRAM_ACCESS_TOKEN**: App Access Token (44 characters) - ❌ Incorrect type
- **INSTAGRAM_USER_ID**: `17841464501637895` - ✅ Correct Instagram Business Account ID  
- **FACEBOOK_APP_ID**: `2066005740603183` - ✅ Correct

✅ **Progress**: Correct Instagram User ID identified!

## What We Need

For Instagram Business API to work with @foodio.victoria, we need:

### 1. Instagram User Access Token
- **Current**: App Access Token (can't access user data)
- **Needed**: User Access Token or Page Access Token with Instagram permissions
- **Length**: Usually 100+ characters
- **Scopes**: `instagram_basic`, `pages_read_engagement`, `instagram_content_publish`

### 2. Correct Instagram Business Account ID
- **Current**: `2066005740603183` (Facebook App ID)
- **Needed**: Instagram Business Account ID (usually 17+ digits)
- **Example**: `17841405022304914`

## How to Get Correct Credentials

### Option 1: Facebook Developer Console
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Select your "Foodio" app
3. Go to **Graph API Explorer**
4. Select your Facebook page connected to @foodio.victoria
5. Add permissions: `instagram_basic`, `pages_read_engagement`
6. Generate User Access Token
7. Use this token to find Instagram Business Account ID:
   ```
   GET /me/accounts (find your page)
   GET /{page-id}?fields=instagram_business_account
   ```

### Option 2: Instagram Business Settings
1. Go to @foodio.victoria Instagram account
2. Settings → Business → Business tools
3. Look for "Instagram Business Account ID"
4. Generate API access through Facebook Business

### Option 3: Using Current App
1. In Facebook Developer Console, go to your Foodio app
2. Create a User Access Token (not App Token)
3. Query: `GET /{facebook-page-id}?fields=instagram_business_account`
4. Extract the Instagram Business Account ID

## Quick Test Commands

Once you have the correct credentials:

```bash
# Test User Access Token
curl "https://graph.facebook.com/v18.0/{INSTAGRAM_USER_ID}?fields=username,followers_count&access_token={USER_ACCESS_TOKEN}"

# Should return:
{
  "username": "foodio.victoria",
  "followers_count": 1234,
  "id": "{INSTAGRAM_USER_ID}"
}
```

## Current Platform Status

✅ **Instagram API Integration**: Complete infrastructure ready
✅ **Error Handling**: Robust fallback system implemented  
✅ **UI Components**: Foodies page and setup page ready
❌ **Live Data**: Blocked by incorrect token type and User ID

Once the correct credentials are provided, the platform will automatically connect to @foodio.victoria and display real-time follower counts, posts, and engagement data.