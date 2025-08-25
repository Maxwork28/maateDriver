import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { driverRegistrationApi } from '../../../services/driverApi';

export interface VehicleVerificationData {
  vehicleNumber: string;
  vehicleOwnerName: string;
  vehicleType: string;
  vehicleRegistrationDate: string;
  rcFrontImage: DocumentPicker.DocumentPickerResult | null;
  rcBackImage: DocumentPicker.DocumentPickerResult | null;
}

interface VehicleVerificationProps {
  onDataChange: (data: VehicleVerificationData) => void;
  initialData?: VehicleVerificationData;
  onSubmit?: (success: boolean, message: string) => void;
}

const VehicleVerification: React.FC<VehicleVerificationProps> = ({
  onDataChange,
  initialData,
  onSubmit,
}) => {
  const [formData, setFormData] = useState<VehicleVerificationData>({
    vehicleNumber: '',
    vehicleOwnerName: '',
    vehicleType: '',
    vehicleRegistrationDate: '',
    rcFrontImage: null,
    rcBackImage: null,
    ...initialData,
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    onDataChange(formData);
  }, [formData, onDataChange]);

  // Fetch existing vehicle data when component mounts
  useEffect(() => {
    const fetchExistingData = async () => {
      try {
        console.log('📱 VEHICLE VERIFICATION - Fetching existing vehicle data...');
        const response = await driverRegistrationApi.getRegistrationProgress();
        
        if (response.success && response.data) {
          const driverData = response.data;
          console.log('📱 VEHICLE VERIFICATION - Existing driver data:', driverData);
          
          // Update form with existing data
          setFormData(prev => ({
            ...prev,
            vehicleNumber: driverData.vehicleNumber || '',
            vehicleOwnerName: driverData.vehicleOwnerName || '',
            vehicleType: driverData.vehicleType || '',
            vehicleRegistrationDate: driverData.vehicleRegistrationDate ? new Date(driverData.vehicleRegistrationDate).toLocaleDateString('en-GB') : '',
            // Note: Images are already stored as URLs in the backend, so we don't need to handle them here
          }));
          
          console.log('📱 VEHICLE VERIFICATION - Form updated with existing data');
        }
      } catch (error) {
        console.error('📱 VEHICLE VERIFICATION - Error fetching existing data:', error);
      }
    };

    fetchExistingData();
  }, []);

  const formatVehicleNumber = (value: string): string => {
    // Remove all non-alphanumeric characters and convert to uppercase
    const cleaned = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();    
    return cleaned;
  };

  const handleVehicleNumberChange = (value: string) => {
    const formattedValue = formatVehicleNumber(value);
    setFormData(prev => ({ ...prev, vehicleNumber: formattedValue }));
    
    // Clear error when user starts typing
    if (errors.vehicleNumber) {
      setErrors(prev => ({ ...prev, vehicleNumber: '' }));
    }
  };

  const handleInputChange = (field: keyof VehicleVerificationData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const formatDate = (text: string, field: keyof VehicleVerificationData) => {
    // Remove all non-numeric characters
    const cleaned = text.replace(/\D/g, '');
    
    // Format as DD/MM/YYYY
    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = cleaned.substring(0, 2) + '/';
      if (cleaned.length > 4) {
        formatted += cleaned.substring(2, 4) + '/' + cleaned.substring(4, 8);
      } else {
        formatted += cleaned.substring(2);
      }
    }
    
    // Limit to 10 characters (DD/MM/YYYY)
    formatted = formatted.substring(0, 10);
    
    handleInputChange(field, formatted);
  };

  const pickDocument = async (type: 'front' | 'back') => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        
        // Check file size (max 5MB)
        if (asset.size && asset.size > 5 * 1024 * 1024) {
          Alert.alert('Error', 'File size should not exceed 5MB');
          return;
        }

        if (type === 'front') {
          setFormData(prev => ({ ...prev, rcFrontImage: result }));
          setErrors(prev => ({ ...prev, rcFrontImage: '' }));
        } else {
          setFormData(prev => ({ ...prev, rcBackImage: result }));
          setErrors(prev => ({ ...prev, rcBackImage: '' }));
        }
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document. Please try again.');
    }
  };

  const removeDocument = (type: 'front' | 'back') => {
    if (type === 'front') {
      setFormData(prev => ({ ...prev, rcFrontImage: null }));
    } else {
      setFormData(prev => ({ ...prev, rcBackImage: null }));
    }
  };

  const handleSubmitToAPI = async () => {
    console.log('📱 VEHICLE VERIFICATION - handleSubmitToAPI called with formData:', formData);
    
    // Validate required fields
    if (!formData.vehicleNumber || !formData.vehicleOwnerName || !formData.vehicleType || !formData.vehicleRegistrationDate) {
      console.log('📱 VEHICLE VERIFICATION - Validation failed, missing required fields');
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    // Validate date format
    const dateRegex = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/;
    if (!dateRegex.test(formData.vehicleRegistrationDate)) {
      Alert.alert("Error", "Please enter a valid Registration Date in DD/MM/YYYY format");
      return;
    }

    if (!formData.rcFrontImage || !formData.rcBackImage) {
      console.log('📱 VEHICLE VERIFICATION - Validation failed, missing documents');
      Alert.alert("Error", "Please upload both front and back images of your vehicle RC");
      return;
    }

    setIsSubmitting(true);
    
    try {
      console.log('📱 VEHICLE VERIFICATION - Calling API');
      
      // Create FormData for the API call
      const formDataToSend = new FormData();
      
      // Add text fields
      formDataToSend.append('vehicleNumber', formData.vehicleNumber);
      formDataToSend.append('vehicleOwnerName', formData.vehicleOwnerName);
      formDataToSend.append('vehicleType', formData.vehicleType);
      formDataToSend.append('vehicleRegistrationDate', formData.vehicleRegistrationDate);
      
      // Add image files if they exist
      if (formData.rcFrontImage && !formData.rcFrontImage.canceled && formData.rcFrontImage.assets) {
        const frontAsset = formData.rcFrontImage.assets[0];
        const frontFile = {
          uri: frontAsset.uri,
          type: frontAsset.mimeType || 'image/jpeg',
          name: frontAsset.name || 'rcFront.jpg'
        } as any;
        formDataToSend.append('rcFrontImage', frontFile);
      }
      
      if (formData.rcBackImage && !formData.rcBackImage.canceled && formData.rcBackImage.assets) {
        const backAsset = formData.rcBackImage.assets[0];
        const backFile = {
          uri: backAsset.uri,
          type: backAsset.mimeType || 'image/jpeg',
          name: backAsset.name || 'rcBack.jpg'
        } as any;
        formDataToSend.append('rcBackImage', backFile);
      }
      
      console.log('📱 VEHICLE VERIFICATION - FormData created:', formDataToSend);
      
      const response = await driverRegistrationApi.updateVehicleDetails(formDataToSend);
      
      console.log('📱 VEHICLE VERIFICATION - API response:', response);
      
      if (response.success) {
        console.log('📱 VEHICLE VERIFICATION - Vehicle details updated successfully');
        Alert.alert(
          "Success", 
          "Vehicle verification submitted successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                if (onSubmit) {
                  onSubmit(true, "Vehicle verification submitted successfully");
                }
              }
            }
          ]
        );
      } else {
        console.log('📱 VEHICLE VERIFICATION - API returned error:', response.message);
        Alert.alert("Error", response.message || "Failed to submit vehicle verification");
        if (onSubmit) {
          onSubmit(false, response.message || "Failed to submit vehicle verification");
        }
      }
    } catch (error: any) {
      console.error('📱 VEHICLE VERIFICATION - API call error:', error);
      const errorMessage = error.message || "Failed to submit vehicle verification";
      Alert.alert("Error", errorMessage);
      if (onSubmit) {
        onSubmit(false, errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderDocumentUpload = (
    type: 'front' | 'back',
    label: string,
    document: DocumentPicker.DocumentPickerResult | null
  ) => {
    const hasDocument = document && !document.canceled && document.assets && document.assets.length > 0;
    const asset = hasDocument ? document.assets[0] : null;

    return (
      <View style={styles.documentContainer}>
        <Text style={styles.documentLabel}>{label}</Text>
        
        {hasDocument && asset ? (
          <View style={styles.uploadedDocument}>
            <View style={styles.documentPreview}>
              {asset.mimeType?.startsWith('image/') ? (
                <Image source={{ uri: asset.uri }} style={styles.documentImage} />
              ) : (
                <View style={styles.pdfPreview}>
                  <MaterialCommunityIcons name="file-pdf-box" size={40} color="#FF5722" />
                  <Text style={styles.pdfText}>PDF</Text>
                </View>
              )}
            </View>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName} numberOfLines={2}>
                {asset.name}
              </Text>
              <Text style={styles.documentSize}>
                {asset.size ? `${(asset.size / 1024).toFixed(1)} KB` : 'Unknown size'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removeDocument(type)}
            >
              <MaterialCommunityIcons name="close" size={20} color="#FF5722" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.uploadButton,
              errors[type === 'front' ? 'rcFrontImage' : 'rcBackImage'] && styles.uploadButtonError
            ]}
            onPress={() => pickDocument(type)}
          >
            <MaterialCommunityIcons name="cloud-upload" size={32} color="#ccc" />
            <Text style={styles.uploadText}>Tap to upload {label.toLowerCase()}</Text>
            <Text style={styles.uploadSubtext}>JPG, PNG or PDF (Max 5MB)</Text>
          </TouchableOpacity>
        )}
        
        {errors[type === 'front' ? 'rcFrontImage' : 'rcBackImage'] && (
          <Text style={styles.errorText}>
            {errors[type === 'front' ? 'rcFrontImage' : 'rcBackImage']}
          </Text>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* Vehicle Number Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Vehicle Number *</Text>
          <TextInput
            style={[
              styles.input,
              errors.vehicleNumber && styles.inputError
            ]}
            value={formData.vehicleNumber}
            onChangeText={handleVehicleNumberChange}
            placeholder="UP 83 AP 8055"
            autoCapitalize="characters"
            maxLength={13} // XX 00 XX 0000 = 13 characters including spaces
          />
          {errors.vehicleNumber && (
            <Text style={styles.errorText}>{errors.vehicleNumber}</Text>
          )}
        </View>

        {/* Owner Name */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Owner Name (as per RC) *</Text>
          <TextInput
            style={[
              styles.input,
              errors.vehicleOwnerName && styles.inputError
            ]}
            value={formData.vehicleOwnerName}
            onChangeText={(value) => handleInputChange('vehicleOwnerName', value)}
            placeholder="Enter owner name"
          />
          {errors.vehicleOwnerName && (
            <Text style={styles.errorText}>{errors.vehicleOwnerName}</Text>
          )}
        </View>

        {/* Vehicle Type */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Vehicle Type *</Text>
          <TextInput
            style={[
              styles.input,
              errors.vehicleType && styles.inputError
            ]}
            value={formData.vehicleType}
            onChangeText={(value) => handleInputChange('vehicleType', value)}
            placeholder="e.g., Motorcycle, Car, Commercial Vehicle"
          />
          {errors.vehicleType && (
            <Text style={styles.errorText}>{errors.vehicleType}</Text>
          )}
        </View>

        {/* Registration Date */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Registration Date *</Text>
          <TextInput
            style={[
              styles.input,
              errors.vehicleRegistrationDate && styles.inputError
            ]}
            value={formData.vehicleRegistrationDate}
            onChangeText={(text) => formatDate(text, 'vehicleRegistrationDate')}
            placeholder="DD/MM/YYYY"
            maxLength={10}
          />
          {errors.vehicleRegistrationDate && (
            <Text style={styles.errorText}>{errors.vehicleRegistrationDate}</Text>
          )}
        </View>

        {/* Document Uploads */}
        {renderDocumentUpload('front', 'RC Front', formData.rcFrontImage)}
        {renderDocumentUpload('back', 'RC Back', formData.rcBackImage)}

        {/* Info Note */}
        <View style={styles.infoContainer}>
          <MaterialCommunityIcons name="information" size={20} color="#2196F3" />
          <Text style={styles.infoText}>
            Please ensure that all details match exactly with your vehicle registration certificate (RC). 
            Documents should be clear and readable.
          </Text>
        </View>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmitToAPI}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? "Submitting..." : "Submit Vehicle Verification"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#FF5722',
  },
  errorText: {
    color: '#FF5722',
    fontSize: 14,
    marginTop: 4,
  },
  documentContainer: {
    marginBottom: 24,
  },
  documentLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  uploadButton: {
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 32,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  uploadButtonError: {
    borderColor: '#FF5722',
  },
  uploadText: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  uploadSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  uploadedDocument: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  documentPreview: {
    width: 50,
    height: 50,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 12,
  },
  documentImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  pdfPreview: {
    width: '100%',
    height: '100%',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
  },
  pdfText: {
    fontSize: 10,
    color: '#FF5722',
    marginTop: 2,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  documentSize: {
    fontSize: 12,
    color: '#666',
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
  },
  infoContainer: {
    flexDirection: 'row',
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1976d2',
    marginLeft: 8,
    lineHeight: 20,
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
});

export default VehicleVerification;