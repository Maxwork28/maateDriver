import { Stack, useLocalSearchParams } from "expo-router";
import OtpScreen from "../components/common/otp-screen";

const OTP = () => {
  const { mobile, isNewUser } = useLocalSearchParams();
  console.log(mobile, "mobileno");
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <OtpScreen 
        mobile={mobile as string} 
        isNewUser={isNewUser === 'true'}
      />
    </>
  );
};

export default OTP;
