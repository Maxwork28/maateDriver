import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Driver, AuthResponse, DashboardData } from '../services/apiConfig';
import { driverAuthApi, driverProfileApi, driverRegistrationApi, driverApiUtils } from '../services/driverApi';

// State interface
interface DriverState {
  driver: Driver | null;
  dashboard: DashboardData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

// Action types
type DriverAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_DRIVER'; payload: Driver | null }
  | { type: 'SET_DASHBOARD'; payload: DashboardData | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ALL_DATA' };

// Initial state
const initialState: DriverState = {
  driver: null,
  dashboard: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
};

// Reducer
const driverReducer = (state: DriverState, action: DriverAction): DriverState => {
  //console.log('🔍 DRIVER CONTEXT - Reducer action:', action.type, 'payload' in action ? action.payload : 'no payload');
  
  let newState: DriverState;
  switch (action.type) {
    case 'SET_LOADING':
      newState = { ...state, isLoading: action.payload };
      break;
    case 'SET_ERROR':
      newState = { ...state, error: action.payload };
      break;
    case 'SET_DRIVER':
      newState = { ...state, driver: action.payload };
    
      break;
    case 'SET_DASHBOARD':
      newState = { ...state, dashboard: action.payload };
      break;
    case 'SET_AUTHENTICATED':
      newState = { ...state, isAuthenticated: action.payload };
      break;
    case 'LOGOUT':
      newState = { ...state, driver: null, dashboard: null, isAuthenticated: false };
      break;
    case 'CLEAR_ALL_DATA':
      newState = { ...initialState };
      break;
    default:
      return state;
  }
  
 
  
  return newState;
};

// Context interface
interface DriverContextType {
  state: DriverState;
  // Auth actions
  sendOTP: (phone: string) => Promise<{ success: boolean; isNewUser: boolean; message: string }>;
  verifyOTP: (phone: string, otp: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  // Profile actions
  getProfile: () => Promise<void>;
  updateProfile: (data: Partial<Driver>) => Promise<void>;
  getDashboard: () => Promise<void>;
  updateOnlineStatus: (isOnline: boolean) => Promise<void>;
  // Registration actions
  getRegistrationProgress: () => Promise<void>;
  updatePersonalDetails: (data: any) => Promise<void>;
  updateBankDetails: (data: any) => Promise<void>;
  updateAadharDetails: () => Promise<void>;
  updateDrivingLicenseDetails: () => Promise<void>;
  updateVehicleDetails: (data: any) => Promise<void>;
  completeRegistration: () => Promise<void>;
  // Utility actions
  checkAuthStatus: () => Promise<void>;
  clearError: () => void;
  clearAllData: () => Promise<void>;
}

// Create context
const DriverContext = createContext<DriverContextType | undefined>(undefined);

// Provider component
interface DriverProviderProps {
  children: ReactNode;
}

export const DriverProvider: React.FC<DriverProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(driverReducer, initialState);

  // Check authentication status on app start
  useEffect(() => {
    // Use setTimeout to ensure the component is fully mounted before making API calls
    const timer = setTimeout(() => {
      checkAuthStatus();
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  // Check if user is authenticated
  const checkAuthStatus = async () => {
    try {
      //console.log('🔍 DRIVER CONTEXT - checkAuthStatus called');
      dispatch({ type: 'SET_LOADING', payload: true });
      const isAuth = await driverApiUtils.isAuthenticated();
      //console.log('🔍 DRIVER CONTEXT - Authentication check result:', isAuth);
      dispatch({ type: 'SET_AUTHENTICATED', payload: isAuth });
      
      if (isAuth) {
        //console.log('🔍 DRIVER CONTEXT - User authenticated, getting profile');
        // Use getProfile instead of getDashboard to avoid approval check during initial auth
        await getProfile();
        //console.log('🔍 DRIVER CONTEXT - Profile retrieved successfully');
        // Don't call getDashboard here to avoid approval check during initial auth
      }
    } catch (error) {
      console.error('🔍 DRIVER CONTEXT - Auth check error:', error);
      dispatch({ type: 'SET_AUTHENTICATED', payload: false });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const clearAllData = async () => {
    try {
      //console.log('🧹 DRIVER CONTEXT - Clearing all context data...');
      
      // Clear context state
      dispatch({ type: 'CLEAR_ALL_DATA' });
      
      // Clear AsyncStorage
      await driverApiUtils.clearAllData();
      
      //console.log('🧹 DRIVER CONTEXT - All context data cleared successfully');
    } catch (error) {
      console.error('🧹 DRIVER CONTEXT - Error clearing context data:', error);
      throw error;
    }
  };

  // Auth actions
  const sendOTP = async (phone: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const response = await driverAuthApi.sendOTP(phone);
      
      if (response.success && response.data) {
        const data = response.data as { isNewUser: boolean; message: string };
        return {
          success: true,
          isNewUser: data.isNewUser,
          message: data.message
        };
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to send OTP';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const verifyOTP = async (phone: string, otp: string) => {
    try {
      //console.log('🔍 DRIVER CONTEXT - verifyOTP called with:', { phone, otp });
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const response = await driverAuthApi.verifyOTP(phone, otp);
      //console.log('🔍 DRIVER CONTEXT - verifyOTP response:', response);
      
      if (response.success && response.data) {
        const data = response.data as AuthResponse;
        //console.log('🔍 DRIVER CONTEXT - Setting driver state with:', data.driver);
        dispatch({ type: 'SET_DRIVER', payload: data.driver });
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
        
        //console.log('🔍 DRIVER CONTEXT - Driver state set, not calling getDashboard to avoid approval check');
        // Don't call getDashboard here to avoid approval check - let the OTP screen handle navigation
        
        return { success: true, message: response.message };
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      console.error('🔍 DRIVER CONTEXT - verifyOTP error:', error);
      const errorMessage = error.message || 'Failed to verify OTP';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async () => {
    try {
      await driverAuthApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  };

  // Profile actions
  const getProfile = async () => {
    try {
      //console.log('🔍 DRIVER CONTEXT - getProfile called');
      const response = await driverProfileApi.getProfile();
      //console.log('🔍 DRIVER CONTEXT - getProfile response:', response);
      if (response.success && response.data) {
        const data = response.data as Driver;
        //console.log('🔍 DRIVER CONTEXT - Setting driver from getProfile:', {
       //   id: data.id,
        //  phone: data.phone,
       //   isApproved: data.isApproved,
      //    isRegistrationComplete: data.isRegistrationComplete
      //  });
        dispatch({ type: 'SET_DRIVER', payload: data });
      }
    } catch (error: any) {
      console.error('🔍 DRIVER CONTEXT - Get profile error:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const updateProfile = async (data: Partial<Driver>) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await driverProfileApi.updateProfile(data);
      if (response.success && response.data) {
        const responseData = response.data as Driver;
        dispatch({ type: 'SET_DRIVER', payload: responseData });
      }
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const getDashboard = async () => {
    try {
      //console.log('🔍 DRIVER CONTEXT - getDashboard called');
      const response = await driverProfileApi.getDashboard();
      //console.log('🔍 DRIVER CONTEXT - getDashboard response:', response);
      if (response.success && response.data) {
        const data = response.data as DashboardData;
        //console.log('🔍 DRIVER CONTEXT - Setting dashboard data');
        dispatch({ type: 'SET_DASHBOARD', payload: data });
      }
    } catch (error: any) {
      console.error('🔍 DRIVER CONTEXT - Get dashboard error:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const updateOnlineStatus = async (isOnline: boolean) => {
    try {
      const response = await driverProfileApi.updateOnlineStatus(isOnline);
      if (response.success && state.driver) {
        dispatch({ 
          type: 'SET_DRIVER', 
          payload: { ...state.driver, isOnline } 
        });
      }
    } catch (error: any) {
      console.error('Update online status error:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  // Registration actions
  const getRegistrationProgress = async () => {
    try {
      const response = await driverRegistrationApi.getRegistrationProgress();
      if (response.success && response.data) {
        const data = response.data as Driver;
        dispatch({ type: 'SET_DRIVER', payload: data });
      }
    } catch (error: any) {
      console.error('Get registration progress error:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const updatePersonalDetails = async (data: any) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await driverRegistrationApi.updatePersonalDetails(data);
      if (response.success && response.data) {
        const responseData = response.data as Driver;
        dispatch({ type: 'SET_DRIVER', payload: responseData });
      }
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateBankDetails = async (data: any) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await driverRegistrationApi.updateBankDetails(data);
      if (response.success && response.data) {
        const responseData = response.data as Driver;
        dispatch({ type: 'SET_DRIVER', payload: responseData });
      }
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateAadharDetails = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await driverRegistrationApi.updateAadharDetails();
      if (response.success && response.data) {
        const data = response.data as Driver;
        dispatch({ type: 'SET_DRIVER', payload: data });
      }
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateDrivingLicenseDetails = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await driverRegistrationApi.updateDrivingLicenseDetails();
      if (response.success && response.data) {
        const data = response.data as Driver;
        dispatch({ type: 'SET_DRIVER', payload: data });
      }
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateVehicleDetails = async (data: any) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await driverRegistrationApi.updateVehicleDetails(data);
      if (response.success && response.data) {
        const responseData = response.data as Driver;
        dispatch({ type: 'SET_DRIVER', payload: responseData });
      }
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const completeRegistration = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await driverRegistrationApi.completeRegistration();
      if (response.success && response.data) {
        const data = response.data as Driver;
        dispatch({ type: 'SET_DRIVER', payload: data });
      }
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const contextValue: DriverContextType = {
    state,
    sendOTP,
    verifyOTP,
    logout,
    getProfile,
    updateProfile,
    getDashboard,
    updateOnlineStatus,
    getRegistrationProgress,
    updatePersonalDetails,
    updateBankDetails,
    updateAadharDetails,
    updateDrivingLicenseDetails,
    updateVehicleDetails,
    completeRegistration,
    checkAuthStatus,
    clearError,
    clearAllData,
  };

  return (
    <DriverContext.Provider value={contextValue}>
      {children}
    </DriverContext.Provider>
  );
};

// Custom hook to use the context
export const useDriver = () => {
  const context = useContext(DriverContext);
  if (context === undefined) {
    throw new Error('useDriver must be used within a DriverProvider');
  }
  return context;
};
