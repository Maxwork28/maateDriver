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
import { driverRegistrationApi, driverProfileApi } from '../../../services/driverApi';

export interface AadharVerificationData {
  aadharNumber: string;
  aadharFront: DocumentPicker.DocumentPickerResult | null;
  aadharBack: DocumentPicker.DocumentPickerResult | null;
  fullName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other' | '';
  address: string;
  // Add fields for existing images from profile
  aadharFrontImage?: string | null;
  aadharBackImage?: string | null;
}

interface AadharVerificationProps {
  onDataChange: (data: AadharVerificationData) => void;
  initialData?: AadharVerificationData;
  onSubmit?: (success: boolean, message: string) => void;
}

const AadharVerification: React.FC<AadharVerificationProps> = ({
  onDataChange,
  initialData,
  onSubmit,
}) => {
  const [formData, setFormData] = useState<AadharVerificationData>({
    aadharNumber: '',
    aadharFront: null,
    aadharBack: null,
    fullName: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    aadharFrontImage: null,
    aadharBackImage: null,
    ...initialData,
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load existing driver data on component mount
  useEffect(() => {
    const loadDriverData = async () => {
      console.log('📱 AADHAR VERIFICATION - Loading driver data...');
      try {
        const response = await driverProfileApi.getProfile();
        console.log('📱 AADHAR VERIFICATION - Driver profile response:', response);
        
        if (response.success && response.data) {
          const driverData = response.data;
          console.log('📱 AADHAR VERIFICATION - Setting form data from driver profile:', driverData);
          
          const newFormData = {
            aadharNumber: driverData.aadharNumber || '',
            aadharFront: null, // Will be handled separately for images
            aadharBack: null,  // Will be handled separately for images
            fullName: driverData.fullName || '',
            dateOfBirth: driverData.dateOfBirth || '',
            gender: (driverData.gender as 'Male' | 'Female' | 'Other') || '',
            address: driverData.address || '',
            aadharFrontImage: driverData.aadharFrontImage || null,
            aadharBackImage: driverData.aadharBackImage || null,
          };
          
          setFormData(newFormData);
          onDataChange(newFormData);
          console.log('📱 AADHAR VERIFICATION - Form data updated with driver profile:', newFormData);
        } else {
          console.log('📱 AADHAR VERIFICATION - No data retrieved, keeping initial values');
        }
      } catch (error) {
        console.error('📱 AADHAR VERIFICATION - Error loading driver data:', error);
        console.log('📱 AADHAR VERIFICATION - Keeping initial values due to error');
      } finally {
        setIsLoading(false);
      }
    };

    loadDriverData();
  }, []);

  useEffect(() => {
    onDataChange(formData);
  }, [formData, onDataChange]);

  const validateAadharNumber = (aadharNumber: string): boolean => {
    // Remove spaces and validate 12 digit Aadhar number
    const cleanAadhar = aadharNumber.replace(/\s/g, '');
    const aadharRegex = /^[0-9]{12}$/;
    return aadharRegex.test(cleanAadhar);
  };

  const formatAadharNumber = (value: string): string => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Limit to 12 digits
    const limitedDigits = digits.slice(0, 12);
    
    // Add spaces every 4 digits
    return limitedDigits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleAadharNumberChange = (value: string) => {
    const formattedValue = formatAadharNumber(value);
    setFormData(prev => ({ ...prev, aadharNumber: formattedValue }));
    
    // Clear error when user starts typing
    if (errors.aadharNumber) {
      setErrors(prev => ({ ...prev, aadharNumber: '' }));
    }
  };

  const handleDateOfBirthChange = (value: string) => {
    setFormData(prev => ({ ...prev, dateOfBirth: value }));
    
    // Clear error when user starts typing
    if (errors.dateOfBirth) {
      setErrors(prev => ({ ...prev, dateOfBirth: '' }));
    }
  };

  const handleInputChange = (field: keyof AadharVerificationData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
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
          setFormData(prev => ({ ...prev, aadharFront: result }));
          setErrors(prev => ({ ...prev, aadharFront: '' }));
        } else {
          setFormData(prev => ({ ...prev, aadharBack: result }));
          setErrors(prev => ({ ...prev, aadharBack: '' }));
        }
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document. Please try again.');
    }
  };

  const removeDocument = (type: 'front' | 'back') => {
    if (type === 'front') {
      setFormData(prev => ({ ...prev, aadharFront: null }));
    } else {
      setFormData(prev => ({ ...prev, aadharBack: null }));
    }
  };

  const removeExistingImage = (type: 'front' | 'back') => {
    if (type === 'front') {
      setFormData(prev => ({ ...prev, aadharFrontImage: null }));
    } else {
      setFormData(prev => ({ ...prev, aadharBackImage: null }));
    }
  };

  const handleSubmitToAPI = async () => {
    console.log('📱 AADHAR VERIFICATION - handleSubmitToAPI called with formData:', formData);
    console.log('📱 AADHAR VERIFICATION - Current form state:', {
      aadharNumber: formData.aadharNumber,
      fullName: formData.fullName,
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      address: formData.address,
      aadharFront: formData.aadharFront ? 'Document selected' : 'No document',
      aadharBack: formData.aadharBack ? 'Document selected' : 'No document'
    });
    
    // Validate required fields
    if (!formData.aadharNumber || !formData.fullName || !formData.dateOfBirth || !formData.gender || !formData.address) {
      console.log('📱 AADHAR VERIFICATION - Validation failed, missing required fields');
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    // Check if we have either new documents or existing images
    const hasFrontImage = formData.aadharFront || (formData.aadharFrontImage && formData.aadharFrontImage.startsWith('data:image/'));
    const hasBackImage = formData.aadharBack || (formData.aadharBackImage && formData.aadharBackImage.startsWith('data:image/'));
    
    if (!hasFrontImage || !hasBackImage) {
      console.log('📱 AADHAR VERIFICATION - Validation failed, missing documents or images');
      Alert.alert("Error", "Please upload both front and back images of your Aadhar card");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Create FormData for multipart/form-data (to handle image uploads)
      const formDataToSend = new FormData();
      
      // Add text fields
      formDataToSend.append('aadharNumber', formData.aadharNumber.trim());
      formDataToSend.append('fullName', formData.fullName.trim());
      formDataToSend.append('dateOfBirth', formData.dateOfBirth.trim());
      formDataToSend.append('gender', formData.gender);
      formDataToSend.append('address', formData.address.trim());
      
      // Add Aadhar front image if available
      if (formData.aadharFront && !formData.aadharFront.canceled && formData.aadharFront.assets && formData.aadharFront.assets.length > 0) {
        const asset = formData.aadharFront.assets[0];
        const imageUri = asset.uri;
        const imageName = asset.name || 'aadhar_front.jpg';
        const imageType = asset.mimeType || 'image/jpeg';
        
        formDataToSend.append('aadharFrontImage', {
          uri: imageUri,
          type: imageType,
          name: imageName,
        } as any);
        console.log('📱 AADHAR VERIFICATION - Added new front image to FormData');
      } else if (formData.aadharFrontImage && formData.aadharFrontImage.startsWith('data:image/')) {
        // If no new image selected but existing image exists, send existing image data
        formDataToSend.append('aadharFrontImage', formData.aadharFrontImage);
        console.log('📱 AADHAR VERIFICATION - Using existing front image from profile');
      }
      
      // Add Aadhar back image if available
      if (formData.aadharBack && !formData.aadharBack.canceled && formData.aadharBack.assets && formData.aadharBack.assets.length > 0) {
        const asset = formData.aadharBack.assets[0];
        const imageUri = asset.uri;
        const imageName = asset.name || 'aadhar_back.jpg';
        const imageType = asset.mimeType || 'image/jpeg';
        
        formDataToSend.append('aadharBackImage', {
          uri: imageUri,
          type: imageType,
          name: imageName,
        } as any);
        console.log('📱 AADHAR VERIFICATION - Added new back image to FormData');
      } else if (formData.aadharBackImage && formData.aadharBackImage.startsWith('data:image/')) {
        // If no new image selected but existing image exists, send existing image data
        formDataToSend.append('aadharBackImage', formData.aadharBackImage);
        console.log('📱 AADHAR VERIFICATION - Using existing back image from profile');
      }

      // Debug: Log what's being sent
      console.log('📱 AADHAR VERIFICATION - Form data being sent:', {
        aadharNumber: formData.aadharNumber,
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: formData.address,
        aadharFrontImage: formData.aadharFront ? 'New image selected' : (formData.aadharFrontImage ? 'Using existing image' : 'No image'),
        aadharBackImage: formData.aadharBack ? 'New image selected' : (formData.aadharBackImage ? 'Using existing image' : 'No image')
      });
      
      // Debug: Log FormData contents
      console.log('📱 AADHAR VERIFICATION - FormData contents:');
      console.log('  FormData type:', typeof formDataToSend);
      console.log('  FormData instanceof FormData:', formDataToSend instanceof FormData);
      
      console.log('📱 AADHAR VERIFICATION - Calling API with FormData');
      
      const response = await driverRegistrationApi.updateAadharDetails(formDataToSend);
      
      console.log('📱 AADHAR VERIFICATION - API response:', response);
      
      if (response.success) {
        console.log('📱 AADHAR VERIFICATION - Aadhar details updated successfully');
        Alert.alert(
          "Success", 
          "Aadhar verification submitted successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                if (onSubmit) {
                  onSubmit(true, "Aadhar verification submitted successfully");
                }
              }
            }
          ]
        );
      } else {
        console.log('📱 AADHAR VERIFICATION - API returned error:', response.message);
        Alert.alert("Error", response.message || "Failed to submit aadhar verification");
        if (onSubmit) {
          onSubmit(false, response.message || "Failed to submit aadhar verification");
        }
      }
    } catch (error: any) {
      console.error('📱 AADHAR VERIFICATION - API call error:', error);
      const errorMessage = error.message || "Failed to submit aadhar verification";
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
    
    // Check if we have existing image from profile
    const existingImage = type === 'front' ? formData.aadharFrontImage : formData.aadharBackImage;
    const hasExistingImage = existingImage && existingImage.startsWith('data:image/');

    return (
      <View style={styles.documentContainer}>
        <Text style={styles.documentLabel}>{label}</Text>
        
        {hasDocument && asset ? (
          // Show newly selected document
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
        ) : hasExistingImage ? (
          // Show existing image from profile
          <View style={styles.uploadedDocument}>
            <View style={styles.documentPreview}>
              <Image source={{ uri: existingImage }} style={styles.documentImage} />
              <View style={styles.existingImageBadge}>
                <MaterialCommunityIcons name="check-circle" size={16} color="#2196F3" />
              </View>
            </View>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName} numberOfLines={2}>
                Existing {label.toLowerCase()} image
              </Text>
              <Text style={[styles.documentSize, styles.existingImageText]}>
                From profile
              </Text>
            </View>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removeExistingImage(type)}
            >
              <MaterialCommunityIcons name="close" size={20} color="#FF5722" />
            </TouchableOpacity>
          </View>
        ) : (
          // Show upload button
          <TouchableOpacity
            style={[
              styles.uploadButton,
              errors[`aadhar${type.charAt(0).toUpperCase() + type.slice(1)}`] && styles.uploadButtonError
            ]}
            onPress={() => pickDocument(type)}
          >
            <MaterialCommunityIcons name="cloud-upload" size={32} color="#ccc" />
            <Text style={styles.uploadText}>Tap to upload {label.toLowerCase()}</Text>
            <Text style={styles.uploadSubtext}>JPG, PNG or PDF (Max 5MB)</Text>
          </TouchableOpacity>
        )}
        
        {errors[`aadhar${type.charAt(0).toUpperCase() + type.slice(1)}`] && (
          <Text style={styles.errorText}>
            {errors[`aadhar${type.charAt(0).toUpperCase() + type.slice(1)}`]}
          </Text>
        )}
      </View>
    );
  };

  const renderGenderSelector = () => {
    const genders = ['Male', 'Female', 'Other'];
    
    return (
      <View style={styles.genderContainer}>
        <Text style={styles.label}>Gender *</Text>
        <View style={styles.genderOptions}>
          {genders.map((gender) => (
            <TouchableOpacity
              key={gender}
              style={[
                styles.genderOption,
                formData.gender === gender && styles.genderOptionSelected
              ]}
              onPress={() => handleInputChange('gender', gender as 'Male' | 'Female' | 'Other')}
            >
              <Text style={[
                styles.genderOptionText,
                formData.gender === gender && styles.genderOptionTextSelected
              ]}>
                {gender}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}
      </View>
    );
  };

  return (
    <>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading your Aadhar details...</Text>
        </View>
      ) : (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
        {/* Aadhar Number Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Aadhar Number *</Text>
          <TextInput
            style={[
              styles.input,
              errors.aadharNumber && styles.inputError
            ]}
            value={formData.aadharNumber}
            onChangeText={handleAadharNumberChange}
            placeholder="0000 0000 0000"
            keyboardType="numeric"
            maxLength={14} // 12 digits + 2 spaces
          />
          {errors.aadharNumber && (
            <Text style={styles.errorText}>{errors.aadharNumber}</Text>
          )}
        </View>

        {/* Full Name */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Full Name (as per Aadhar) *</Text>
          <TextInput
            style={[
              styles.input,
              errors.fullName && styles.inputError
            ]}
            value={formData.fullName}
            onChangeText={(value) => handleInputChange('fullName', value)}
            placeholder="Enter your full name"
          />
          {errors.fullName && (
            <Text style={styles.errorText}>{errors.fullName}</Text>
          )}
        </View>

        {/* Date of Birth */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Date of Birth *</Text>
          <TextInput
            style={[
              styles.input,
              errors.dateOfBirth && styles.inputError
            ]}
            value={formData.dateOfBirth}
            onChangeText={handleDateOfBirthChange}
            placeholder="DD/MM/YYYY"
            maxLength={10} // DD/MM/YYYY = 10 characters
          />
          {errors.dateOfBirth && (
            <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
          )}
        </View>

        {/* Gender Selector */}
        {renderGenderSelector()}

        {/* Address */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Address (as per Aadhar) *</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              errors.address && styles.inputError
            ]}
            value={formData.address}
            onChangeText={(value) => handleInputChange('address', value)}
            placeholder="Enter your address as mentioned in Aadhar"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          {errors.address && (
            <Text style={styles.errorText}>{errors.address}</Text>
          )}
        </View>

        {/* Document Uploads */}
        {renderDocumentUpload('front', 'Aadhar Front', formData.aadharFront)}
        {renderDocumentUpload('back', 'Aadhar Back', formData.aadharBack)}

        {/* Info Note */}
        <View style={styles.infoContainer}>
          <MaterialCommunityIcons name="information" size={20} color="#2196F3" />
          <Text style={styles.infoText}>
            Please ensure that all details match exactly with your Aadhar card. 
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
              {isSubmitting ? "Submitting..." : "Submit Aadhar Verification"}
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#FF5722',
    fontSize: 14,
    marginTop: 4,
  },
  genderContainer: {
    marginBottom: 20,
  },
  genderOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  genderOption: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  genderOptionSelected: {
    borderColor: '#FF5722',
    backgroundColor: '#FF5722',
  },
  genderOptionText: {
    fontSize: 16,
    color: '#333',
  },
  genderOptionTextSelected: {
    color: '#fff',
    fontWeight: '500',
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
    position: 'relative',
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
  existingImageText: {
    color: '#2196F3',
    fontStyle: 'italic',
  },
  existingImageBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 2,
  },
});

export default AadharVerification;