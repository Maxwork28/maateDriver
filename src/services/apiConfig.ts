// API Configuration
export const API_CONFIG = {
  BASE_URL: 'https://api.mangiee.com/api', // Update this with your backend URL
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

// API Endpoints
export const API_ENDPOINTS = {
  // Driver Auth
  DRIVER_SEND_OTP: '/driver/send-otp',
  DRIVER_VERIFY_OTP: '/driver/verify-otp',
  
  // Driver Profile
  DRIVER_PROFILE: '/driver/profile',
  DRIVER_DASHBOARD: '/driver/dashboard',
  DRIVER_ONLINE_STATUS: '/driver/online-status',
  DRIVER_LOGOUT: '/driver/logout',
  
  // Driver Registration
  DRIVER_REGISTRATION_PROGRESS: '/driver/registration/progress',
  DRIVER_REGISTRATION_PERSONAL: '/driver/registration/personal',
  DRIVER_REGISTRATION_BANK: '/driver/registration/bank-details',
  DRIVER_REGISTRATION_AADHAR: '/driver/registration/aadhar',
  DRIVER_REGISTRATION_DL: '/driver/registration/driving-license',
  DRIVER_REGISTRATION_VEHICLE: '/driver/registration/vehicle',
  DRIVER_REGISTRATION_COMPLETE: '/driver/registration/complete',
};

// Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Driver Types
export interface Driver {
  id: string;
  phone: string;
  profileImage?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  dob?: string;
  state?: string;
  city?: string;
  pincode?: string;
  address?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  branch?: string;
  passbookImage?: string;
  panCardImage?: string;
  aadharNumber?: string;
  fullName?: string;
  dateOfBirth?: string;
  gender?: string;
  aadharFrontImage?: string;
  aadharBackImage?: string;
  // Driving License fields
  dlNumber?: string;
  dlFullName?: string;
  dlDateOfIssue?: string;
  dlDateOfExpiry?: string;
  dlIssuingAuthority?: string;
  dlAddress?: string;
  dlFrontImage?: string;
  dlBackImage?: string;
  vehicleNumber?: string;
  vehicleOwnerName?: string;
  vehicleType?: string;
  vehicleRegistrationDate?: string;
  rcFrontImage?: string;
  rcBackImage?: string;
  isVerified: boolean;
  registrationStep: number;
  isRegistrationComplete: boolean;
  isApproved: boolean;
  isOnline: boolean;
  lastActive: string;
}

export interface AuthResponse {
  driver: Driver;
  token: string;
}

export interface DashboardData {
  driverInfo: {
    name: string;
    phone: string;
    registrationStep: number;
    isRegistrationComplete: boolean;
    isApproved: boolean;
    isOnline: boolean;
    lastActive: string;
  };
  registration: {
    currentStep: number;
    isComplete: boolean;
    progress: number;
  };
}
