/**
 * Vendasta OAuth2 Service Account Authentication
 * Implements JWT-based client assertion flow for Vendasta Platform APIs
 */

import * as crypto from 'crypto';

interface VendastaServiceAccount {
  type: string;
  assertionHeaderData: {
    alg: string;
    kid: string;
  };
  assertionPayloadData: {
    aud: string;
    iss: string;
    sub: string;
  };
  private_key_id: string;
  private_key: string;
  client_email: string;
  token_uri: string;
  user_id: string;
}

interface VendastaAccessToken {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
  expires_at: number;
}

export class VendastaOAuthService {
  private serviceAccount: VendastaServiceAccount;
  private cachedToken: VendastaAccessToken | null = null;

  constructor() {
    try {
      const serviceAccountJson = process.env.VENDASTA_SERVICE_ACCOUNT_JSON;
      if (!serviceAccountJson) {
        throw new Error('VENDASTA_SERVICE_ACCOUNT_JSON environment variable not set');
      }
      
      this.serviceAccount = JSON.parse(serviceAccountJson);
      
      // Validate required fields
      const requiredFields = ['private_key', 'client_email', 'token_uri', 'assertionHeaderData', 'assertionPayloadData'];
      for (const field of requiredFields) {
        if (!this.serviceAccount[field as keyof VendastaServiceAccount]) {
          throw new Error(`Missing required field in service account: ${field}`);
        }
      }
    } catch (error) {
      console.error('Failed to initialize Vendasta OAuth service:', error);
      throw error;
    }
  }

  /**
   * Create JWT assertion for OAuth2 client credentials flow
   */
  private createJWTAssertion(): string {
    const header = {
      ...this.serviceAccount.assertionHeaderData,
      typ: 'JWT'
    };

    const now = Math.floor(Date.now() / 1000);
    const payload = {
      ...this.serviceAccount.assertionPayloadData,
      iat: now,
      exp: now + 3600, // 1 hour expiration
      jti: crypto.randomUUID()
    };

    // Encode header and payload
    const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');

    // Create signature
    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const signature = crypto
      .createSign('RSA-SHA256')
      .update(signingInput)
      .sign(this.serviceAccount.private_key, 'base64url');

    return `${signingInput}.${signature}`;
  }

  /**
   * Get access token using JWT client assertion
   */
  async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.cachedToken && Date.now() < this.cachedToken.expires_at) {
      return this.cachedToken.access_token;
    }

    try {
      const assertion = this.createJWTAssertion();
      
      const response = await fetch(this.serviceAccount.token_uri, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
          client_assertion: assertion
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Token request failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const tokenData = await response.json();
      
      // Cache token with buffer time
      this.cachedToken = {
        ...tokenData,
        expires_at: Date.now() + (tokenData.expires_in * 1000) - 300000 // 5 min buffer
      };

      console.log('Successfully obtained Vendasta access token');
      return this.cachedToken.access_token;
      
    } catch (error) {
      console.error('Failed to get Vendasta access token:', error);
      throw error;
    }
  }

  /**
   * Make authenticated request to Vendasta Platform API
   */
  async makeAuthenticatedRequest<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const accessToken = await this.getAccessToken();
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/vnd.api+json',
        'Accept': 'application/vnd.api+json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Vendasta API request failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    return response.json();
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      console.log('Vendasta OAuth connection test successful');
      return true;
    } catch (error) {
      console.error('Vendasta OAuth connection test failed:', error);
      return false;
    }
  }
}

export const vendastaOAuth = new VendastaOAuthService();