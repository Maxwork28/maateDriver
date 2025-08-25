import apiConnector from './apiConnector';
import { 
  API_ENDPOINTS, 
  ApiResponse, 
  AuthResponse, 
  Driver, 
  DashboardData 
} from './apiConfig';

// Auth Services
export const driverAuthApi = {
  // Send OTP
  sendOTP: async (phone: string): Promise<ApiResponse<{ phone: string; isNewUser: boolean; message: string }>> => {
    return apiConnector.post<{ phone: string; isNewUser: boolean; message: string }>(API_ENDPOINTS.DRIVER_SEND_OTP, { phone }, false);
  },

  // Verify OTP and login
  verifyOTP: async (phone: string, otp: string): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiConnector.post<AuthResponse>(API_ENDPOINTS.DRIVER_VERIFY_OTP, { phone, otp }, false);
    
    if (response.success && response.data?.token) {
      await apiConnector.saveAuthToken(response.data.token);
    }
    
    return response;
  },

  // Logout
  logout: async (): Promise<ApiResponse> => {
    try {
      await apiConnector.post<{}>(API_ENDPOINTS.DRIVER_LOGOUT, {});
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await apiConnector.clearAuthToken();
    }
    
    return { success: true, message: 'Logged out successfully' };
  },
};

// Profile Services
export const driverProfileApi = {
  // Get profile
  getProfile: async (): Promise<ApiResponse<Driver>> => {
    return apiConnector.get<Driver>(API_ENDPOINTS.DRIVER_PROFILE);
  },

  // Update profile
  updateProfile: async (profileData: Partial<Driver>): Promise<ApiResponse<Driver>> => {
    return apiConnector.put<Driver>(API_ENDPOINTS.DRIVER_PROFILE, profileData);
  },

  // Get dashboard
  getDashboard: async (): Promise<ApiResponse<DashboardData>> => {
    return apiConnector.get<DashboardData>(API_ENDPOINTS.DRIVER_DASHBOARD);
  },

  // Update online status
  updateOnlineStatus: async (isOnline: boolean): Promise<ApiResponse<{ isOnline: boolean; lastActive: string }>> => {
    return apiConnector.put<{ isOnline: boolean; lastActive: string }>(API_ENDPOINTS.DRIVER_ONLINE_STATUS, { isOnline });
  },
};

// Registration Services
export const driverRegistrationApi = {
  // Get registration progress
  getRegistrationProgress: async (): Promise<ApiResponse<Driver>> => {
    return apiConnector.get<Driver>(API_ENDPOINTS.DRIVER_REGISTRATION_PROGRESS);
  },

  // Update personal details (Step 1)
  updatePersonalDetails: async (data: FormData | {
    firstName?: string;
    lastName?: string;
    email?: string;
    state?: string;
    city?: string;
    pincode?: string;
    address?: string;
  }): Promise<ApiResponse<Driver>> => {
    return apiConnector.put<Driver>(API_ENDPOINTS.DRIVER_REGISTRATION_PERSONAL, data);
  },

  // Update bank details (Step 2)
  updateBankDetails: async (data: FormData | {
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    branch?: string;
  }): Promise<ApiResponse<Driver>> => {
    return apiConnector.put<Driver>(API_ENDPOINTS.DRIVER_REGISTRATION_BANK, data);
  },

  // Update Aadhar details (Step 3)
  updateAadharDetails: async (data: FormData | {
    aadharNumber?: string;
    fullName?: string;
    dateOfBirth?: string;
    gender?: string;
    address?: string;
  }): Promise<ApiResponse<Driver>> => {
    return apiConnector.put<Driver>(API_ENDPOINTS.DRIVER_REGISTRATION_AADHAR, data);
  },

  // Update driving license details (Step 4)
  updateDrivingLicenseDetails: async (data: FormData | {
    dlNumber?: string;
    dlFullName?: string;
    dlDateOfIssue?: string;
    dlDateOfExpiry?: string;
    dlIssuingAuthority?: string;
    dlAddress?: string;
  }): Promise<ApiResponse<Driver>> => {
    return apiConnector.put<Driver>(API_ENDPOINTS.DRIVER_REGISTRATION_DL, data);
  },

  // Update vehicle details (Step 5)
  updateVehicleDetails: async (data: FormData | {
    vehicleNumber?: string;
    vehicleOwnerName?: string;
    vehicleType?: string;
    vehicleRegistrationDate?: string;
  }): Promise<ApiResponse<Driver>> => {
    return apiConnector.put<Driver>(API_ENDPOINTS.DRIVER_REGISTRATION_VEHICLE, data);
  },

  // Complete registration (Step 7)
  completeRegistration: async (): Promise<ApiResponse<Driver>> => {
    return apiConnector.put<Driver>(API_ENDPOINTS.DRIVER_REGISTRATION_COMPLETE, {});
  },
};

// Utility functions
export const driverApiUtils = {
  // Check if user is authenticated
  isAuthenticated: async (): Promise<boolean> => {
    return apiConnector.isAuthenticated();
  },

  // Get stored token
  getToken: async (): Promise<string | null> => {
    try {
      return await apiConnector.getAuthTokenPublic();
    } catch {
      return null;
    }
  },

  // Clear all stored data
  clearAllData: async (): Promise<void> => {
    await apiConnector.clearAuthToken();
  },
};
