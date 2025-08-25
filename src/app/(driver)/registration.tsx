import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Button, Text } from "react-native-paper";
import { useRouter } from "expo-router";
import PersonalDetailsForm, { PersonalDetailsData } from "../components/driver/personaldriverinfo";
import BankDetailsForm, { BankDetailsData } from "../components/driver/bankdetails";
import AadharVerification, { AadharVerificationData } from "../components/driver/aadharverification";
import DLVerification, { DLVerificationData } from "../components/driver/dlverification";
import VehicleVerification, { VehicleVerificationData } from "../components/driver/vehicleverification";
import { useDriver } from "../../context/DriverContext";

export default function DriverRegistration() {
   
  const router = useRouter();
  const { updatePersonalDetails, updateBankDetails, updateAadharDetails, updateDrivingLicenseDetails, updateVehicleDetails, completeRegistration, state } = useDriver();
  
 
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    personal: {} as PersonalDetailsData,
    bank: {} as BankDetailsData,
    aadhar: {} as AadharVerificationData,
    dl: {} as DLVerificationData,
    vehicle: {} as VehicleVerificationData,
  });

  // Initialize current step based on driver's registration progress
  useEffect(() => {
    if (state.driver?.registrationStep) {
      setCurrentStep(state.driver.registrationStep);
    }
  }, [state.driver?.registrationStep]);

  const handlePersonalDataChange = (data: PersonalDetailsData) => {
    setFormData(prev => ({ ...prev, personal: data }));
  };

  const handleBankDataChange = (data: BankDetailsData) => {
    setFormData(prev => ({ ...prev, bank: data }));
  };

  const handleAadharDataChange = (data: AadharVerificationData) => {
    setFormData(prev => ({ ...prev, aadhar: data }));
  };

  const handleDLDataChange = (data: DLVerificationData) => {
    setFormData(prev => ({ ...prev, dl: data }));
  };

  const handleVehicleDataChange = (data: VehicleVerificationData) => {
    setFormData(prev => ({ ...prev, vehicle: data }));
  };

  const handlePersonalSubmit = async (success: boolean, message: string) => {
    console.log('📱 DRIVER REGISTRATION - Personal details submitted:', { success, message });
    
    if (success) {
      try {
        await updatePersonalDetails({
          firstName: formData.personal.firstName,
          lastName: formData.personal.lastName,
          email: formData.personal.email,
          state: formData.personal.state,
          city: formData.personal.city,
          pincode: formData.personal.pinCode,
          address: formData.personal.address,
        });
        
        console.log('📱 DRIVER REGISTRATION - Moving to step 2 (Bank Details)');
        setCurrentStep(2);
      } catch (error: any) {
        console.error('📱 DRIVER REGISTRATION - Error updating personal details:', error);
        Alert.alert("Error", "Failed to update personal details");
      }
    }
  };

  const handleBankSubmit = async (success: boolean, message: string) => {
    console.log('📱 DRIVER REGISTRATION - Bank details submitted:', { success, message });
    
    if (success) {
      try {
        await updateBankDetails({
          bankName: formData.bank.bankName,
          accountNumber: formData.bank.accountNumber,
          ifscCode: formData.bank.ifscCode,
          branch: formData.bank.branch,
        });
        
        console.log('📱 DRIVER REGISTRATION - Moving to step 3 (Aadhar Verification)');
        setCurrentStep(3);
      } catch (error: any) {
        console.error('📱 DRIVER REGISTRATION - Error updating bank details:', error);
        Alert.alert("Error", "Failed to update bank details");
      }
    }
  };

  const handleAadharSubmit = async (success: boolean, message: string) => {
    console.log('📱 DRIVER REGISTRATION - Aadhar verification submitted:', { success, message });
    
    if (success) {
      try {
        await updateAadharDetails();
        
        console.log('📱 DRIVER REGISTRATION - Moving to step 4 (Driving License)');
        setCurrentStep(4);
      } catch (error: any) {
        console.error('📱 DRIVER REGISTRATION - Error updating aadhar details:', error);
        Alert.alert("Error", "Failed to update aadhar details");
      }
    }
  };

  const handleDLSubmit = async (success: boolean, message: string) => {
    console.log('📱 DRIVER REGISTRATION - Driving license submitted:', { success, message });
    
    if (success) {
      try {
        await updateDrivingLicenseDetails();
        
        console.log('📱 DRIVER REGISTRATION - Moving to step 5 (Vehicle Details)');
        setCurrentStep(5);
      } catch (error: any) {
        console.error('📱 DRIVER REGISTRATION - Error updating driving license:', error);
        Alert.alert("Error", "Failed to update driving license");
      }
    }
  };

  const handleVehicleSubmit = async (success: boolean, message: string) => {
    console.log('📱 DRIVER REGISTRATION - Vehicle details submitted:', { success, message });
    
    if (success) {
      try {
        await updateVehicleDetails({
          vehicleNumber: formData.vehicle.vehicleNumber,
        });
        
        console.log('📱 DRIVER REGISTRATION - Completing registration');
        await completeRegistration();
        
        console.log('📱 DRIVER REGISTRATION - Registration complete, navigating to dashboard');
        router.push("/(driver)" as any);
      } catch (error: any) {
        console.error('📱 DRIVER REGISTRATION - Error completing registration:', error);
        Alert.alert("Error", "Failed to complete registration");
      }
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <PersonalDetailsForm
            onDataChange={handlePersonalDataChange}
            initialData={formData.personal}
            onSubmit={handlePersonalSubmit}
          />
        );
      case 2:
        return (
          <BankDetailsForm
            onDataChange={handleBankDataChange}
            initialData={formData.bank}
            onSubmit={handleBankSubmit}
          />
        );
      case 3:
        return (
          <AadharVerification
            onDataChange={handleAadharDataChange}
            initialData={formData.aadhar}
            onSubmit={handleAadharSubmit}
          />
        );
      case 4:
        return (
          <DLVerification
            onDataChange={handleDLDataChange}
            initialData={formData.dl}
            onSubmit={handleDLSubmit}
          />
        );
      case 5:
        return (
          <VehicleVerification
            onDataChange={handleVehicleDataChange}
            initialData={formData.vehicle}
            onSubmit={handleVehicleSubmit}
          />
        );
      default:
        return (
          <View style={styles.centerContainer}>
            <Text style={styles.centerText}>Invalid step</Text>
          </View>
        );
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return "Personal Details";
      case 2: return "Bank Details";
      case 3: return "Aadhar Verification";
      case 4: return "Driving License";
      case 5: return "Vehicle Details";
      default: return "Registration";
    }
  };

  const getStepSubtitle = () => {
    switch (currentStep) {
      case 1: return "Please provide your personal information";
      case 2: return "Please provide your bank account details";
      case 3: return "Please verify your Aadhar card details";
      case 4: return "Please verify your driving license";
      case 5: return "Please provide your vehicle details";
      default: return "Complete your registration";
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{getStepTitle()}</Text>
        <Text style={styles.headerSubtitle}>{getStepSubtitle()}</Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(currentStep / 5) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>Step {currentStep} of 5</Text>
        </View>
      </View>

      {renderStepContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 16,
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF5722',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerText: {
    fontSize: 18,
    color: '#666',
  },
});
