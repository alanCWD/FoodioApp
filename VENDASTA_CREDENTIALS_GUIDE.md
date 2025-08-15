# How to Get Vendasta Service Account JSON Credentials

## Overview
To use the Vendasta Platform APIs with JWT-bearer authentication, you need service account credentials from Vendasta. These credentials allow your backend server to authenticate directly with Vendasta's APIs without user interaction.

## Step 1: Partner Registration
You need to be a registered Vendasta partner to access Platform APIs.

### Contact Vendasta Partner Support
- **Email**: partners@vendasta.com
- **Subject**: "Platform API Access Request - Service Account Credentials"
- **Include**:
  - Your company name and website
  - Brief description of your integration (Foodio - location-based food discovery platform)
  - Specific APIs needed: Business Locations API, Business Profiles API
  - Geographic scope: Victoria, BC initially, expanding to other Canadian cities

## Step 2: Request Service Account
Once you're a registered partner, request service account credentials:

### Information to Provide
```
Company: [Your Company Name]
Project: Foodio - Social Food Discovery Platform
Use Case: Sync local Victoria restaurants to social media platform
APIs Needed: 
- Business Locations API (businessLocations:read scope)
- Accounts API (accounts:read scope)
Location Filter: Victoria, BC (48.4284° N, 123.3656° W)
Authentication Method: JWT-bearer (server-to-server)
```

## Step 3: Receive Credentials
Vendasta will provide you with a service account JSON file containing:

```json
{
  "type": "service_account",
  "client_email": "your-service@partner-service-account.apigateway.co",
  "private_key": "-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n",
  "private_key_id": "key-identifier-string",
  "token_uri": "https://sso-api-prod.apigateway.co/oauth2/token",
  "user_id": "your-user-id",
  "assertionHeaderData": {
    "alg": "RS256",
    "kid": "key-identifier-string"
  },
  "assertionPayloadData": {
    "aud": "https://sso-api-prod.apigateway.co/oauth2/token",
    "iss": "your-service@partner-service-account.apigateway.co",
    "sub": "your-service@partner-service-account.apigateway.co"
  }
}
```

## Step 4: Configure in Replit
Once you have the service account JSON:

### Option A: Use Secrets (Recommended)
1. Go to your Replit project
2. Click on "Secrets" in the left sidebar
3. Add a new secret:
   - **Key**: `VENDASTA_SERVICE_ACCOUNT_JSON`
   - **Value**: Paste the entire JSON content (as a string)

### Option B: Use Environment Variables
In your Replit shell or `.env` file:
```bash
export VENDASTA_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'
```

## Step 5: Test Connection
Once configured, test the connection:

```bash
curl http://localhost:5000/api/vendasta/test
```

Expected success response:
```json
{
  "connected": true,
  "message": "Vendasta Platform API connection successful",
  "sampleBusinessCount": 5,
  "businesses": [...],
  "serviceAccount": {
    "email": "your-service@partner-service-account.apigateway.co",
    "tokenUri": "https://sso-api-prod.apigateway.co/oauth2/token"
  }
}
```

## Alternative: Development/Testing
If you need to test the integration before getting partner credentials:

### Mock Service for Development
The system includes fallback functionality that uses existing business profiles when Vendasta API is unavailable. This allows you to:
- Test the complete integration flow
- Develop the UI components
- Validate data transformation logic

### Request Sandbox Access
Ask Vendasta for sandbox/development credentials:
- **Environment**: Sandbox/Development
- **Purpose**: Integration testing and development
- **Data**: Test business data for Victoria area

## Troubleshooting
If you encounter issues:

### Common Problems
1. **Invalid JSON format**: Ensure the entire JSON is properly escaped when setting as environment variable
2. **Wrong token endpoint**: Verify `token_uri` points to correct Vendasta endpoint
3. **Missing scopes**: Ensure service account has required scopes (`businessLocations:read`, `accounts:read`)
4. **Expired credentials**: Service accounts may have expiration dates

### Debug Steps
1. Check environment variable is set: `echo $VENDASTA_SERVICE_ACCOUNT_JSON`
2. Validate JSON format: Use online JSON validator
3. Test token generation: Check server logs for JWT creation errors
4. Verify network access: Ensure Replit can reach Vendasta APIs

## Timeline
- **Partner registration**: 1-2 business days
- **Service account creation**: 2-5 business days
- **API access activation**: 1 business day

Total estimated time: 4-8 business days

## Support Contacts
- **Technical Support**: developers@vendasta.com
- **Partner Support**: partners@vendasta.com
- **Documentation**: https://developers.vendasta.com/platform/

## Security Notes
- Keep service account credentials secure
- Never commit credentials to version control
- Use Replit Secrets for production deployments
- Rotate credentials periodically as recommended by Vendasta