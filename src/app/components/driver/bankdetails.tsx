import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { driverRegistrationApi, driverProfileApi } from '../../../services/driverApi';

export interface BankDetailsData {
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  branch: string;
  passbookImage: string | null;
  panCardImage: string | null;
}

interface BankDetailsFormProps {
  onDataChange: (data: BankDetailsData) => void;
  initialData?: BankDetailsData;
  onSubmit?: (success: boolean, message: string) => void;
}

const BankDetailsForm: React.FC<BankDetailsFormProps> = ({ 
  onDataChange, 
  initialData,
  onSubmit
}) => {
  const [formData, setFormData] = useState<BankDetailsData>({
    bankName: initialData?.bankName || '',
    accountNumber: initialData?.accountNumber || '',
    ifscCode: initialData?.ifscCode || '',
    branch: initialData?.branch || '',
    passbookImage: initialData?.passbookImage || null,
    panCardImage: initialData?.panCardImage || null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);





  // Load existing driver data on component mount
  useEffect(() => {
    const loadDriverData = async () => {
      console.log('📱 BANK DETAILS FORM - Loading driver data...');
      try {
        const response = await driverProfileApi.getProfile();
        console.log('📱 BANK DETAILS FORM - Driver profile response:', response);
        
        if (response.success && response.data) {
          const driverData = response.data;
          console.log('📱 BANK DETAILS FORM - Setting form data from driver profile:', driverData);
          
          const newFormData = {
            bankName: driverData.bankName || '',
            accountNumber: driverData.accountNumber || '',
            ifscCode: driverData.ifscCode || '',
            branch: driverData.branch || '',
            passbookImage: driverData.passbookImage || null,
            panCardImage: driverData.panCardImage || null,
          };
          
          setFormData(newFormData);
          onDataChange(newFormData);
          console.log('📱 BANK DETAILS FORM - Form data updated with driver profile:', newFormData);
        } else {
          console.log('📱 BANK DETAILS FORM - No data retrieved, keeping initial values');
        }
      } catch (error) {
        console.error('📱 BANK DETAILS FORM - Error loading driver data:', error);
        console.log('📱 BANK DETAILS FORM - Keeping initial values due to error');
      } finally {
        setIsLoading(false);
      }
    };

    loadDriverData();
  }, []);

  useEffect(() => {
    onDataChange(formData);
  }, [formData, onDataChange]);

  const handleInputChange = (field: keyof BankDetailsData, value: string | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileUpload = async (field: 'passbookImage' | 'panCardImage') => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        // Store the file URI for later upload
        handleInputChange(field, file.uri);
        console.log('📱 BANK DETAILS FORM - File selected:', { field, uri: file.uri, name: file.name });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
      console.error('Document picker error:', error);
    }
  };

  const DropdownItem = ({ 
    item, 
    onPress 
  }: { 
    item: string; 
    onPress: () => void 
  }) => (
    <TouchableOpacity style={styles.dropdownItem} onPress={onPress}>
      <Text style={styles.dropdownItemText}>{item}</Text>
    </TouchableOpacity>
  );

  const handleSubmitToAPI = async () => {
    console.log('📱 BANK DETAILS FORM - handleSubmitToAPI called with formData:', formData);
    console.log('📱 BANK DETAILS FORM - Current form state:', {
      bankName: formData.bankName,
      accountNumber: formData.accountNumber,
      ifscCode: formData.ifscCode,
      branch: formData.branch,
      passbookImage: formData.passbookImage,
      panCardImage: formData.panCardImage
    });
    
    // Validate required fields
    if (!formData.bankName || !formData.accountNumber || !formData.ifscCode || !formData.branch) {
      console.log('📱 BANK DETAILS FORM - Validation failed, missing required fields');
      Alert.alert("Error", "Please fill in all required fields (Bank Name, Account Number, IFSC Code, Branch)");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Create FormData for multipart/form-data (to handle image uploads)
      const formDataToSend = new FormData();
      
      // Add text fields
      formDataToSend.append('bankName', formData.bankName.trim());
      formDataToSend.append('accountNumber', formData.accountNumber.trim());
      formDataToSend.append('ifscCode', formData.ifscCode.trim().toUpperCase());
      formDataToSend.append('branch', formData.branch.trim());
      
      // Add passbook image if available
      if (formData.passbookImage && formData.passbookImage.startsWith('file://')) {
        const imageUri = formData.passbookImage;
        const imageName = imageUri.split('/').pop() || 'passbook.jpg';
        const imageType = 'image/jpeg'; // Default type
        
        formDataToSend.append('passbookImage', {
          uri: imageUri,
          type: imageType,
          name: imageName,
        } as any);
        console.log('📱 BANK DETAILS FORM - Added passbook image to FormData');
      }
      
      // Add PAN card image if available
      if (formData.panCardImage && formData.panCardImage.startsWith('file://')) {
        const imageUri = formData.panCardImage;
        const imageName = imageUri.split('/').pop() || 'pancard.jpg';
        const imageType = 'image/jpeg'; // Default type
        
        formDataToSend.append('panCardImage', {
          uri: imageUri,
          type: imageType,
          name: imageName,
        } as any);
        console.log('📱 BANK DETAILS FORM - Added PAN card image to FormData');
      }

      // Debug: Log what's being sent
      console.log('📱 BANK DETAILS FORM - Form data being sent:', {
        bankName: formData.bankName,
        accountNumber: formData.accountNumber,
        ifscCode: formData.ifscCode,
        branch: formData.branch,
        passbookImage: formData.passbookImage ? 'Image selected' : 'No image',
        panCardImage: formData.panCardImage ? 'Image selected' : 'No image'
      });
      
      console.log('📱 BANK DETAILS FORM - Calling API with FormData:', formDataToSend);
      
      const response = await driverRegistrationApi.updateBankDetails(formDataToSend);
      
      console.log('📱 BANK DETAILS FORM - API response:', response);
      
      if (response.success) {
        console.log('📱 BANK DETAILS FORM - Bank details updated successfully');
        Alert.alert(
          "Success", 
          "Bank details updated successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                if (onSubmit) {
                  onSubmit(true, "Bank details updated successfully");
                }
              }
            }
          ]
        );
      } else {
        console.log('📱 BANK DETAILS FORM - API returned error:', response.message);
        Alert.alert("Error", response.message || "Failed to update bank details");
        if (onSubmit) {
          onSubmit(false, response.message || "Failed to update bank details");
        }
      }
    } catch (error: any) {
      console.error('📱 BANK DETAILS FORM - API call error:', error);
      const errorMessage = error.message || "Failed to update bank details";
      Alert.alert("Error", errorMessage);
      if (onSubmit) {
        onSubmit(false, errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading your bank details...</Text>
        </View>
      ) : (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      <View style={styles.formContainer}>
        {/* Bank Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Bank Name</Text>
          <TextInput
            style={styles.textInput}
            value={formData.bankName}
            onChangeText={(text) => handleInputChange('bankName', text)}
            placeholder="Enter bank name"
            placeholderTextColor="#999"
            autoCapitalize="words"
          />
        </View>

        {/* Account Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Account Number</Text>
          <TextInput
            style={styles.textInput}
            value={formData.accountNumber}
            onChangeText={(text) => handleInputChange('accountNumber', text)}
            placeholder="Enter account number"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </View>

        {/* IFSC Code */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>IFSC Code</Text>
          <TextInput
            style={styles.textInput}
            value={formData.ifscCode}
            onChangeText={(text) => handleInputChange('ifscCode', text.toUpperCase())}
            placeholder="Enter IFSC code"
            placeholderTextColor="#999"
            autoCapitalize="characters"
          />
        </View>

        {/* Branch */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Branch</Text>
          <TextInput
            style={styles.textInput}
            value={formData.branch}
            onChangeText={(text) => handleInputChange('branch', text)}
            placeholder="Enter branch name"
            placeholderTextColor="#999"
            autoCapitalize="words"
          />
        </View>

        {/* Pass Book */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Pass Book</Text>
          <TouchableOpacity
            style={styles.fileUploadContainer}
            onPress={() => handleFileUpload('passbookImage')}
          >
            <View style={styles.fileUploadButton}>
              <Text style={styles.fileUploadButtonText}>Choose File</Text>
            </View>
            <View style={styles.fileUploadInput}>
              <Text style={[styles.inputText, !formData.passbookImage && styles.placeholder]}>
                {formData.passbookImage ? 'File selected' : 'No file chosen'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* PAN Card */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>PAN Card</Text>
          <TouchableOpacity
            style={styles.fileUploadContainer}
            onPress={() => handleFileUpload('panCardImage')}
          >
            <View style={styles.fileUploadButton}>
              <Text style={styles.fileUploadButtonText}>Choose File</Text>
            </View>
            <View style={styles.fileUploadInput}>
              <Text style={[styles.inputText, !formData.panCardImage && styles.placeholder]}>
                {formData.panCardImage ? 'File selected' : 'No file chosen'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmitToAPI}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? "Updating..." : "Update Bank Details"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF5722',
    textAlign: 'center',
  },
  formContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  inputGroup: {
    marginBottom: 20,
    position: 'relative',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  dropdownInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  inputText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  placeholder: {
    color: '#999',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    maxHeight: 200,
    zIndex: 1000,
    elevation: 5, // For Android shadow
    shadowColor: '#000', // For iOS shadow
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#333',
  },
  fileUploadContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  fileUploadButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  fileUploadButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  fileUploadInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  submitContainer: {
    marginTop: 30,
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: '#FF5722',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
});

export default BankDetailsForm;