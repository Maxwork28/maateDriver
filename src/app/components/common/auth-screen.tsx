import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Button, Text, TextInput, TouchableRipple, HelperText } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Blankscreen from "./blank-screen";
import { useDriver } from "../../../context/DriverContext";

const AuthScreen = () => {
  const [mobileNumber, setMobileNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { sendOTP, state } = useDriver();

  const handleSkip = () => console.log("Skip pressed");

  const handleSendOTP = async () => {
    if (!mobileNumber || mobileNumber.length !== 10) {
      return;
    }

    try {
      setIsLoading(true);
      const result = await sendOTP(mobileNumber);
      
      if (result.success) {
        router.push({
          pathname: "/(auth)/otp",
          params: { 
            mobile: mobileNumber,
            isNewUser: result.isNewUser 
          },
        });
      }
    } catch (error: any) {
      console.error('Send OTP error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isPhoneValid = mobileNumber.length === 10;

  return (
    <>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoidingView}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Header */}
              <View style={styles.header}>
                <TouchableRipple onPress={handleSkip} borderless>
                  <View style={styles.skipButton}>
                    <Text style={styles.skipText}>Skip ›</Text>
                  </View>
                </TouchableRipple>
              </View>

              {/* Logo Container */}
              <View style={styles.logoContainer}>
                <Blankscreen primaryColor="#FA4A0C" backgroundColor="none" />
              </View>

              {/* Title */}
              <View style={styles.titleContainer}>
                <Text style={styles.title}>Driver Login</Text>
                <Text style={styles.subtitle}>Enter your phone number to continue</Text>
              </View>

              {/* Form */}
              <View style={styles.formContainer}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <TextInput
                    mode="flat"
                    value={mobileNumber}
                    onChangeText={setMobileNumber}
                    placeholder="Enter 10-digit phone number"
                    underlineColor="#E5E5E5"
                    activeUnderlineColor="#FA4A0C"
                    style={styles.textInput}
                    contentStyle={styles.textInputContent}
                    keyboardType="phone-pad"
                    maxLength={10}
                    theme={{
                      colors: {
                        primary: "#FA4A0C",
                        placeholder: "#9A9A9D",
                      },
                    }}
                  />
                  <HelperText type="info" visible={mobileNumber.length > 0 && !isPhoneValid}>
                    Please enter a valid 10-digit phone number
                  </HelperText>
                </View>

                {/* Error Message */}
                {state.error && (
                  <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{state.error}</Text>
                  </View>
                )}

                {/* Login Button */}
                <TouchableRipple
                  onPress={handleSendOTP}
                  disabled={!isPhoneValid || isLoading}
                  style={[
                    styles.loginButton,
                    (!isPhoneValid || isLoading) && styles.disabledButton,
                  ]}
                >
                  <View style={styles.loginButtonContent}>
                    <Text style={styles.loginButtonText}>
                      {isLoading ? "Sending OTP..." : "Send OTP"}
                    </Text>
                  </View>
                </TouchableRipple>

                {/* Info Text */}
                <View style={styles.infoContainer}>
                  <Text style={styles.infoText}>
                    By continuing, you agree to our Terms of Service and Privacy Policy
                  </Text>
                </View>
              </View>
            </ScrollView>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingTop: 10,
  },
  skipButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  skipText: {
    color: "#9A9A9D",
    fontSize: 16,
    fontWeight: "400",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 40,
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#9A9A9D",
    textAlign: "center",
  },
  formContainer: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: "transparent",
    fontSize: 16,
  },
  textInputContent: {
    paddingVertical: 12,
  },
  errorContainer: {
    backgroundColor: "#FFE5E5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: "#D32F2F",
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: "#FA4A0C",
    borderRadius: 25,
    marginBottom: 20,
  },
  disabledButton: {
    backgroundColor: "#CCCCCC",
  },
  loginButtonContent: {
    paddingVertical: 15,
    alignItems: "center",
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  infoContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  infoText: {
    color: "#9A9A9D",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});

export default AuthScreen;
