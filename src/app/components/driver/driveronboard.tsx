import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { JSX, useState } from "react";
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import AadharVerification, {
  AadharVerificationData,
} from "./aadharverification";
import BankDetailsForm, { BankDetailsData } from "./bankdetails";
import DLVerification, { DLVerificationData } from "./dlverification";
import PersonalDetailsForm, { PersonalDetailsData } from "./personaldriverinfo";
import VehicleVerification, {
  VehicleVerificationData,
} from "./vehicleverification";
export const validatePersonalData = (data: PersonalDetailsData): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!data.firstName.trim()) {
    Alert.alert("Error", "Please enter your first name");
    return false;
  }

  if (!data.lastName.trim()) {
    Alert.alert("Error", "Please enter your last name");
    return false;
  }

  if (!emailRegex.test(data.email)) {
    Alert.alert("Error", "Please enter a valid email address");
    return false;
  }

  if (!data.phoneNumber || data.phoneNumber.length < 10) {
    Alert.alert("Error", "Please enter a valid phone number");
    return false;
  }

  if (!data.state.trim()) {
    Alert.alert("Error", "Please select a state");
    return false;
  }

  if (!data.city.trim()) {
    Alert.alert("Error", "Please select a city");
    return false;
  }

  if (!data.pinCode || data.pinCode.length !== 6) {
    Alert.alert("Error", "Please enter a valid 6-digit PIN code");
    return false;
  }

  if (!data.address.trim()) {
    Alert.alert("Error", "Please enter your address");
    return false;
  }

  return true;
};

export const validateBankData = (data: BankDetailsData): boolean => {
  if (!data.bankName.trim()) {
    Alert.alert("Error", "Please select a bank name");
    return false;
  }

  if (!data.accountNumber.trim()) {
    Alert.alert("Error", "Please enter your account number");
    return false;
  }

  if (!data.ifscCode.trim()) {
    Alert.alert("Error", "Please enter IFSC code");
    return false;
  }

  // Basic IFSC code validation (should be 11 characters)
  // if (data.ifscCode.length !== 11) {
  //   Alert.alert("Error", "IFSC code should be 11 characters long");
  //   return false;
  // }

  if (!data.branch.trim()) {
    Alert.alert("Error", "Please select a branch");
    return false;
  }

  if (!data.passBook) {
    Alert.alert("Error", "Please upload your pass book");
    return false;
  }

  if (!data.panCard) {
    Alert.alert("Error", "Please upload your PAN card");
    return false;
  }

  return true;
};
export const validateAadharData = (data: AadharVerificationData): boolean => {
  // Validate Aadhar number
  const cleanAadhar = data.aadharNumber.replace(/\s/g, "");
  const aadharRegex = /^[0-9]{12}$/;

  if (!aadharRegex.test(cleanAadhar)) {
    Alert.alert("Error", "Please enter a valid 12-digit Aadhar number");
    return false;
  }

  // Validate full name
  if (!data.fullName.trim()) {
    Alert.alert("Error", "Please enter your full name as per Aadhar");
    return false;
  }

  // Validate date of birth
  const dobRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
  if (!dobRegex.test(data.dateOfBirth)) {
    Alert.alert(
      "Error",
      "Please enter a valid date of birth in DD/MM/YYYY format"
    );
    return false;
  }

  // Validate age (should be at least 18)
  const [day, month, year] = data.dateOfBirth.split("/").map(Number);
  const birthDate = new Date(year, month - 1, day);
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    age < 18 ||
    (age === 18 && monthDiff < 0) ||
    (age === 18 && monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    Alert.alert(
      "Error",
      "You must be at least 18 years old to register as a driver"
    );
    return false;
  }

  // Validate gender
  if (!data.gender) {
    Alert.alert("Error", "Please select your gender");
    return false;
  }

  // Validate address
  if (!data.address.trim()) {
    Alert.alert("Error", "Please enter your address as per Aadhar");
    return false;
  }

  // Validate Aadhar front document
  if (
    !data.aadharFront ||
    data.aadharFront.canceled ||
    !data.aadharFront.assets ||
    data.aadharFront.assets.length === 0
  ) {
    Alert.alert("Error", "Please upload the front image of your Aadhar card");
    return false;
  }

  // Validate Aadhar back document
  if (
    !data.aadharBack ||
    data.aadharBack.canceled ||
    !data.aadharBack.assets ||
    data.aadharBack.assets.length === 0
  ) {
    Alert.alert("Error", "Please upload the back image of your Aadhar card");
    return false;
  }

  return true;
};
export const validateDLData = (data: DLVerificationData): boolean => {
  // const cleanDL = data.dlNumber.replace(/\s/g, '');
  // const dlRegex = /^[A-Z]{2}[0-9]{2}[0-9]{11}$/;

  // if (!dlRegex.test(cleanDL)) {
  //   Alert.alert('Error', 'Please enter a valid DL number (Format: XX00 00000000000)');
  //   return false;
  // }

  // Validate full name
  if (!data.fullName.trim()) {
    Alert.alert("Error", "Please enter your full name as per DL");
    return false;
  }

  // Validate date of issue
  const issueRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
  if (!issueRegex.test(data.dateOfIssue)) {
    Alert.alert(
      "Error",
      "Please enter a valid date of issue in DD/MM/YYYY format"
    );
    return false;
  }

  // Validate date of expiry
  const expiryRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
  if (!expiryRegex.test(data.dateOfExpiry)) {
    Alert.alert(
      "Error",
      "Please enter a valid date of expiry in DD/MM/YYYY format"
    );
    return false;
  }

  // Check if DL is not expired
  const [expDay, expMonth, expYear] = data.dateOfExpiry.split("/").map(Number);
  const expiryDate = new Date(expYear, expMonth - 1, expDay);
  const today = new Date();

  if (expiryDate < today) {
    Alert.alert(
      "Error",
      "Your driving license has expired. Please renew it before proceeding."
    );
    return false;
  }

  // Validate issuing authority
  if (!data.issuingAuthority.trim()) {
    Alert.alert("Error", "Please enter the issuing authority");
    return false;
  }

  // Validate address
  if (!data.address.trim()) {
    Alert.alert("Error", "Please enter your address as per DL");
    return false;
  }

  // Validate DL front document
  if (
    !data.dlFront ||
    data.dlFront.canceled ||
    !data.dlFront.assets ||
    data.dlFront.assets.length === 0
  ) {
    Alert.alert(
      "Error",
      "Please upload the front image of your driving license"
    );
    return false;
  }

  // Validate DL back document
  if (
    !data.dlBack ||
    data.dlBack.canceled ||
    !data.dlBack.assets ||
    data.dlBack.assets.length === 0
  ) {
    Alert.alert(
      "Error",
      "Please upload the back image of your driving license"
    );
    return false;
  }

  return true;
};
const DriverOnboard = () => {
  const router = useRouter();
  const [personalData, setPersonalData] = useState<PersonalDetailsData | null>(
    null
  );
  const [bankData, setBankData] = useState<BankDetailsData | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [aadharData, setAadharData] = useState<AadharVerificationData | null>(
    null
  );
  const [dlData, setDlData] = useState<DLVerificationData | null>(null);
  const [vehicleData, setVehicleData] =
    useState<VehicleVerificationData | null>(null);
  const handleVehicleDataChange = (data: VehicleVerificationData): void => {
    setVehicleData(data);
  };
  const handleDLDataChange = (data: DLVerificationData): void => {
    setDlData(data);
  };
  const handleAadharDataChange = (data: AadharVerificationData): void => {
    setAadharData(data);
  };

  const handlePersonalDataChange = (data: PersonalDetailsData): void => {
    setPersonalData(data);
  };

  const handleBankDataChange = (data: BankDetailsData): void => {
    setBankData(data);
  };

  const handleContinue = (): void => {
    if (currentStep === 1) {
      if (!personalData) {
        Alert.alert("Error", "Please fill in all required fields");
        return;
      }

      if (validatePersonalData(personalData)) {
        setCurrentStep(2);
        console.log("Moving to step 2, Personal Data:", personalData);
      }
    } else if (currentStep === 2) {
      if (!bankData) {
        Alert.alert("Error", "Please fill in all required fields");
        console.log("Bank data is null or undefined");
        return;
      }
      if (validateBankData(bankData)) {
        setCurrentStep(3);
        console.log("Validation passed, Bank Data:", bankData);
        console.log("Complete Data:", { personalData, bankData });
      } else {
        console.log("Bank data validation failed");
      }
    } else if (currentStep === 3) {
      if (!aadharData) {
        Alert.alert("Error", "Please fill in all required fields");
        return;
      }
      if (validateAadharData(aadharData)) {
        setCurrentStep(4); // Move to completion step
        console.log("All data validated successfully:", {
          personalData,
          bankData,
          aadharData,
        });
      }
    } else if (currentStep === 4) {
      if (!dlData) {
        Alert.alert("Error", "Please fill in all required fields");
        return;
      }
      if (validateDLData(dlData)) {
        setCurrentStep(5);
        console.log("All data validated successfully:", {
          personalData,
          bankData,
          aadharData,
          dlData,
        });
      }
    } else if (currentStep === 5) {
      if (!vehicleData) {
        Alert.alert("Error", "Please fill in all required fields");
        return;
      }
      console.log("All data validated successfully:", {
        personalData,
        bankData,
        aadharData,
        dlData,
        vehicleData,
      });
      router.push('/(driver)?isverified=true');
    }
  };

  const handleBack = (): void => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderCurrentStep = (): JSX.Element => {
    switch (currentStep) {
      case 1:
        return (
          <PersonalDetailsForm
            onDataChange={handlePersonalDataChange}
            initialData={personalData || undefined}
          />
        );
      case 2:
        return (
          <BankDetailsForm
            onDataChange={handleBankDataChange}
            initialData={bankData || undefined}
          />
        );
      case 3:
        return (
          <AadharVerification
            onDataChange={handleAadharDataChange}
            initialData={aadharData || undefined}
          />
        );
      case 4:
        return (
          <DLVerification
            onDataChange={handleDLDataChange}
            initialData={dlData || undefined}
          />
        );
      case 5:
        return (
          <VehicleVerification
            onDataChange={handleVehicleDataChange}
            initialData={vehicleData || undefined}
          />
        );
      default:
        return (
          <PersonalDetailsForm
            onDataChange={handlePersonalDataChange}
            initialData={personalData || undefined}
          />
        );
    }
  };

  const getStepTitle = (): string => {
    switch (currentStep) {
      case 1:
        return "Personal Details";
      case 2:
        return "Bank Details";
      case 3:
        return "Aadhar Verification";
      case 4:
        return "DL Verification";
      case 5:
        return "Vehicle Verification";
      default:
        return "Personal Details";
    }
  };

  const showBackButton = currentStep > 1 && currentStep < 6;
  const showContinueButton = currentStep < 6;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {showBackButton && (
          <TouchableOpacity
            style={styles.headerBackButton}
            onPress={handleBack}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={24}
              color="#FF5722"
            />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>{getStepTitle()}</Text>
        <View style={styles.stepIndicator}>
          <Text style={styles.stepText}>{currentStep}/5</Text>
        </View>
      </View>

      <View style={styles.content}>{renderCurrentStep()}</View>

      {showContinueButton && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
          >
            <Text style={styles.continueText}>Continue</Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  headerBackButton: {
    marginRight: 16,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: "#FF5722",
    textAlign: "center",
  },
  stepIndicator: {
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  stepText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  content: {
    flex: 1,
  },
  bottomContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  continueButton: {
    backgroundColor: "#FF5722",
    borderRadius: 8,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  continueText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginRight: 8,
  },
  completedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  completedTitle: {
    fontSize: 24,
    fontWeight: "600",
    color: "#333",
    marginTop: 20,
    marginBottom: 16,
  },
  completedDescription: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 24,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  backButtonText: {
    color: "#FF5722",
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 8,
  },
});

export default DriverOnboard;
