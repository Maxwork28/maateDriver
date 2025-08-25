import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useDriver } from "../context/DriverContext";

export default function Index() {
  const router = useRouter();
  const { state } = useDriver();

  useEffect(() => {
    // Add a small delay to ensure the layout is fully mounted
    const timer = setTimeout(() => {
      // Check authentication status and redirect accordingly
      if (state.isLoading) {
        // Still loading, wait
        return;
      }

      if (state.isAuthenticated) {
        // User is authenticated, go to driver dashboard
        router.replace("/(driver)" as any);
      } else {
        // User is not authenticated, go to auth screen
        router.replace("/(auth)" as any);
      }
    }, 200);
    
    return () => clearTimeout(timer);
  }, [state.isAuthenticated, state.isLoading, router]);

  // Show loading screen while checking auth status
  return (
    <View style={{ 
      flex: 1, 
      justifyContent: 'center', 
      alignItems: 'center',
      backgroundColor: '#FFFFFF'
    }}>
      <ActivityIndicator size="large" color="#FA4A0C" />
    </View>
  );
}
