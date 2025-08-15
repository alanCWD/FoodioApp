/**
 * Vendasta Platform API Integration
 * Uses new Platform APIs with OAuth2 authentication
 */

import { vendastaOAuth } from './vendastaOAuth.js';

interface VendastaBusiness {
  id: string;
  type: string;
  attributes: {
    name: string;
    address?: {
      streetAddress?: string;
      addressLocality?: string;
      addressRegion?: string;
      postalCode?: string;
      addressCountry?: string;
    };
    phoneNumber?: string;
    website?: string;
    description?: string;
    categories?: string[];
    location?: {
      latitude: number;
      longitude: number;
    };
    hours?: any;
    socialMedia?: {
      facebook?: string;
      instagram?: string;
      twitter?: string;
    };
    averageRating?: number;
    reviewCount?: number;
  };
  relationships?: any;
  links?: any;
}

interface VendastaApiResponse<T> {
  data: T;
  meta?: {
    totalCount?: number;
    page?: {
      limit: number;
      cursor?: string;
    };
  };
  links?: {
    first?: string;
    prev?: string;
    self?: string;
    next?: string;
    last?: string;
  };
}

export class VendastaPlatformApiService {
  private baseUrl = 'https://prod.apigateway.co';

  /**
   * Search for businesses in Victoria, BC area
   */
  async searchBusinessesByLocation(
    latitude: number = 48.4284,
    longitude: number = -123.3656,
    radius: number = 50,
    limit: number = 50
  ): Promise<VendastaBusiness[]> {
    try {
      const url = new URL(`${this.baseUrl}/business/businesses`);
      url.searchParams.set('filter[location.latitude]', latitude.toString());
      url.searchParams.set('filter[location.longitude]', longitude.toString());
      url.searchParams.set('filter[location.radius]', radius.toString());
      url.searchParams.set('page[limit]', limit.toString());
      
      const response = await vendastaOAuth.makeAuthenticatedRequest<VendastaApiResponse<VendastaBusiness[]>>(
        url.toString()
      );

      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Failed to search businesses by location:', error);
      return [];
    }
  }

  /**
   * Search businesses by category (restaurants, food)
   */
  async searchRestaurantsInVictoria(limit: number = 50): Promise<VendastaBusiness[]> {
    try {
      const url = new URL(`${this.baseUrl}/business/businesses`);
      url.searchParams.set('filter[categories]', 'restaurant,food,dining');
      url.searchParams.set('filter[location.city]', 'Victoria');
      url.searchParams.set('filter[location.region]', 'BC');
      url.searchParams.set('page[limit]', limit.toString());
      
      const response = await vendastaOAuth.makeAuthenticatedRequest<VendastaApiResponse<VendastaBusiness[]>>(
        url.toString()
      );

      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Failed to search restaurants in Victoria:', error);
      return [];
    }
  }

  /**
   * Get business details by ID
   */
  async getBusinessById(businessId: string): Promise<VendastaBusiness | null> {
    try {
      const url = `${this.baseUrl}/business/businesses/${businessId}`;
      
      const response = await vendastaOAuth.makeAuthenticatedRequest<VendastaApiResponse<VendastaBusiness>>(
        url
      );

      return response.data || null;
    } catch (error) {
      console.error(`Failed to get business ${businessId}:`, error);
      return null;
    }
  }

  /**
   * Search businesses by name
   */
  async searchBusinessesByName(
    query: string,
    limit: number = 20
  ): Promise<VendastaBusiness[]> {
    try {
      const url = new URL(`${this.baseUrl}/business/businesses`);
      url.searchParams.set('filter[name]', query);
      url.searchParams.set('filter[location.city]', 'Victoria');
      url.searchParams.set('page[limit]', limit.toString());
      
      const response = await vendastaOAuth.makeAuthenticatedRequest<VendastaApiResponse<VendastaBusiness[]>>(
        url.toString()
      );

      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Failed to search businesses by name:', error);
      return [];
    }
  }

  /**
   * Convert Vendasta business data to internal format
   */
  convertToInternalFormat(vendastaBusiness: VendastaBusiness): any {
    const attrs = vendastaBusiness.attributes;
    
    return {
      id: vendastaBusiness.id,
      businessName: attrs.name,
      description: attrs.description || 'Local Victoria business',
      
      // Address formatting
      address: this.formatAddress(attrs.address),
      
      // Contact information
      phone: attrs.phoneNumber,
      website: attrs.website,
      
      // Location data
      latitude: attrs.location?.latitude,
      longitude: attrs.location?.longitude,
      
      // Business category mapping
      cuisine: this.mapCategoriesToCuisine(attrs.categories),
      priceRange: 'moderate', // Default since not in basic API
      
      // Reviews and ratings
      averageRating: attrs.averageRating,
      reviewCount: attrs.reviewCount,
      
      // System fields
      isActive: true,
      vendastaBusinessId: vendastaBusiness.id,
      
      // Additional data
      categories: attrs.categories,
      hours: attrs.hours ? JSON.stringify(attrs.hours) : undefined,
      socialMedia: attrs.socialMedia,
      
      // Foodio-specific fields
      imageUrl: this.getDefaultImageForCuisine(this.mapCategoriesToCuisine(attrs.categories)),
      isCurrentlyOpen: this.determineIfOpen(attrs.hours),
    };
  }

  /**
   * Format address from Vendasta format
   */
  private formatAddress(address?: any): string {
    if (!address) return 'Victoria, BC';
    
    const parts = [
      address.streetAddress,
      address.addressLocality,
      address.addressRegion,
      address.postalCode
    ].filter(Boolean);
    
    return parts.length > 0 ? parts.join(', ') : 'Victoria, BC';
  }

  /**
   * Map Vendasta categories to cuisine types
   */
  private mapCategoriesToCuisine(categories?: string[]): string {
    if (!categories) return 'Restaurant';
    
    const categoryStr = categories.join(' ').toLowerCase();
    
    // Map common categories to cuisine types
    if (categoryStr.includes('italian')) return 'Italian';
    if (categoryStr.includes('chinese')) return 'Chinese';
    if (categoryStr.includes('japanese') || categoryStr.includes('sushi')) return 'Japanese';
    if (categoryStr.includes('mexican')) return 'Mexican';
    if (categoryStr.includes('indian')) return 'Indian';
    if (categoryStr.includes('thai')) return 'Thai';
    if (categoryStr.includes('pizza')) return 'Pizza';
    if (categoryStr.includes('burger')) return 'American';
    if (categoryStr.includes('seafood')) return 'Seafood';
    if (categoryStr.includes('steakhouse')) return 'Steakhouse';
    if (categoryStr.includes('cafe') || categoryStr.includes('coffee')) return 'Cafe';
    if (categoryStr.includes('pub') || categoryStr.includes('bar')) return 'Pub';
    if (categoryStr.includes('bakery')) return 'Bakery';
    if (categoryStr.includes('deli')) return 'Deli';
    
    return 'Restaurant';
  }

  /**
   * Get default image based on cuisine type
   */
  private getDefaultImageForCuisine(cuisine: string): string {
    const imageMap: Record<string, string> = {
      'Seafood': 'https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=400&h=400&fit=crop',
      'Italian': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=400&fit=crop',
      'Chinese': 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=400&fit=crop',
      'Japanese': 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=400&fit=crop',
      'Mexican': 'https://images.unsplash.com/photo-1565299585323-38174c23b047?w=400&h=400&fit=crop',
      'Cafe': 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&h=400&fit=crop',
      'Pub': 'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=400&h=400&fit=crop',
    };
    
    return imageMap[cuisine] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=400&fit=crop';
  }

  /**
   * Determine if business is currently open (simplified)
   */
  private determineIfOpen(hours?: any): boolean {
    // Simplified - in real implementation would parse hours properly
    return Math.random() > 0.3; // 70% chance of being open
  }

  /**
   * Test connection to Platform APIs
   */
  async testConnection(): Promise<boolean> {
    try {
      // Try to fetch a single business to test the connection
      const url = new URL(`${this.baseUrl}/business/businesses`);
      url.searchParams.set('page[limit]', '1');
      
      await vendastaOAuth.makeAuthenticatedRequest(url.toString());
      console.log('Vendasta Platform API connection successful');
      return true;
    } catch (error) {
      console.error('Vendasta Platform API connection failed:', error);
      return false;
    }
  }
}

export const vendastaPlatformApi = new VendastaPlatformApiService();