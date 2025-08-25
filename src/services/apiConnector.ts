import { API_CONFIG, API_ENDPOINTS, ApiResponse } from './apiConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

class ApiConnector {
  private baseURL: string;
  private timeout: number;
  private defaultHeaders: Record<string, string>;

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
    this.defaultHeaders = API_CONFIG.HEADERS;
  }

  // Get auth token from storage
  private async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('driver_token');
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  // Set auth token in storage
  private async setAuthToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem('driver_token', token);
    } catch (error) {
      console.error('Error setting auth token:', error);
    }
  }

  // Remove auth token from storage
  private async removeAuthToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem('driver_token');
    } catch (error) {
      console.error('Error removing auth token:', error);
    }
  }

  // Create headers with auth token
  private async createHeaders(): Promise<Record<string, string>> {
    const token = await this.getAuthToken();
    const headers = { ...this.defaultHeaders };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  // Make HTTP request
  private async makeRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    data?: any,
    requireAuth: boolean = true
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const headers = requireAuth ? await this.createHeaders() : this.defaultHeaders;

      const requestOptions: RequestInit = {
        method,
        headers,
      };

      if (data && method !== 'GET') {
        // Handle FormData differently from JSON data
        if (data instanceof FormData) {
          // For FormData, don't set Content-Type header (let browser set it with boundary)
          delete headers['Content-Type'];
          requestOptions.body = data;
        } else {
          requestOptions.body = JSON.stringify(data);
        }
      }

      console.log(`API Request: ${method} ${url}`, data);

      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);
      
      const response = await fetch(url, {
        ...requestOptions,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      const responseData = await response.json();

      console.log(`API Response: ${method} ${url}`, responseData);

      if (!response.ok) {
        // Handle 401 Unauthorized
        if (response.status === 401) {
          await this.removeAuthToken();
          throw new Error('Authentication failed. Please login again.');
        }
        
        throw new Error(responseData.message || `HTTP ${response.status}`);
      }

      return responseData as ApiResponse<T>;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // GET request
  async get<T>(endpoint: string, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, 'GET', undefined, requireAuth);
  }

  // POST request
  async post<T>(endpoint: string, data: any, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, 'POST', data, requireAuth);
  }

  // PUT request
  async put<T>(endpoint: string, data: any, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, 'PUT', data, requireAuth);
  }

  // DELETE request
  async delete<T>(endpoint: string, requireAuth: boolean = true): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(endpoint, 'DELETE', undefined, requireAuth);
  }

  // Save auth token
  async saveAuthToken(token: string): Promise<void> {
    await this.setAuthToken(token);
  }

  // Clear auth token
  async clearAuthToken(): Promise<void> {
    await this.removeAuthToken();
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAuthToken();
    return !!token;
  }

  // Get auth token (public method)
  async getAuthTokenPublic(): Promise<string | null> {
    return this.getAuthToken();
  }
}

// Create singleton instance
export const apiConnector = new ApiConnector();
export default apiConnector;
