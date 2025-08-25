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

export interface DLVerificationData {
  dlNumber: string;
  dlFullName: string;
  dlDateOfIssue: string;
  dlDateOfExpiry: string;
  dlIssuingAuthority: string;
  dlAddress: string;
  dlFrontImage: DocumentPicker.DocumentPickerResult | null;
  dlBackImage: DocumentPicker.DocumentPickerResult | null;
}

interface DLVerificationProps {
  onDataChange: (data: DLVerificationData) => void;
  initialData?: DLVerificationData;
  onSubmit?: (success: boolean, message: string) => void;
}

const DLVerification: React.FC<DLVerificationProps> = ({ onDataChange, initialData, onSubmit }) => {
  const [data, setData] = useState<DLVerificationData>({
    dlNumber: '',
    dlFullName: '',
    dlDateOfIssue: '',
    dlDateOfExpiry: '',
    dlIssuingAuthority: '',
    dlAddress: '',
    dlFrontImage: null,
    dlBackImage: null,
    ...initialData,
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    onDataChange(data);
  }, [data, onDataChange]);

  // Fetch existing driving license data when component mounts
  useEffect(() => {
    const fetchExistingData = async () => {
      try {
        console.log('📱 DL VERIFICATION - Fetching existing driving license data...');
        const response = await driverRegistrationApi.getRegistrationProgress();
        
        if (response.success && response.data) {
          const driverData = response.data;
          console.log('📱 DL VERIFICATION - Existing driver data:', driverData);
          
          // Update form with existing data
          setData(prev => ({
            ...prev,
            dlNumber: driverData.dlNumber || '',
            dlFullName: driverData.dlFullName || '',
            dlDateOfIssue: driverData.dlDateOfIssue ? new Date(driverData.dlDateOfIssue).toLocaleDateString('en-GB') : '',
            dlDateOfExpiry: driverData.dlDateOfExpiry ? new Date(driverData.dlDateOfExpiry).toLocaleDateString('en-GB') : '',
            dlIssuingAuthority: driverData.dlIssuingAuthority || '',
            dlAddress: driverData.dlAddress || '',
            // Note: Images are already stored as URLs in the backend, so we don't need to handle them here
          }));
          
          console.log('📱 DL VERIFICATION - Form updated with existing data');
        }
      } catch (error) {
        console.error('📱 DL VERIFICATION - Error fetching existing data:', error);
      }
    };

    fetchExistingData();
  }, []);

  const updateData = (field: keyof DLVerificationData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    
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
          setData(prev => ({ ...prev, dlFrontImage: result }));
          setErrors(prev => ({ ...prev, dlFrontImage: '' }));
        } else {
          setData(prev => ({ ...prev, dlBackImage: result }));
          setErrors(prev => ({ ...prev, dlBackImage: '' }));
        }
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document. Please try again.');
    }
  };

  const removeDocument = (type: 'front' | 'back') => {
    if (type === 'front') {
      setData(prev => ({ ...prev, dlFrontImage: null }));
    } else {
      setData(prev => ({ ...prev, dlBackImage: null }));
    }
  };

  const handleSubmitToAPI = async () => {
    console.log('📱 DL VERIFICATION - handleSubmitToAPI called with data:', data);
    
    // Validate required fields
    if (!data.dlNumber || !data.dlFullName || !data.dlDateOfIssue || !data.dlDateOfExpiry || !data.dlIssuingAuthority || !data.dlAddress) {
      console.log('📱 DL VERIFICATION - Validation failed, missing required fields');
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    // Validate date formats
    const dateRegex = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/;
    if (!dateRegex.test(data.dlDateOfIssue)) {
      Alert.alert("Error", "Please enter a valid Date of Issue in DD/MM/YYYY format");
      return;
    }
    if (!dateRegex.test(data.dlDateOfExpiry)) {
      Alert.alert("Error", "Please enter a valid Date of Expiry in DD/MM/YYYY format");
      return;
    }

    if (!data.dlFrontImage || !data.dlBackImage) {
      console.log('📱 DL VERIFICATION - Validation failed, missing documents');
      Alert.alert("Error", "Please upload both front and back images of your driving license");
      return;
    }

    setIsSubmitting(true);
    
    try {
      console.log('📱 DL VERIFICATION - Calling API');
      
      // Create FormData for the API call
      const formData = new FormData();
      
      // Add text fields
      formData.append('dlNumber', data.dlNumber);
      formData.append('dlFullName', data.dlFullName);
      formData.append('dlDateOfIssue', data.dlDateOfIssue);
      formData.append('dlDateOfExpiry', data.dlDateOfExpiry);
      formData.append('dlIssuingAuthority', data.dlIssuingAuthority);
      formData.append('dlAddress', data.dlAddress);
      
      // Add image files if they exist
      if (data.dlFrontImage && !data.dlFrontImage.canceled && data.dlFrontImage.assets) {
        const frontAsset = data.dlFrontImage.assets[0];
        const frontFile = {
          uri: frontAsset.uri,
          type: frontAsset.mimeType || 'image/jpeg',
          name: frontAsset.name || 'dlFront.jpg'
        } as any;
        formData.append('dlFrontImage', frontFile);
      }
      
      if (data.dlBackImage && !data.dlBackImage.canceled && data.dlBackImage.assets) {
        const backAsset = data.dlBackImage.assets[0];
        const backFile = {
          uri: backAsset.uri,
          type: backAsset.mimeType || 'image/jpeg',
          name: backAsset.name || 'dlBack.jpg'
        } as any;
        formData.append('dlBackImage', backFile);
      }
      
      console.log('📱 DL VERIFICATION - FormData created:', formData);
      
      const response = await driverRegistrationApi.updateDrivingLicenseDetails(formData);
      
      console.log('📱 DL VERIFICATION - API response:', response);
      
      if (response.success) {
        console.log('📱 DL VERIFICATION - Driving license details updated successfully');
        Alert.alert(
          "Success", 
          "Driving license verification submitted successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                if (onSubmit) {
                  onSubmit(true, "Driving license verification submitted successfully");
                }
              }
            }
          ]
        );
      } else {
        console.log('📱 DL VERIFICATION - API returned error:', response.message);
        Alert.alert("Error", response.message || "Failed to submit driving license verification");
        if (onSubmit) {
          onSubmit(false, response.message || "Failed to submit driving license verification");
        }
      }
    } catch (error: any) {
      console.error('📱 DL VERIFICATION - API call error:', error);
      const errorMessage = error.message || "Failed to submit driving license verification";
      Alert.alert("Error", errorMessage);
      if (onSubmit) {
        onSubmit(false, errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (text: string, field: keyof DLVerificationData) => {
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
    
    updateData(field, formatted);
  };

  const formatDLNumber = (text: string) => {
    const cleaned = text.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    
    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = cleaned.substring(0, 2);
      if (cleaned.length > 4) {
        formatted += cleaned.substring(2, 4) + ' ' + cleaned.substring(4, 15);
      } else {
        formatted += cleaned.substring(2);
      }
    }
    
    updateData('dlNumber', formatted);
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
              errors[type === 'front' ? 'dlFrontImage' : 'dlBackImage'] && styles.uploadButtonError
            ]}
            onPress={() => pickDocument(type)}
          >
            <MaterialCommunityIcons name="cloud-upload" size={32} color="#ccc" />
            <Text style={styles.uploadText}>Tap to upload {label.toLowerCase()}</Text>
            <Text style={styles.uploadSubtext}>JPG, PNG or PDF (Max 5MB)</Text>
          </TouchableOpacity>
        )}
        
        {errors[type === 'front' ? 'dlFrontImage' : 'dlBackImage'] && (
          <Text style={styles.errorText}>
            {errors[type === 'front' ? 'dlFrontImage' : 'dlBackImage']}
          </Text>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>DL Number *</Text>
          <TextInput
            style={[
              styles.input,
              errors.dlNumber && styles.inputError
            ]}
            value={data.dlNumber}
            onChangeText={formatDLNumber}
            placeholder="XX00 00000000000"
            placeholderTextColor="#999"
            maxLength={17}
            autoCapitalize="characters"
          />
          {errors.dlNumber && (
            <Text style={styles.errorText}>{errors.dlNumber}</Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Full Name (as per DL) *</Text>
          <TextInput
            style={[
              styles.input,
              errors.dlFullName && styles.inputError
            ]}
            value={data.dlFullName}
            onChangeText={(text) => updateData('dlFullName', text)}
            placeholder="Enter full name"
            placeholderTextColor="#999"
          />
          {errors.dlFullName && (
            <Text style={styles.errorText}>{errors.dlFullName}</Text>
          )}
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, styles.flex1]}>
            <Text style={styles.label}>Date of Issue *</Text>
            <TextInput
              style={[
                styles.input,
                errors.dateOfIssue && styles.inputError
              ]}
              value={data.dlDateOfIssue}
              onChangeText={(text) => formatDate(text, 'dlDateOfIssue')}
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#999"
              maxLength={10}
            />
            {errors.dlDateOfIssue && (
              <Text style={styles.errorText}>{errors.dlDateOfIssue}</Text>
            )}
          </View>
          
          <View style={[styles.inputGroup, styles.flex1, styles.marginLeft]}>
            <Text style={styles.label}>Date of Expiry *</Text>
            <TextInput
              style={[
                styles.input,
                errors.dateOfExpiry && styles.inputError
              ]}
              value={data.dlDateOfExpiry}
              onChangeText={(text) => formatDate(text, 'dlDateOfExpiry')}
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#999"
              maxLength={10}
            />
            {errors.dlDateOfExpiry && (
              <Text style={styles.errorText}>{errors.dlDateOfExpiry}</Text>
            )}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Issuing Authority *</Text>
          <TextInput
            style={[
              styles.input,
              errors.issuingAuthority && styles.inputError
            ]}
            value={data.dlIssuingAuthority}
            onChangeText={(text) => updateData('dlIssuingAuthority', text)}
            placeholder="e.g., RTO Bengaluru"
            placeholderTextColor="#999"
          />
          {errors.dlIssuingAuthority && (
            <Text style={styles.errorText}>{errors.dlIssuingAuthority}</Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Address (as per DL) *</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              errors.address && styles.inputError
            ]}
            value={data.dlAddress}
            onChangeText={(text) => updateData('dlAddress', text)}
            placeholder="Enter address as mentioned in driving license"
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          {errors.dlAddress && (
            <Text style={styles.errorText}>{errors.dlAddress}</Text>
          )}
        </View>

        {/* Document Uploads */}
        {renderDocumentUpload('front', 'Driving License Front', data.dlFrontImage)}
        {renderDocumentUpload('back', 'Driving License Back', data.dlBackImage)}

        {/* Info Note */}
        <View style={styles.infoContainer}>
          <MaterialCommunityIcons name="information" size={20} color="#2196F3" />
          <Text style={styles.infoText}>
            Please ensure that all details match exactly with your driving license. 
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
              {isSubmitting ? "Submitting..." : "Submit Driving License Verification"}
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
  inputGroup: {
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
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  flex1: {
    flex: 1,
  },
  marginLeft: {
    marginLeft: 10,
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

export default DLVerification;