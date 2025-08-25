import { Slot, useLocalSearchParams, usePathname } from "expo-router";
import React, { useState } from "react";
import { Button, Platform, SafeAreaView, StyleSheet, View } from "react-native";
import DriverOnboard from "../components/driver/driveronboard";
import NavBar from "../components/driver/navbar";
import AppClearButton from "../components/AppClearButton";

export default function DriverLayout() {
  const { isverified } = useLocalSearchParams();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const pathname = usePathname();
  
  const toggleView = () => {
    setShowOnboarding((prev) => !prev);
  };

  // Check if current route is profile-related
  const isProfileRoute = pathname?.includes('/profile') || 
                        pathname?.includes('/registration') ||
                        pathname?.includes('/personal') ||
                        pathname?.includes('/address') ||
                        pathname?.includes('/bank') ||
                        pathname?.includes('/aadhar') ||
                        pathname?.includes('/driving') ||
                        pathname?.includes('/vehicle') ||
                        pathname?.includes('/payment') ||
                        pathname?.includes('/notification') ||
                        pathname?.includes('/setting') ||
                        pathname?.includes('/help') ||
                        pathname?.includes('/faq') ||
                        pathname?.includes('/review');

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Dev Toggle Buttons */}
      <View style={styles.toggleButtons}>
        <Button
          title={`${showOnboarding ? "Main" : "Onboard"}`}
          onPress={toggleView}
          style={styles.onboardButton}
        />
        <AppClearButton 
          title="Clear Data"
          showConfirmation={true}
          style={styles.clearButton}
          textStyle={styles.clearButtonText}
        />
      </View>

      {showOnboarding ? (
        <DriverOnboard />
      ) : isProfileRoute ? (
        // Profile routes without bottom navigation
        <View style={styles.contentContainer}>
          <Slot />
        </View>
      ) : (
        // Other routes with bottom navigation
        <NavBar>
          <Slot />
        </NavBar>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: Platform.OS === "android" ? 30 : 0,
  },
  toggleButtons: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 1000,
    flexDirection: "row",
    gap: 10,
  },
  onboardButton: {
    marginRight: 5,
  },
  clearButton: {
    backgroundColor: '#FF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
