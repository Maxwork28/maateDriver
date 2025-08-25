// app/_layout.tsx
import { Slot, Stack } from "expo-router";
import { PaperProvider } from "react-native-paper";
import { DriverProvider } from "../context/DriverContext";
import { useEffect } from "react";
import { AppClearUtils } from "../utils/appClearUtils";

export default function RootLayout() {
  // Initialize app clear utilities on app start
  useEffect(() => {
    // Log current storage state for debugging
    AppClearUtils.logStorageState();
    
    // Make AppClearUtils available globally for development/testing
    if (__DEV__) {
      (global as any).AppClearUtils = AppClearUtils;
      console.log('🧹 APP CLEAR - AppClearUtils available globally in development mode');
      console.log('🧹 APP CLEAR - Usage: AppClearUtils.clearAllAppDataWithConfirmation()');
    }
  }, []);

  return (
    <PaperProvider>
      <DriverProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Slot />
        </Stack>
      </DriverProvider>
    </PaperProvider>
  );
}
