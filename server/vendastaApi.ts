/**
 * Vendasta API Integration Service
 * Handles business profile management through Vendasta's Business Center API
 */

interface VendastaAuthConfig {
  apiUser: string;
  apiKey: string;
  baseUrl: string;
  scopes: string[];
}

// Required OAuth scopes for Foodio integration
const REQUIRED_SCOPES = [
  // Minimal Scope Set (Essential)
  'openid',
  'business.read',
  'business.locations.read', 
  'business.contact.read',
  'reviews.read',
  
  // Core Business Data Scopes
  'business.profile.read',
  'business.categories.read',
  'business.tags.read',
  'marketplace.categories.read',
  'business.hours.read',
  'business.availability.read'
];

interface VendastaBusinessProfile {
  id?: string;
  companyName: string;
  address: string;
  address2?: string;
  city: string;
  state: string;
  country: string;
  latitude?: number;
  longitude?: number;
  
  // Contact Information (business.contact.read scope)
  contactEmail?: string;
  contactFirstName?: string;
  contactLastName?: string;
  contactPhoneNumber?: string;
  email?: string;
  cellNumber?: string;
  faxNumber?: string;
  website?: string;
  
  // Business Profile (business.profile.read scope)
  description?: string;
  shortDescription?: string;
  
  // Categories & Tags (business.categories.read, business.tags.read)
  SEOCategory?: string[];
  businessCategories?: string[];
  tags?: string[];
  cuisineType?: string;
  
  // Hours & Availability (business.hours.read, business.availability.read)
  hoursOfOperationJson?: any;
  isCurrentlyOpen?: boolean;
  availability?: string;
  
  // Social Media
  facebookUrl?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  
  // Services & Payment
  servicesOffered?: string[];
  paymentMethods?: string[];
  brandsCarried?: string[];
  
  // Reviews (reviews.read scope)
  averageRating?: number;
  reviewCount?: number;
  reviews?: any[];
  
  // System fields
  customerIdentifier?: string;
  marketId?: string;
}

interface VendastaApiResponse<T> {
  statusCode: number;
  responseTime: number;
  version: string;
  requestId: string;
  message?: string;
  deprecationWarnings?: Record<string, string>;
  data: T;
  nextUrl?: string;
  totalResults?: number;
}

export class VendastaApiService {
  private config: VendastaAuthConfig;

  constructor() {
    this.config = {
      apiUser: process.env.VENDASTA_API_USER || '',
      apiKey: process.env.VENDASTA_API_KEY || '',
      baseUrl: process.env.VENDASTA_API_BASE_URL || 'https://business-center-api.vendasta.com',
      scopes: REQUIRED_SCOPES,
    };

    if (!this.config.apiUser || !this.config.apiKey) {
      console.warn('Vendasta API credentials not configured. Set VENDASTA_API_USER and VENDASTA_API_KEY to enable real business data.');
    }
  }

  /**
   * Constructs API URL with required authentication parameters
   */
  private buildApiUrl(endpoint: string, params: Record<string, any> = {}): string {
    const url = new URL(`${this.config.baseUrl}${endpoint}`);
    
    // Add required auth parameters
    url.searchParams.set('apiUser', this.config.apiUser);
    url.searchParams.set('apiKey', this.config.apiKey);
    
    // Add additional parameters
    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach(v => url.searchParams.append(key, v));
      } else if (value !== undefined && value !== null) {
        url.searchParams.set(key, value.toString());
      }
    });

    return url.toString();
  }

  /**
   * Make authenticated API request to Vendasta
   */
  private async makeRequest<T>(
    endpoint: string, 
    method: 'GET' | 'POST' = 'GET',
    data?: any,
    params: Record<string, any> = {}
  ): Promise<VendastaApiResponse<T>> {
    const url = this.buildApiUrl(endpoint, params);
    
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    };

    if (method === 'POST' && data) {
      // For POST requests, add auth params to body if URL gets too long
      const body = {
        ...data,
        apiUser: this.config.apiUser,
        apiKey: this.config.apiKey,
      };
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        throw new Error(`Vendasta API error: ${response.status} ${response.statusText}`);
      }

      const result: VendastaApiResponse<T> = await response.json();
      
      if (result.statusCode !== 200) {
        throw new Error(`Vendasta API returned error: ${result.statusCode} - ${result.message}`);
      }

      return result;
    } catch (error) {
      console.error('Vendasta API request failed:', error);
      throw error;
    }
  }

  /**
   * Create a new business account in Vendasta
   */
  async createBusinessAccount(businessData: VendastaBusinessProfile): Promise<string> {
    const endpoint = '/api/v3/account/create/';
    
    const vendastaData = {
      companyName: businessData.companyName,
      address: businessData.address,
      address2: businessData.address2,
      city: businessData.city,
      state: businessData.state,
      country: businessData.country || 'CA', // Default to Canada for Victoria, BC
      latitude: businessData.latitude,
      longitude: businessData.longitude,
      contactEmail: businessData.contactEmail,
      contactFirstName: businessData.contactFirstName,
      contactLastName: businessData.contactLastName,
      contactPhoneNumber: businessData.contactPhoneNumber,
      email: businessData.email,
      cellNumber: businessData.cellNumber,
      faxNumber: businessData.faxNumber,
      description: businessData.description,
      shortDescription: businessData.shortDescription,
      facebookUrl: businessData.facebookUrl,
      instagramUrl: businessData.instagramUrl,
      linkedinUrl: businessData.linkedinUrl,
      hoursOfOperationJson: businessData.hoursOfOperationJson,
      SEOCategory: businessData.SEOCategory,
      servicesOffered: businessData.servicesOffered,
      paymentMethods: businessData.paymentMethods,
      brandsCarried: businessData.brandsCarried,
      customerIdentifier: businessData.customerIdentifier,
      marketId: 'victoria-bc', // Set market to Victoria, BC
    };

    const response = await this.makeRequest<{ accountId: string }>(
      endpoint, 
      'POST', 
      vendastaData
    );

    return response.data.accountId;
  }

  /**
   * Search for businesses by location (Victoria, BC area)
   */
  async searchBusinessesByLocation(
    latitude: number = 48.4284,
    longitude: number = -123.3656,
    radius: number = 50,
    limit: number = 50
  ): Promise<VendastaBusinessProfile[]> {
    // Note: This endpoint may vary - check Vendasta docs for exact search endpoint
    const endpoint = '/api/v2/account/search/';
    
    const params = {
      latitude,
      longitude,
      radius,
      limit,
      marketId: 'victoria-bc',
    };

    const response = await this.makeRequest<VendastaBusinessProfile[]>(
      endpoint,
      'GET',
      undefined,
      params
    );

    return response.data;
  }

  /**
   * Get business details by account ID
   */
  async getBusinessById(accountId: string): Promise<VendastaBusinessProfile> {
    const endpoint = `/api/v2/account/${accountId}/`;
    
    const response = await this.makeRequest<VendastaBusinessProfile>(endpoint);
    
    return response.data;
  }

  /**
   * Search businesses by name or category
   */
  async searchBusinesses(
    query: string, 
    category?: string,
    limit: number = 50
  ): Promise<VendastaBusinessProfile[]> {
    const endpoint = '/api/v2/account/search/';
    
    const params: Record<string, any> = {
      q: query,
      marketId: 'victoria-bc',
      limit,
    };

    if (category) {
      params.category = category;
    }

    const response = await this.makeRequest<VendastaBusinessProfile[]>(
      endpoint,
      'GET',
      undefined,
      params
    );

    return response.data;
  }

  /**
   * Update business profile
   */
  async updateBusinessProfile(
    accountId: string, 
    businessData: Partial<VendastaBusinessProfile>
  ): Promise<boolean> {
    const endpoint = `/api/v2/account/${accountId}/update/`;
    
    const response = await this.makeRequest<{ success: boolean }>(
      endpoint,
      'POST',
      businessData
    );

    return response.data.success;
  }

  /**
   * Convert Vendasta business data to our internal format
   */
  convertToInternalFormat(vendastaData: VendastaBusinessProfile): any {
    return {
      id: vendastaData.id || vendastaData.customerIdentifier,
      businessName: vendastaData.companyName,
      description: vendastaData.description,
      address: `${vendastaData.address}${vendastaData.address2 ? ', ' + vendastaData.address2 : ''}, ${vendastaData.city}, ${vendastaData.state}`,
      phone: vendastaData.contactPhoneNumber || vendastaData.cellNumber,
      website: vendastaData.website || (vendastaData.email ? `mailto:${vendastaData.email}` : undefined),
      
      // Cuisine mapping from categories/tags
      cuisine: vendastaData.cuisineType || 
               vendastaData.businessCategories?.[0] || 
               vendastaData.SEOCategory?.[0] || 
               'Restaurant',
      
      // Map price range from tags or default
      priceRange: this.mapPriceRange(vendastaData.tags),
      
      // Location data
      latitude: vendastaData.latitude,
      longitude: vendastaData.longitude,
      
      // Hours and availability
      hours: vendastaData.hoursOfOperationJson ? JSON.stringify(vendastaData.hoursOfOperationJson) : undefined,
      isCurrentlyOpen: vendastaData.isCurrentlyOpen,
      availability: vendastaData.availability,
      
      // Reviews and ratings
      averageRating: vendastaData.averageRating,
      reviewCount: vendastaData.reviewCount,
      
      // System fields
      isActive: true,
      vendastaAccountId: vendastaData.id,
      
      // Enhanced data from Vendasta scopes
      categories: vendastaData.businessCategories,
      tags: vendastaData.tags,
      services: vendastaData.servicesOffered,
      paymentMethods: vendastaData.paymentMethods,
      socialMedia: {
        facebook: vendastaData.facebookUrl,
        instagram: vendastaData.instagramUrl,
        linkedin: vendastaData.linkedinUrl,
      },
      
      // Contact details
      contactInfo: {
        email: vendastaData.email,
        phone: vendastaData.contactPhoneNumber,
        cellPhone: vendastaData.cellNumber,
        fax: vendastaData.faxNumber,
        contactPerson: vendastaData.contactFirstName && vendastaData.contactLastName 
          ? `${vendastaData.contactFirstName} ${vendastaData.contactLastName}` 
          : undefined,
      }
    };
  }

  /**
   * Map Vendasta tags to price range
   */
  private mapPriceRange(tags?: string[]): string {
    if (!tags) return 'moderate';
    
    const tagString = tags.join(' ').toLowerCase();
    
    if (tagString.includes('budget') || tagString.includes('cheap') || tagString.includes('$')) {
      return 'budget';
    }
    if (tagString.includes('fine dining') || tagString.includes('upscale') || tagString.includes('$$$$')) {
      return 'fine_dining';
    }
    if (tagString.includes('expensive') || tagString.includes('$$$')) {
      return 'upscale';
    }
    
    return 'moderate';
  }

  /**
   * Test API connection and credentials
   */
  async testConnection(): Promise<boolean> {
    try {
      // Try a simple API call to test credentials
      const endpoint = '/api/v2/account/';
      const params = { limit: 1 };
      
      await this.makeRequest(endpoint, 'GET', undefined, params);
      return true;
    } catch (error) {
      console.error('Vendasta API connection test failed:', error);
      return false;
    }
  }
}

export const vendastaApi = new VendastaApiService();