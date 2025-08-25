import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  TextInput as RNTextInput,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Appbar, Button, IconButton, Text, HelperText } from "react-native-paper";
import { useDriver } from "../../../../src/context/DriverContext";

type Props = {
  mobile: string;
  isNewUser?: boolean;
};

const OtpScreen = ({ mobile, isNewUser = false }: Props) => {
  console.log('📱 OTP SCREEN - Component initialized with props:', { mobile, isNewUser });
  
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const inputs = useRef<RNTextInput[]>([]);
  const router = useRouter();
  const { verifyOTP, sendOTP, state } = useDriver();
  
  console.log('📱 OTP SCREEN - Initial state:', { 
    otp, 
    timer, 
    isLoading, 
    driverState: {
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
      error: state.error,
      driver: state.driver ? {
        id: state.driver.id,
        phone: state.driver.phone,
        isRegistrationComplete: state.driver.isRegistrationComplete,
        isApproved: state.driver.isApproved,
        registrationStep: state.driver.registrationStep
      } : null
    }
  });
  
  const maskedMobile = mobile ? `*****${mobile.slice(-4)}` : "your number";
  console.log('📱 OTP SCREEN - Masked mobile:', maskedMobile);

  useEffect(() => {
    console.log('📱 OTP SCREEN - Component mounted');
    return () => {
      console.log('📱 OTP SCREEN - Component unmounting');
    };
  }, []);

  useEffect(() => {
    console.log('📱 OTP SCREEN - Timer effect triggered, timer value:', timer);
    if (timer === 0) {
      console.log('📱 OTP SCREEN - Timer reached zero');
      return;
    }
    const interval = setInterval(() => {
      setTimer((t) => {
        const newTimer = t - 1;
        console.log('📱 OTP SCREEN - Timer tick:', newTimer);
        return newTimer;
      });
    }, 1000);
    return () => {
      console.log('📱 OTP SCREEN - Clearing timer interval');
      clearInterval(interval);
    };
  }, []); // Remove timer dependency to prevent infinite loop

  const handleChange = (text: string, index: number) => {
    console.log('📱 OTP SCREEN - handleChange called:', { text, index, currentOtp: otp });
    
    if (/^[0-9]$/.test(text) || text === "") {
      const newOtp = [...otp];
      newOtp[index] = text;
      console.log('📱 OTP SCREEN - Updating OTP array:', { oldOtp: otp, newOtp });
      setOtp(newOtp);
      
      if (text !== "" && index < 5) {
        console.log('📱 OTP SCREEN - Moving focus to next input:', index + 1);
        inputs.current[index + 1].focus();
      }
    } else {
      console.log('📱 OTP SCREEN - Invalid input rejected:', text);
    }
  };

  const handleResend = async () => {
    console.log('📱 OTP SCREEN - handleResend called:', { timer, isLoading });
    
    if (timer === 0) {
      try {
        console.log('📱 OTP SCREEN - Starting resend OTP process');
        setIsLoading(true);
        console.log('📱 OTP SCREEN - Calling sendOTP with mobile:', mobile);
        await sendOTP(mobile);
        console.log('📱 OTP SCREEN - sendOTP successful, resetting OTP and timer');
        setOtp(["", "", "", "", "", ""]);
        setTimer(60);
      } catch (error) {
        console.error('📱 OTP SCREEN - Resend OTP error:', error);
      } finally {
        console.log('📱 OTP SCREEN - Resend process completed, setting loading to false');
        setIsLoading(false);
      }
    } else {
      console.log('📱 OTP SCREEN - Resend blocked, timer not zero:', timer);
    }
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join("");
    console.log('📱 OTP SCREEN - handleVerifyOTP called:', { 
      otpArray: otp, 
      otpString, 
      otpLength: otpString.length,
      isLoading 
    });
    
    if (otpString.length !== 6) {
      console.log('📱 OTP SCREEN - OTP verification blocked, invalid length:', otpString.length);
      return;
    }

    try {
      console.log('📱 OTP SCREEN - Starting OTP verification process');
      setIsLoading(true);
      console.log('📱 OTP SCREEN - Calling verifyOTP with:', { mobile, otpString });
      const result = await verifyOTP(mobile, otpString);
      console.log('📱 OTP SCREEN - verifyOTP result:', result);
      
      if (result.success) {
        console.log('📱 OTP SCREEN - OTP verification successful');
        console.log('📱 OTP SCREEN - Checking driver status:', {
          isApproved: state.driver?.isApproved,
          isRegistrationComplete: state.driver?.isRegistrationComplete,
          driver: state.driver ? {
            id: state.driver.id,
            phone: state.driver.phone,
            registrationStep: state.driver.registrationStep,
            isApproved: state.driver.isApproved
          } : null
        });
        
        // Check if driver is not approved and registration is incomplete
        if (!state.driver?.isApproved && !state.driver?.isRegistrationComplete) {
          console.log('📱 OTP SCREEN - Driver not approved and registration incomplete, navigating to registration');
          // Driver not approved and registration incomplete, go to registration form
          router.push("/(driver)/registration" as any);
        } else {
          console.log('📱 OTP SCREEN - Driver approved or registration complete, navigating to dashboard');
          // Driver approved or registration complete, go to dashboard
          router.push("/(driver)" as any);
        }
      } else {
        console.log('📱 OTP SCREEN - OTP verification failed:', result);
      }
    } catch (error: any) {
      console.error('📱 OTP SCREEN - Verify OTP error:', error);
    } finally {
      console.log('📱 OTP SCREEN - OTP verification process completed, setting loading to false');
      setIsLoading(false);
    }
  };

  const otpString = otp.join("");
  const isOtpComplete = otpString.length === 6;
  
  console.log('📱 OTP SCREEN - Render state:', { 
    otpString, 
    isOtpComplete, 
    timer, 
    isLoading,
    stateError: state.error 
  });

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <Appbar.Header style={{ backgroundColor: "#fff", elevation: 0 }}>
        <Appbar.BackAction
          onPress={() => {
            console.log('📱 OTP SCREEN - Back button pressed, navigating to auth');
            router.push("/(auth)" as any);
          }}
          color="#FA4A0C"
        />
        <Appbar.Content
          title="Verification"
          titleStyle={{ color: "#FA4A0C" }}
        />
      </Appbar.Header>

      <View style={styles.content}>
        <Text style={styles.otpInfo}>Code has been sent to {maskedMobile}</Text>
        
        {isNewUser && (
          <Text style={styles.newUserText}>
            Welcome! This is your first time. Please complete your profile after verification.
          </Text>
        )}

        <View style={styles.otpInputs}>
          {otp.map((digit, index) => (
            <RNTextInput
              key={index}
              ref={(ref: any) => {
                inputs.current[index] = ref!;
                console.log('📱 OTP SCREEN - Input ref set for index:', index);
              }}
              style={styles.otpBox}
              value={digit}
              keyboardType="numeric"
              maxLength={1}
              onChangeText={(text) => handleChange(text, index)}
              placeholder=""
              textAlign="center"
              selectionColor="#FA4A0C"
            />
          ))}
        </View>

        {/* Error Message */}
        {state.error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{state.error}</Text>
          </View>
        )}

        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>Didn&apos;t receive code?</Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <IconButton icon="clock-outline" size={16} disabled />
            <Text style={styles.timerCountdown}>
              00 : {timer.toString().padStart(2, "0")}
            </Text>
          </View>
          <TouchableOpacity 
            onPress={() => {
              console.log('📱 OTP SCREEN - Resend button pressed');
              handleResend();
            }} 
            disabled={timer > 0 || isLoading}
          >
            <Text
              style={[
                styles.resendText,
                { color: timer === 0 && !isLoading ? "#FA4A0C" : "#CCCCCC" },
              ]}
            >
              {isLoading ? "Sending..." : "Resend"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            buttonColor="#FA4A0C"
            contentStyle={styles.verifyButton}
            labelStyle={styles.verifyButtonLabel}
            onPress={() => {
              console.log('📱 OTP SCREEN - Verify button pressed');
              handleVerifyOTP();
            }}
            disabled={!isOtpComplete || isLoading}
            style={[
              styles.verifyButtonStyle,
              (!isOtpComplete || isLoading) && styles.disabledButton,
            ]}
          >
            {isLoading ? "Verifying..." : "Verify OTP"}
          </Button>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            Use OTP: <Text style={styles.otpCode}>123456</Text> for testing
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  otpInfo: {
    fontSize: 18,
    color: "#333333",
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "500",
  },
  newUserText: {
    fontSize: 14,
    color: "#FA4A0C",
    textAlign: "center",
    marginBottom: 30,
    backgroundColor: "#FFF5F5",
    padding: 12,
    borderRadius: 8,
  },
  otpInputs: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  otpBox: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    fontSize: 20,
    fontWeight: "600",
    color: "#333333",
    backgroundColor: "#FFFFFF",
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
    textAlign: "center",
  },
  timerContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  timerText: {
    fontSize: 16,
    color: "#666666",
    marginBottom: 10,
  },
  timerCountdown: {
    fontSize: 14,
    color: "#999999",
    marginLeft: 5,
  },
  resendText: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 10,
  },
  buttonContainer: {
    marginBottom: 30,
  },
  verifyButton: {
    paddingVertical: 12,
    borderRadius: 25,
  },
  verifyButtonStyle: {
    borderRadius: 25,
    elevation: 0,
  },
  disabledButton: {
    backgroundColor: "#CCCCCC",
  },
  verifyButtonLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  infoContainer: {
    alignItems: "center",
  },
  infoText: {
    fontSize: 14,
    color: "#999999",
    textAlign: "center",
  },
  otpCode: {
    fontWeight: "bold",
    color: "#FA4A0C",
  },
});

export default OtpScreen;
