import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { AppClearUtils } from '../../utils/appClearUtils';
import { useDriver } from '../../context/DriverContext';

interface AppClearButtonProps {
  title?: string;
  style?: any;
  textStyle?: any;
  showConfirmation?: boolean;
}

/**
 * Component that provides a button to clear all app data
 * Can be used in development or for user-initiated data clearing
 */
const AppClearButton: React.FC<AppClearButtonProps> = ({
  title = "Clear All Data",
  style,
  textStyle,
  showConfirmation = true
}) => {
  const { clearAllData } = useDriver();

  const handleClearData = async () => {
    try {
      if (showConfirmation) {
        const confirmed = await AppClearUtils.clearAllAppDataWithConfirmation();
        if (confirmed) {
          // Also clear context data
          await clearAllData();
        }
      } else {
        // Clear without confirmation
        await AppClearUtils.clearAllAppData();
        await clearAllData();
        Alert.alert('Success', 'All app data has been cleared successfully.');
      }
    } catch (error) {
      console.error('Error clearing app data:', error);
      Alert.alert('Error', 'Failed to clear app data. Please try again.');
    }
  };

  return (
    <TouchableOpacity style={[styles.button, style]} onPress={handleClearData}>
      <Text style={[styles.buttonText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#FF4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default AppClearButton;
