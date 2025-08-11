# Vendasta API Integration for Foodio Business Profiles

## Overview

This document outlines the complete integration plan for replacing our internal business profile management with Vendasta's Business Center API. Vendasta already has millions of existing business profiles, making it the perfect data source for Foodio's restaurant discovery platform.

## Why Vendasta Integration?

✅ **Existing Business Data**: Millions of businesses already in their system  
✅ **Comprehensive Profiles**: Address, hours, contact info, categories, services  
✅ **Location-Based Search**: Built-in geographic search capabilities  
✅ **Real Business Data**: Authentic, verified business information  
✅ **API Mature**: Well-documented REST API with robust features  

## Required Credentials & Setup

### Environment Variables Needed:
```bash
VENDASTA_API_USER=your_api_user
VENDASTA_API_KEY=your_api_key
VENDASTA_API_BASE_URL=https://business-center-api.vendasta.com
```

### Required OAuth Scopes for Foodio:

#### Minimal Scope Set (Essential):
- `openid` - Basic authentication
- `business.read` - Basic business information  
- `business.locations.read` - Restaurant addresses
- `business.contact.read` - Phone/website info
- `reviews.read` - Customer reviews

#### Core Business Data Scopes (High Priority):
- `business.profile.read` - Detailed business profiles
- `business.categories.read` - Business category information
- `business.tags.read` - Business tags and labels
- `marketplace.categories.read` - Marketplace category data
- `business.hours.read` - Operating hours and schedules
- `business.availability.read` - Current availability status

### Getting API Access:
1. Sign up at https://partners.vendasta.com/
2. Request API access with the scopes listed above
3. Configure market ID for Victoria, BC region
4. Request access to restaurant/food business data in Victoria area

## Implementation Status

### ✅ Completed:
- **VendastaApiService** class created with full API integration
- Authentication handling with apiUser/apiKey
- Business search by location (Victoria, BC radius)
- Data format conversion to match our internal schema
- Error handling and fallback to local data
- Connection testing functionality

### 🔄 Next Steps:

#### 1. Add API Credentials (User Action Required)
You need to request Vendasta API credentials by:
- Visiting https://developers.vendasta.com/
- Creating a partner account
- Requesting API access for Business Center API
- Getting your `apiUser` and `apiKey` credentials

#### 2. Update Routes Implementation
Replace current business profile endpoints to use Vendasta:
```typescript
// GET /api/business-profiles - Search Victoria, BC businesses
// GET /api/business-profiles/:id - Get specific business details  
// GET /api/search/business-profiles - Search by name/cuisine
// POST /api/business-profiles - Create new business (if needed)
```

#### 3. Update Frontend Components
Modify business directory and profile pages to handle:
- Vendasta business IDs
- Extended business data fields
- Social media links (Facebook, Instagram, LinkedIn)
- Payment methods and services offered
- Enhanced hours of operation formatting

#### 4. Data Migration Strategy
- Keep local profiles as fallback
- Gradually transition to Vendasta as primary source
- Implement hybrid approach for custom Foodio features

## API Endpoints Available

### Business Search & Management:
- `POST /api/v3/account/create/` - Create business account
- `GET /api/v2/account/search/` - Search businesses by location/query
- `GET /api/v2/account/{id}/` - Get business details
- `POST /api/v2/account/{id}/update/` - Update business profile

### Key Features:
- **Location Search**: Radius-based search around Victoria, BC
- **Category Filtering**: Search by business type/cuisine
- **Complete Profiles**: Address, phone, website, hours, services
- **Social Integration**: Facebook, Instagram, LinkedIn URLs
- **Business Verification**: Verified business information

## Benefits for Foodio Users

### For Business Discovery:
- **Real Businesses**: Authentic restaurants and food businesses
- **Complete Information**: Verified addresses, hours, contact details
- **Location Accuracy**: GPS coordinates for precise mapping
- **Rich Data**: Services offered, payment methods, categories

### For Business Owners:
- **Existing Profiles**: Many businesses already have Vendasta profiles
- **Professional Management**: Robust business profile management
- **Multi-Platform Sync**: Integration with various business directories
- **Analytics**: Access to business performance data

## Technical Implementation

### 1. VendastaApiService Features:
```typescript
- createBusinessAccount(businessData) 
- searchBusinessesByLocation(lat, lng, radius)
- getBusinessById(accountId)
- searchBusinesses(query, category)
- updateBusinessProfile(accountId, data)
- convertToInternalFormat(vendastaData)
- testConnection()
```

### 2. Data Mapping:
Vendasta fields → Foodio fields:
- `companyName` → `businessName`
- `address + city + state` → `address`
- `contactPhoneNumber` → `phone`
- `description` → `description`
- `SEOCategory[0]` → `cuisine`
- `latitude/longitude` → `latitude/longitude`
- `hoursOfOperationJson` → `hours`

### 3. Error Handling:
- Graceful fallback to local data
- Connection testing before API calls  
- Comprehensive error logging
- User-friendly error messages

## Integration Phases

### Phase 1: API Setup (Current)
- [x] Vendasta API service implementation
- [ ] Get API credentials from Vendasta
- [ ] Test API connection
- [ ] Verify Victoria, BC business data availability

### Phase 2: Route Migration
- [ ] Update business profiles endpoints
- [ ] Implement search functionality
- [ ] Add business detail retrieval
- [ ] Test data format compatibility

### Phase 3: Frontend Updates
- [ ] Update business directory to use Vendasta data
- [ ] Enhance business profile pages with Vendasta fields
- [ ] Implement advanced search features
- [ ] Add social media integration display

### Phase 4: Production Deployment
- [ ] Monitor API performance
- [ ] Set up error monitoring
- [ ] Implement caching for frequently accessed data
- [ ] Add rate limiting protection

## Next Immediate Actions Required

1. **Get Vendasta API Access**: Visit their developer portal and request credentials
2. **Set Environment Variables**: Add VENDASTA_API_USER and VENDASTA_API_KEY
3. **Test Connection**: Verify API access works with Victoria, BC data
4. **Update Routes**: Replace internal business profile routes with Vendasta integration

## Data Available with Confirmed Scopes

### ✅ Business Profile Information
- Restaurant names, descriptions, addresses
- Detailed business profiles and classifications
- Contact information (phone, email, website)

### ✅ Location & Hours Data  
- Precise restaurant locations and addresses
- Operating hours and current availability status
- Real-time open/closed status

### ✅ Categories & Classification
- Business categories and cuisine types
- Tags and labels for filtering
- Marketplace category integration

### ✅ Customer Reviews
- Review ratings and counts
- Customer feedback data
- Reputation information

## Expected Outcomes

✅ **Authentic Business Data**: Real restaurants verified through Vendasta's platform  
✅ **Rich Business Profiles**: Complete contact, hours, categories, and review data  
✅ **Real-Time Information**: Current availability and operating status  
✅ **Enhanced Discovery**: Advanced filtering by cuisine, ratings, and business type  
✅ **Reduced Maintenance**: No manual business profile creation needed  
✅ **Scalable Platform**: Easy expansion to other cities using Vendasta's database  

## Next Steps

1. **Request API Access**: Contact Vendasta with the confirmed scope requirements above
2. **Set Environment Variables**: Add credentials once received from Vendasta
3. **Test Integration**: Verify Victoria, BC restaurant data availability
4. **Deploy Enhanced Features**: Launch with real business data instead of manual profiles

The integration is fully designed and ready to activate once you receive the API credentials from Vendasta.