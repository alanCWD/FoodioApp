/**
 * Vendasta API Integration Service
 * Handles business profile management through Vendasta's Business Center API
 */

interface VendastaAuthConfig {
  apiUser: string;
  apiKey: string;
  baseUrl: string;
}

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
  contactEmail?: string;
  contactFirstName?: string;
  contactLastName?: string;
  contactPhoneNumber?: string;
  email?: string;
  cellNumber?: string;
  faxNumber?: string;
  description?: string;
  shortDescription?: string;
  website?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  hoursOfOperationJson?: any;
  SEOCategory?: string[];
  servicesOffered?: string[];
  paymentMethods?: string[];
  brandsCarried?: string[];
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
    };

    if (!this.config.apiUser || !this.config.apiKey) {
      throw new Error('Vendasta API credentials not configured. Please set VENDASTA_API_USER and VENDASTA_API_KEY environment variables.');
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
      website: vendastaData.email ? `mailto:${vendastaData.email}` : undefined,
      cuisine: vendastaData.SEOCategory?.[0] || 'Restaurant',
      priceRange: 'moderate', // Default - would need mapping logic
      latitude: vendastaData.latitude,
      longitude: vendastaData.longitude,
      hours: vendastaData.hoursOfOperationJson ? JSON.stringify(vendastaData.hoursOfOperationJson) : undefined,
      isActive: true,
      // Additional fields from Vendasta
      vendastaAccountId: vendastaData.id,
      services: vendastaData.servicesOffered,
      paymentMethods: vendastaData.paymentMethods,
      socialMedia: {
        facebook: vendastaData.facebookUrl,
        instagram: vendastaData.instagramUrl,
        linkedin: vendastaData.linkedinUrl,
      },
    };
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