# Getting Instagram User Access Token - Step by Step

## The Issue
You're getting an Instagram API error because the Graph API Explorer is trying to use Instagram endpoints instead of Facebook endpoints. Instagram Business API requires Facebook Graph API endpoints with a Facebook User Access Token.

## Correct Steps

### 1. Facebook Graph API Explorer Setup
- Go to: https://developers.facebook.com/tools/explorer/
- **Application**: Select "Foodio" (App ID: 2066005740603183)
- **Access Token Type**: Choose **"User Token"** (NOT "App Token")

### 2. Add Required Permissions
Click "Add a Permission" and add these (in order):
- `pages_show_list` - To see your Facebook pages
- `pages_read_engagement` - To read page engagement data  
- `instagram_basic` - Basic Instagram account access
- `instagram_content_publish` - To publish content (optional)

### 3. Generate User Access Token
- Click "Generate Access Token"
- Facebook will prompt you to log in and authorize permissions
- **Result**: Long token (100+ characters), not the 44-character App token

### 4. Test the Token
In the Graph API Explorer, test these endpoints:
```
GET /me
GET /me/accounts
```

Should return your Facebook user info and connected pages.

### 5. Find Your Instagram Business Account
Once you have pages, look for the page connected to @foodio.victoria:
```
GET /{page-id}?fields=instagram_business_account
```

## What Should Work
With the correct User Access Token, this should work:
```
GET /17841464501637895?fields=username,followers_count,media_count
```

## Current Status
✅ Instagram Business Account ID: `17841464501637895`
❌ Need Facebook User Access Token (not App Token)
❌ Need Facebook page permissions

The platform is ready - just needs the correct token type!