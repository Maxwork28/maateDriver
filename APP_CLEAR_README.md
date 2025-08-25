# App Clear Functionality

This document explains how to use the comprehensive app clear functionality that has been implemented to clear all Redux state, Context, and AsyncStorage data from the app.

## Overview

The app clear functionality provides multiple ways to clear all stored data including:
- AsyncStorage data
- React Context state
- Any cached data
- App-specific storage

## Files Created/Modified

### New Files:
1. `src/utils/appClearUtils.ts` - Core utility class for clearing data
2. `src/components/AppClearButton.tsx` - Reusable button component
3. `src/hooks/useAppClear.ts` - Custom hook for easy access
4. `APP_CLEAR_README.md` - This documentation

### Modified Files:
1. `src/context/DriverContext.tsx` - Added clearAllData method
2. `src/app/_layout.tsx` - Integrated app clear utilities

## Usage Methods

### 1. Using the Custom Hook (Recommended)

```typescript
import { useAppClear } from '../hooks/useAppClear';

const MyComponent = () => {
  const { 
    clearAllDataWithConfirmation,
    clearAllDataWithoutConfirmation,
    clearAsyncStorageOnly,
    clearContextOnly,
    resetAppToInitialState,
    getStorageInfo,
    logStorageState 
  } = useAppClear();

  const handleClearData = async () => {
    // Clear with confirmation dialog
    const confirmed = await clearAllDataWithConfirmation();
    
    // Or clear without confirmation
    // await clearAllDataWithoutConfirmation();
    
    // Or clear only specific data
    // await clearAsyncStorageOnly();
    // await clearContextOnly();
  };

  return (
    <TouchableOpacity onPress={handleClearData}>
      <Text>Clear All Data</Text>
    </TouchableOpacity>
  );
};
```

### 2. Using the Button Component

```typescript
import AppClearButton from '../components/AppClearButton';

const MyComponent = () => {
  return (
    <AppClearButton 
      title="Clear All Data"
      showConfirmation={true}
      style={{ backgroundColor: '#FF4444' }}
    />
  );
};
```

### 3. Using AppClearUtils Directly

```typescript
import { AppClearUtils } from '../utils/appClearUtils';

// Clear all data with confirmation
const confirmed = await AppClearUtils.clearAllAppDataWithConfirmation();

// Clear all data without confirmation
await AppClearUtils.clearAllAppData();

// Clear only AsyncStorage
await AppClearUtils.clearAllAsyncStorage();

// Clear app-specific storage
await AppClearUtils.clearAppSpecificStorage();

// Reset app to initial state
await AppClearUtils.resetAppToInitialState();

// Get storage information
const info = await AppClearUtils.getStorageInfo();
console.log('Total keys:', info.totalKeys);
console.log('Keys:', info.keys);

// Log current storage state
await AppClearUtils.logStorageState();
```

### 4. Using Context Method

```typescript
import { useDriver } from '../context/DriverContext';

const MyComponent = () => {
  const { clearAllData } = useDriver();

  const handleClear = async () => {
    await clearAllData(); // Clears context state and AsyncStorage
  };

  return (
    <TouchableOpacity onPress={handleClear}>
      <Text>Clear Data</Text>
    </TouchableOpacity>
  );
};
```

## Development Mode Features

In development mode (`__DEV__`), the `AppClearUtils` is made available globally for easy testing:

```javascript
// In browser console or React Native debugger
AppClearUtils.clearAllAppDataWithConfirmation();
AppClearUtils.clearAllAppData();
AppClearUtils.getStorageInfo();
AppClearUtils.logStorageState();
```

## What Gets Cleared

### AsyncStorage Keys Cleared:
- `driver_token`
- `driver_profile`
- `driver_dashboard`
- `driver_registration`
- `driver_settings`
- `driver_preferences`
- `driver_notifications`
- `driver_orders`
- `driver_location`
- `driver_offline_data`
- `driver_cache`
- `driver_session`
- `driver_last_sync`
- `driver_device_info`
- `driver_permissions`
- `driver_onboarding`
- `driver_tutorial`
- `driver_analytics`
- `driver_debug`
- `driver_logs`
- Any other keys containing 'driver' in the name

### Context State Cleared:
- `driver` (null)
- `dashboard` (null)
- `isLoading` (false)
- `isAuthenticated` (false)
- `error` (null)

## Error Handling

All clear functions include comprehensive error handling:
- Try-catch blocks for all async operations
- User-friendly error messages via Alert dialogs
- Console logging for debugging
- Graceful fallbacks when operations fail

## Best Practices

1. **Always use confirmation dialogs** in production to prevent accidental data loss
2. **Use the hook** (`useAppClear`) for the most convenient access
3. **Test thoroughly** in development before using in production
4. **Log storage state** before and after clearing for debugging
5. **Handle errors gracefully** and provide user feedback

## Example Implementation

Here's a complete example of how to add a clear data button to a settings screen:

```typescript
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAppClear } from '../hooks/useAppClear';
import AppClearButton from '../components/AppClearButton';

const SettingsScreen = () => {
  const { clearAllDataWithConfirmation, logStorageState } = useAppClear();

  const handleClearData = async () => {
    // Log current state before clearing
    await logStorageState();
    
    // Clear with confirmation
    const confirmed = await clearAllDataWithConfirmation();
    
    if (confirmed) {
      // Navigate to login or restart app
      // navigation.navigate('Login');
    }
  };

  return (
    <View style={styles.container}>
      <AppClearButton 
        title="Clear All App Data"
        showConfirmation={true}
        style={styles.clearButton}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  clearButton: {
    backgroundColor: '#FF4444',
    marginTop: 20,
  },
});

export default SettingsScreen;
```

## Troubleshooting

### Common Issues:

1. **Data not clearing completely**: Use `AppClearUtils.logStorageState()` to check what's left
2. **Context not updating**: Ensure you're using the `clearAllData` method from the context
3. **AsyncStorage errors**: Check if AsyncStorage is properly imported and configured

### Debug Commands:

```javascript
// Check current storage state
AppClearUtils.logStorageState();

// Get storage info
const info = await AppClearUtils.getStorageInfo();
console.log(info);

// Clear and verify
await AppClearUtils.clearAllAppData();
await AppClearUtils.logStorageState();
```

This comprehensive app clear functionality ensures that all app data can be completely cleared when needed, providing a clean slate for testing, debugging, or user-initiated data clearing.
