import { useCallback } from 'react';
import { Alert } from 'react-native';
import { AppClearUtils } from '../utils/appClearUtils';
import { useDriver } from '../context/DriverContext';

/**
 * Custom hook that provides app clear functionality
 * Can be used in any component to clear app data
 */
export const useAppClear = () => {
  const { clearAllData } = useDriver();

  /**
   * Clear all app data with confirmation dialog
   */
  const clearAllDataWithConfirmation = useCallback(async (): Promise<boolean> => {
    try {
      const confirmed = await AppClearUtils.clearAllAppDataWithConfirmation();
      if (confirmed) {
        await clearAllData();
      }
      return confirmed;
    } catch (error) {
      console.error('Error clearing app data with confirmation:', error);
      Alert.alert('Error', 'Failed to clear app data. Please try again.');
      return false;
    }
  }, [clearAllData]);

  /**
   * Clear all app data without confirmation
   */
  const clearAllDataWithoutConfirmation = useCallback(async (): Promise<void> => {
    try {
      await AppClearUtils.clearAllAppData();
      await clearAllData();
      Alert.alert('Success', 'All app data has been cleared successfully.');
    } catch (error) {
      console.error('Error clearing app data without confirmation:', error);
      Alert.alert('Error', 'Failed to clear app data. Please try again.');
    }
  }, [clearAllData]);

  /**
   * Clear only AsyncStorage data
   */
  const clearAsyncStorageOnly = useCallback(async (): Promise<void> => {
    try {
      await AppClearUtils.clearAllAsyncStorage();
      Alert.alert('Success', 'AsyncStorage data has been cleared successfully.');
    } catch (error) {
      console.error('Error clearing AsyncStorage:', error);
      Alert.alert('Error', 'Failed to clear AsyncStorage data. Please try again.');
    }
  }, []);

  /**
   * Clear only context state
   */
  const clearContextOnly = useCallback(async (): Promise<void> => {
    try {
      await clearAllData();
      Alert.alert('Success', 'Context data has been cleared successfully.');
    } catch (error) {
      console.error('Error clearing context data:', error);
      Alert.alert('Error', 'Failed to clear context data. Please try again.');
    }
  }, [clearAllData]);

  /**
   * Reset app to initial state
   */
  const resetAppToInitialState = useCallback(async (): Promise<void> => {
    try {
      await AppClearUtils.resetAppToInitialState();
      await clearAllData();
      Alert.alert('Success', 'App has been reset to initial state successfully.');
    } catch (error) {
      console.error('Error resetting app:', error);
      Alert.alert('Error', 'Failed to reset app. Please try again.');
    }
  }, [clearAllData]);

  /**
   * Get storage information
   */
  const getStorageInfo = useCallback(async () => {
    try {
      return await AppClearUtils.getStorageInfo();
    } catch (error) {
      console.error('Error getting storage info:', error);
      return { totalKeys: 0, keys: [] };
    }
  }, []);

  /**
   * Log current storage state
   */
  const logStorageState = useCallback(async (): Promise<void> => {
    try {
      await AppClearUtils.logStorageState();
    } catch (error) {
      console.error('Error logging storage state:', error);
    }
  }, []);

  return {
    clearAllDataWithConfirmation,
    clearAllDataWithoutConfirmation,
    clearAsyncStorageOnly,
    clearContextOnly,
    resetAppToInitialState,
    getStorageInfo,
    logStorageState,
    // Direct access to AppClearUtils for advanced usage
    AppClearUtils
  };
};

export default useAppClear;
