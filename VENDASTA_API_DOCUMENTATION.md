# Vendasta API Integration - Troubleshooting Documentation

## Overview
Foodio integrates with Vendasta's Business Center API to fetch real business data for Victoria, BC restaurants. The integration is currently experiencing 404 errors and requires Partner API access level authentication.

## API Configuration

### Base URL
```
https://business-center-api.vendasta.com
```

### Authentication Method
**Bearer Token Authentication** (Partner Account Required)

### Current Credentials Status
- **VENDASTA_API_USER**: ✅ Configured in environment
- **VENDASTA_API_KEY**: ✅ Configured in environment
- **Bearer Token**: ❌ **MISSING** - This is the root cause of 404 errors

## API Endpoints & Request Details

### 1. Test Connection Endpoint
```http
GET https://business-center-api.vendasta.com/api/v2/account/?apiUser={USER}&apiKey={KEY}&limit=1
```

**Request Headers:**
```json
{
  "Content-Type": "application/json",
  "Accept": "application/json",
  "Authorization": "Bearer {BEARER_TOKEN}"
}
```

**Query Parameters:**
```json
{
  "apiUser": "YOUR_API_USER",
  "apiKey": "YOUR_API_KEY", 
  "limit": 1
}
```

### 2. Search Businesses by Location (Victoria, BC)
```http
GET https://business-center-api.vendasta.com/api/v2/account/search/?apiUser={USER}&apiKey={KEY}&latitude=48.4284&longitude=-123.3656&radius=50&limit=50&marketId=victoria-bc
```

**Request Headers:**
```json
{
  "Content-Type": "application/json",
  "Accept": "application/json",
  "Authorization": "Bearer {BEARER_TOKEN}"
}
```

**Query Parameters:**
```json
{
  "apiUser": "YOUR_API_USER",
  "apiKey": "YOUR_API_KEY",
  "latitude": 48.4284,
  "longitude": -123.3656,
  "radius": 50,
  "limit": 50,
  "marketId": "victoria-bc"
}
```

### 3. Create Business Account
```http
POST https://business-center-api.vendasta.com/api/v3/account/create/
```

**Request Headers:**
```json
{
  "Content-Type": "application/json",
  "Accept": "application/json",
  "Authorization": "Bearer {BEARER_TOKEN}"
}
```

**JSON Request Body:**
```json
{
  "apiUser": "YOUR_API_USER",
  "apiKey": "YOUR_API_KEY",
  "companyName": "Restaurant Name",
  "address": "123 Main Street", 
  "address2": "Suite 100",
  "city": "Victoria",
  "state": "BC",
  "country": "CA",
  "latitude": 48.4284,
  "longitude": -123.3656,
  "contactEmail": "owner@restaurant.com",
  "contactFirstName": "John",
  "contactLastName": "Doe", 
  "contactPhoneNumber": "+1-250-555-0123",
  "email": "contact@restaurant.com",
  "description": "Authentic seafood restaurant...",
  "shortDescription": "Fresh seafood daily",
  "facebookUrl": "https://facebook.com/restaurant",
  "instagramUrl": "https://instagram.com/restaurant",
  "hoursOfOperationJson": {
    "monday": "9:00-21:00",
    "tuesday": "9:00-21:00"
  },
  "SEOCategory": ["restaurant", "seafood"],
  "servicesOffered": ["dine-in", "takeout"],
  "paymentMethods": ["cash", "credit"],
  "marketId": "victoria-bc"
}
```

### 4. Get Business by ID
```http
GET https://business-center-api.vendasta.com/api/v2/account/{ACCOUNT_ID}/?apiUser={USER}&apiKey={KEY}
```

**Request Headers:**
```json
{
  "Content-Type": "application/json", 
  "Accept": "application/json",
  "Authorization": "Bearer {BEARER_TOKEN}"
}
```

## Required OAuth Scopes
The integration requires the following scopes for Partner API access:

### Essential Scopes
- `openid`
- `business.read`
- `business.locations.read`
- `business.contact.read`
- `reviews.read`

### Extended Business Data Scopes  
- `business.profile.read`
- `business.categories.read`
- `business.tags.read`
- `marketplace.categories.read`
- `business.hours.read`
- `business.availability.read`

## Current Error Status

### Error Response (404)
```json
{
  "statusCode": 404,
  "message": "Endpoint not found or insufficient permissions",
  "requestId": "req-12345"
}
```

### Root Cause Analysis
1. **Missing Bearer Token**: Partner API endpoints require Bearer token authentication
2. **Insufficient API Access Level**: Current credentials may not have Partner-level access
3. **Endpoint Version Mismatch**: Some endpoints might use different API versions

## Required Action Items

### For Vendasta Support Team:
1. **Generate Partner Bearer Token** for the configured API user
2. **Verify API Access Level** - ensure Partner API access is enabled 
3. **Confirm Endpoint URLs** - validate the exact endpoint paths for:
   - Business search by location
   - Business account creation
   - Business profile retrieval

### Authentication Requirements:
- **Current Method**: Query parameter authentication (`?apiUser=X&apiKey=Y`)
- **Required Method**: Bearer token in Authorization header
- **Missing Component**: Valid Bearer token for Partner API access

## Test Cases for Validation

### 1. Simple Connection Test
```bash
curl -X GET "https://business-center-api.vendasta.com/api/v2/account/?limit=1" \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN" \
  -H "Content-Type: application/json"
```

### 2. Victoria Business Search
```bash
curl -X GET "https://business-center-api.vendasta.com/api/v2/account/search/?latitude=48.4284&longitude=-123.3656&radius=50&marketId=victoria-bc" \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN" \
  -H "Content-Type: application/json"
```

## Integration Context
- **Platform**: Foodio - Food Discovery Platform
- **Location**: Victoria, BC, Canada (48.4284°N, 123.3656°W)  
- **Use Case**: Fetch authentic restaurant data for location-based food discovery
- **Business Types**: Restaurants, Cafes, Food & Beverage establishments
- **Market ID**: `victoria-bc`

---
*This documentation provides complete API integration details for Vendasta support team troubleshooting.*