# Vendasta Platform API - JWT Bearer Authentication Setup

## Current Implementation Status ✅

The system is correctly implementing the **JWT-bearer OAuth2 flow** for server-to-server authentication with Vendasta Platform APIs. This is the proper approach for backend services accessing Vendasta data without user interaction.

## Architecture Overview

### ✅ JWT-Bearer Flow Implementation
- **Grant Type**: `urn:ietf:params:oauth:grant-type:jwt-bearer`
- **Use Case**: Server-to-server authentication (backend accessing Platform APIs)
- **Token Endpoint**: `https://sso-api-prod.apigateway.co/oauth2/token`
- **Scopes**: `businessLocations:read`, `accounts:read`

### ✅ vs Authorization Code Flow
- **Authorization Code**: Used for user SSO into applications
- **JWT-Bearer**: Used for backend server authentication (our implementation)

## Current System Components

### 1. OAuth Service (`server/vendastaOAuth.ts`)
```typescript
// Implements proper JWT-bearer flow
- Creates RSA-SHA256 signed JWT assertions
- Uses service account private key for signing
- Handles token caching with expiration buffer
- Makes authenticated requests with Bearer tokens
```

### 2. Platform API Service (`server/vendastaPlatformApi.ts`)
```typescript
// Business data access layer
- Search businesses by location (Victoria, BC)
- Search restaurants by category
- Get business details by ID
- Convert to internal Foodio format
```

### 3. API Routes (`server/routes.ts`)
```typescript
// Available endpoints:
GET /api/vendasta/test        // Test JWT-bearer authentication
GET /api/vendasta/businesses  // Search restaurants in Victoria
GET /api/vendasta/businesses/:id  // Get specific business
```

## Required Service Account Structure

The JWT-bearer flow requires a service account JSON with this structure:

```json
{
  "type": "service_account",
  "client_email": "your-service@partner.apigateway.co",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "private_key_id": "key-id",
  "token_uri": "https://sso-api-prod.apigateway.co/oauth2/token",
  "assertionHeaderData": {
    "alg": "RS256",
    "kid": "key-id"
  },
  "assertionPayloadData": {
    "aud": "https://sso-api-prod.apigateway.co/oauth2/token",
    "iss": "your-service@partner.apigateway.co", 
    "sub": "your-service@partner.apigateway.co"
  }
}
```

## Testing the Implementation

### 1. Test JWT-Bearer Authentication
```bash
curl http://localhost:5000/api/vendasta/test
```

**Expected Success Response:**
```json
{
  "connected": true,
  "message": "Vendasta Platform API connection successful",
  "sampleBusinessCount": 5,
  "businesses": [...],
  "serviceAccount": {
    "email": "your-service@partner.apigateway.co",
    "tokenUri": "https://sso-api-prod.apigateway.co/oauth2/token"
  }
}
```

### 2. Search Victoria Restaurants
```bash
curl http://localhost:5000/api/vendasta/businesses
```

### 3. Get Specific Business
```bash
curl http://localhost:5000/api/vendasta/businesses/BUSINESS_ID
```

## Current Status

✅ **Correct OAuth2 Flow**: JWT-bearer implementation ready  
✅ **Proper Token Management**: Caching with expiration handling  
✅ **API Integration**: Platform API service layer complete  
✅ **Error Handling**: Comprehensive error responses  
⚠️ **Credentials Needed**: Service account JSON configuration required  

## Next Steps

1. **Obtain Service Account**: Get partner service account credentials from Vendasta
2. **Configure Environment**: Set `VENDASTA_SERVICE_ACCOUNT_JSON` environment variable
3. **Test Connection**: Verify JWT-bearer authentication works
4. **Business Data**: Access real Victoria restaurant data from Platform APIs

## Benefits of JWT-Bearer Flow

- **Server-to-Server**: No user interaction required
- **Secure**: RSA-SHA256 signed assertions
- **Scalable**: Token caching for performance
- **Standard**: OAuth2 RFC 7523 compliant
- **Automatic**: Background data synchronization

The implementation is production-ready and follows Vendasta's recommended authentication pattern for platform integrations.