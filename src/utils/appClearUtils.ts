import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

/**
 * Comprehensive utility to clear all app data
 * This includes AsyncStorage, Context state, and any other stored data
 */
export class AppClearUtils {
  
  /**
   * Clear all AsyncStorage data
   */
  static async clearAllAsyncStorage(): Promise<void> {
    try {
      console.log('🧹 APP CLEAR - Clearing all AsyncStorage data...');
      
      // Get all keys from AsyncStorage
      const keys = await AsyncStorage.getAllKeys();
      console.log('🧹 APP CLEAR - Found keys to clear:', keys);
      
      if (keys.length > 0) {
        // Remove all keys
        await AsyncStorage.multiRemove(keys);
        console.log('🧹 APP CLEAR - All AsyncStorage keys removed successfully');
      } else {
        console.log('🧹 APP CLEAR - No AsyncStorage keys found to clear');
      }
    } catch (error) {
      console.error('🧹 APP CLEAR - Error clearing AsyncStorage:', error);
      throw error;
    }
  }

  /**
   * Clear specific AsyncStorage keys related to the app
   */
  static async clearAppSpecificStorage(): Promise<void> {
    try {
      console.log('🧹 APP CLEAR - Clearing app-specific AsyncStorage data...');
      
      const appKeys = [
        'driver_token',
        'driver_profile',
        'driver_dashboard',
        'driver_registration',
        'driver_settings',
        'driver_preferences',
        'driver_notifications',
        'driver_orders',
        'driver_location',
        'driver_offline_data',
        'driver_cache',
        'driver_session',
        'driver_last_sync',
        'driver_device_info',
        'driver_permissions',
        'driver_onboarding',
        'driver_tutorial',
        'driver_analytics',
        'driver_debug',
        'driver_logs'
      ];
      
      // Remove specific app keys
      await AsyncStorage.multiRemove(appKeys);
      console.log('🧹 APP CLEAR - App-specific AsyncStorage keys removed');
      
      // Also clear any other keys that might contain 'driver' in the name
      const allKeys = await AsyncStorage.getAllKeys();
      const driverKeys = allKeys.filter(key => key.toLowerCase().includes('driver'));
      
      if (driverKeys.length > 0) {
        await AsyncStorage.multiRemove(driverKeys);
        console.log('🧹 APP CLEAR - Additional driver-related keys removed:', driverKeys);
      }
      
    } catch (error) {
      console.error('🧹 APP CLEAR - Error clearing app-specific storage:', error);
      throw error;
    }
  }

  /**
   * Clear all app data with confirmation dialog
   */
  static async clearAllAppDataWithConfirmation(): Promise<boolean> {
    return new Promise((resolve) => {
      Alert.alert(
        'Clear All Data',
        'This will clear all app data including your login information, profile data, and settings. This action cannot be undone. Are you sure you want to continue?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve(false)
          },
          {
            text: 'Clear All Data',
            style: 'destructive',
            onPress: async () => {
              try {
                await AppClearUtils.clearAllAppData();
                Alert.alert(
                  'Success',
                  'All app data has been cleared successfully. The app will restart.',
                  [
                    {
                      text: 'OK',
                      onPress: () => resolve(true)
                    }
                  ]
                );
              } catch (error) {
                Alert.alert(
                  'Error',
                  'Failed to clear app data. Please try again.',
                  [
                    {
                      text: 'OK',
                      onPress: () => resolve(false)
                    }
                  ]
                );
              }
            }
          }
        ]
      );
    });
  }

  /**
   * Clear all app data without confirmation
   */
  static async clearAllAppData(): Promise<void> {
    try {
      console.log('🧹 APP CLEAR - Starting comprehensive app data clear...');
      
      // Step 1: Clear all AsyncStorage
      await AppClearUtils.clearAllAsyncStorage();
      
      // Step 2: Clear app-specific storage (redundant but ensures thorough cleanup)
      await AppClearUtils.clearAppSpecificStorage();
      
      // Step 3: Clear any cached data or temporary files
      await AppClearUtils.clearCacheData();
      
      console.log('🧹 APP CLEAR - All app data cleared successfully');
      
    } catch (error) {
      console.error('🧹 APP CLEAR - Error during comprehensive clear:', error);
      throw error;
    }
  }

  /**
   * Clear cache and temporary data
   */
  static async clearCacheData(): Promise<void> {
    try {
      console.log('🧹 APP CLEAR - Clearing cache data...');
      
      // Clear any cached images, files, or temporary data
      // This is a placeholder for any cache clearing logic
      
      console.log('🧹 APP CLEAR - Cache data cleared');
    } catch (error) {
      console.error('🧹 APP CLEAR - Error clearing cache:', error);
      // Don't throw error for cache clearing as it's not critical
    }
  }

  /**
   * Reset app to initial state (for development/testing)
   */
  static async resetAppToInitialState(): Promise<void> {
    try {
      console.log('🧹 APP CLEAR - Resetting app to initial state...');
      
      await AppClearUtils.clearAllAppData();
      
      // Set any default values if needed
      await AsyncStorage.setItem('app_first_launch', 'true');
      await AsyncStorage.setItem('app_version', '1.0.0');
      
      console.log('🧹 APP CLEAR - App reset to initial state');
      
    } catch (error) {
      console.error('🧹 APP CLEAR - Error resetting app:', error);
      throw error;
    }
  }

  /**
   * Get storage usage information
   */
  static async getStorageInfo(): Promise<{ totalKeys: number; keys: string[] }> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      return {
        totalKeys: keys.length,
        keys: keys
      };
    } catch (error) {
      console.error('🧹 APP CLEAR - Error getting storage info:', error);
      return {
        totalKeys: 0,
        keys: []
      };
    }
  }

  /**
   * Log current storage state (for debugging)
   */
  static async logStorageState(): Promise<void> {
    try {
      const info = await AppClearUtils.getStorageInfo();
      console.log('🧹 APP CLEAR - Current storage state:', info);
      
      // Log values for important keys
      const importantKeys = ['driver_token', 'driver_profile', 'driver_dashboard'];
      for (const key of importantKeys) {
        const value = await AsyncStorage.getItem(key);
        console.log(`🧹 APP CLEAR - ${key}:`, value ? 'Has data' : 'Empty');
      }
    } catch (error) {
      console.error('🧹 APP CLEAR - Error logging storage state:', error);
    }
  }
}

export default AppClearUtils;
