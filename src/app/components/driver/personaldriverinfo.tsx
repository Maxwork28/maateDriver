import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { driverRegistrationApi, driverProfileApi } from "../../../services/driverApi";

const { width } = Dimensions.get("window");

export interface PersonalDetailsData {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  dob?: string;
  state: string;
  city: string;
  pinCode: string;
  address: string;
  dateOfBirth: Date | null;
  profileImage: string | null;
}

interface PersonalDetailsFormProps {
  onDataChange: (data: PersonalDetailsData) => void;
  initialData?: Partial<PersonalDetailsData>;
  onSubmit?: (success: boolean, message: string) => void;
}

const PersonalDetailsForm: React.FC<PersonalDetailsFormProps> = ({
  onDataChange,
  initialData,
  onSubmit,
}) => {
  const [formData, setFormData] = useState<PersonalDetailsData>({
    firstName: initialData?.firstName || "",
    lastName: initialData?.lastName || "",
    phoneNumber: initialData?.phoneNumber || "",
    email: initialData?.email || "",
    state: initialData?.state || "",
    city: initialData?.city || "",
    pinCode: initialData?.pinCode || "",
    address: initialData?.address || "",
    dateOfBirth: initialData?.dateOfBirth || null,
    profileImage: initialData?.profileImage || null,
  });
  const router = useRouter();
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [showStateDropdown, setShowStateDropdown] = useState<boolean>(false);
  const [showCityDropdown, setShowCityDropdown] = useState<boolean>(false);
  const [imagePickerModal, setImagePickerModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load existing driver data on component mount
  useEffect(() => {
    const loadDriverData = async () => {
      console.log('📱 PERSONAL DETAILS FORM - Loading driver data...');
      try {
        const response = await driverProfileApi.getProfile();
        console.log('📱 PERSONAL DETAILS FORM - Driver profile response:', response);
        
        if (response.success && response.data) {
          const driverData = response.data;
          console.log('📱 PERSONAL DETAILS FORM - Setting form data from driver profile:', driverData);
          
          const newFormData = {
            firstName: driverData.firstName || "",
            lastName: driverData.lastName || "",
            phoneNumber: driverData.phone || "",
            email: driverData.email || "",
            dob: driverData.dob || "",
            state: driverData.state || "",
            city: driverData.city || "",
            pinCode: driverData.pincode || "",
            address: driverData.address || "",
            dateOfBirth: driverData.dob ? new Date(driverData.dob) : null,
            profileImage: driverData.profileImage || null,
          };
          
          setFormData(newFormData);
          onDataChange(newFormData);
          console.log('📱 PERSONAL DETAILS FORM - Form data updated with driver profile');
        } else {
          // No data retrieved, set all fields to empty
          console.log('📱 PERSONAL DETAILS FORM - No data retrieved, setting empty fields');
          const emptyFormData = {
            firstName: "",
            lastName: "",
            phoneNumber: "",
            email: "",
            dob: "",
            state: "",
            city: "",
            pinCode: "",
            address: "",
            dateOfBirth: null,
            profileImage: null,
          };
          
          setFormData(emptyFormData);
          onDataChange(emptyFormData);
          console.log('📱 PERSONAL DETAILS FORM - Form data set to empty values');
        }
      } catch (error) {
        console.error('📱 PERSONAL DETAILS FORM - Error loading driver data:', error);
        // Set empty values on error as well
        const emptyFormData = {
          firstName: "",
          lastName: "",
          phoneNumber: "",
          email: "",
          dob: "",
          state: "",
          city: "",
          pinCode: "",
          address: "",
          dateOfBirth: null,
          profileImage: null,
        };
        
        setFormData(emptyFormData);
        onDataChange(emptyFormData);
        console.log('📱 PERSONAL DETAILS FORM - Form data set to empty values due to error');
      } finally {
        setIsLoading(false);
      }
    };

    loadDriverData();
  }, []);

  const states: string[] = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "U.P",
    "Uttarakhand",
    "West Bengal",
  ];

  const cities: Record<string, string[]> = {
    "U.P": [
      "Agra",
      "Allahabad",
      "Bareilly",
      "Ghaziabad",
      "Kanpur",
      "Lucknow",
      "Meerut",
      "Noida",
      "Varanasi",
    ],
    Maharashtra: [
      "Mumbai",
      "Pune",
      "Nagpur",
      "Nashik",
      "Aurangabad",
      "Solapur",
    ],
    Karnataka: ["Bangalore", "Mysore", "Hubli", "Mangalore", "Belgaum"],
    "Tamil Nadu": [
      "Chennai",
      "Coimbatore",
      "Madurai",
      "Tiruchirappalli",
      "Salem",
    ],
    Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar"],
    Haryana: ["Gurgaon", "Faridabad", "Panipat", "Ambala", "Karnal"],
    Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
    Rajasthan: ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Udaipur"],
    "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri"],
  };

  const requestPermissions = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please grant camera roll permissions to upload images."
      );
      return false;
    }
    return true;
  };

  const pickImageFromGallery = async (): Promise<void> => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const newData = { ...formData, profileImage: result.assets[0].uri };
      setFormData(newData);
      onDataChange(newData);
      console.log('📱 PERSONAL DETAILS FORM - Profile image selected from gallery:', result.assets[0].uri);
    }
    setImagePickerModal(false);
  };

  const takePicture = async (): Promise<void> => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please grant camera permissions to take pictures."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const newData = { ...formData, profileImage: result.assets[0].uri };
      setFormData(newData);
      onDataChange(newData);
      console.log('📱 PERSONAL DETAILS FORM - Profile image taken with camera:', result.assets[0].uri);
    }
    setImagePickerModal(false);
  };

  const handleInputChange = (
    field: keyof PersonalDetailsData,
    value: string | Date
  ): void => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    onDataChange(newData);
  };

  const handleDateChange = (event: any, selectedDate?: Date): void => {
    setShowDatePicker(false);
    if (selectedDate) {
      const newData = { 
        ...formData, 
        dateOfBirth: selectedDate,
        dob: selectedDate.toISOString() // Use full ISO string format
      };
      setFormData(newData);
      onDataChange(newData);
      console.log('📱 PERSONAL DETAILS FORM - Date changed:', {
        dateOfBirth: selectedDate,
        dob: selectedDate.toISOString()
      });
    }
  };

  const handleStateChange = (selectedState: string): void => {
    const newData = {
      ...formData,
      state: selectedState,
      city: "", // Reset city when state changes
    };
    setFormData(newData);
    onDataChange(newData);
    setShowStateDropdown(false);
  };

  const handleCityChange = (selectedCity: string): void => {
    const newData = { ...formData, city: selectedCity };
    setFormData(newData);
    onDataChange(newData);
    setShowCityDropdown(false);
  };

  // API Integration function
  const handleSubmitToAPI = async (): Promise<void> => {
    console.log('📱 PERSONAL DETAILS FORM - handleSubmitToAPI called with formData:', formData);
    console.log('📱 PERSONAL DETAILS FORM - Current form state:', {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      dateOfBirth: formData.dateOfBirth,
      dob: formData.dob,
      state: formData.state,
      city: formData.city,
      pinCode: formData.pinCode,
      address: formData.address,
      profileImage: formData.profileImage
    });
    
    // Validate required fields
    if (!formData.firstName || !formData.lastName || !formData.email) {
      console.log('📱 PERSONAL DETAILS FORM - Validation failed, missing required fields');
      Alert.alert("Error", "Please fill in all required fields (First Name, Last Name, Email)");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Create FormData for multipart/form-data (to handle image uploads)
      const formDataToSend = new FormData();
      
      // Add text fields
      formDataToSend.append('firstName', formData.firstName.trim());
      formDataToSend.append('lastName', formData.lastName.trim());
      formDataToSend.append('email', formData.email.trim());
      formDataToSend.append('state', formData.state.trim());
      formDataToSend.append('city', formData.city.trim());
      formDataToSend.append('pincode', formData.pinCode.trim());
      formDataToSend.append('address', formData.address.trim());
      
      // Add date of birth if available (check both dateOfBirth and dob fields)
      if (formData.dateOfBirth) {
        formDataToSend.append('dob', formData.dateOfBirth.toISOString());
      } else if (formData.dob) {
        formDataToSend.append('dob', formData.dob);
      }
      
      // Add profile image if available
      if (formData.profileImage && formData.profileImage.startsWith('file://')) {
        // Convert local file URI to blob for upload
        const imageUri = formData.profileImage;
        const imageName = imageUri.split('/').pop() || 'profile.jpg';
        const imageType = 'image/jpeg'; // Default type
        
        formDataToSend.append('profileImage', {
          uri: imageUri,
          type: imageType,
          name: imageName,
        } as any);
      }

      // Debug: Log what's being sent
      console.log('📱 PERSONAL DETAILS FORM - Form data being sent:', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        dateOfBirth: formData.dateOfBirth,
        dob: formData.dob,
        state: formData.state,
        city: formData.city,
        pincode: formData.pinCode,
        address: formData.address,
        profileImage: formData.profileImage ? 'Image selected' : 'No image'
      });
      
      console.log('📱 PERSONAL DETAILS FORM - Calling API with FormData:', formDataToSend);
      
      // Use the registration API for personal details
      const response = await driverRegistrationApi.updatePersonalDetails(formDataToSend);
      
      console.log('📱 PERSONAL DETAILS FORM - API response:', response);
      
      if (response.success) {
        console.log('📱 PERSONAL DETAILS FORM - Personal details updated successfully');
        Alert.alert(
          "Success", 
          "Personal details updated successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                if (onSubmit) {
                  onSubmit(true, "Personal details updated successfully");
                }
              }
            }
          ]
        );
      } else {
        console.log('📱 PERSONAL DETAILS FORM - API returned error:', response.message);
        Alert.alert("Error", response.message || "Failed to update personal details");
        if (onSubmit) {
          onSubmit(false, response.message || "Failed to update personal details");
        }
      }
    } catch (error: any) {
      console.error('📱 PERSONAL DETAILS FORM - API call error:', error);
      const errorMessage = error.message || "Failed to update personal details";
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
          <Text style={styles.loadingText}>Loading your profile...</Text>
        </View>
      ) : (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Profile Image Section */}
        <View style={styles.imageContainer}>
          <TouchableOpacity
            style={styles.imageWrapper}
            onPress={() => setImagePickerModal(true)}
          >
            {formData.profileImage ? (
              <Image
                source={{ uri: formData.profileImage }}
                style={styles.profileImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.placeholderImage}>
                <MaterialCommunityIcons name="account" size={50} color="#666" />
              </View>
            )}
            <View style={styles.editIconContainer}>
              <MaterialCommunityIcons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View style={styles.formContainer}>
          {/* Name Fields */}
          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Text style={styles.label}>First Name</Text>
              <TextInput
                style={styles.input}
                value={formData.firstName}
                onChangeText={(text) => handleInputChange("firstName", text)}
                placeholder="Enter first name"
              />
            </View>
            <View style={styles.halfWidth}>
              <Text style={styles.label}>Last Name</Text>
              <TextInput
                style={styles.input}
                value={formData.lastName}
                onChangeText={(text) => handleInputChange("lastName", text)}
                placeholder="Enter last name"
              />
            </View>
          </View>

          {/* Phone Number */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={formData.phoneNumber}
              onChangeText={(text) => handleInputChange("phoneNumber", text)}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
            />
          </View>

          {/* Email */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>E-mail</Text>
            <View style={styles.emailContainer}>
              <TextInput
                style={styles.emailInput}
                value={formData.email}
                onChangeText={(text) => handleInputChange("email", text)}
                placeholder="Enter email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.verifyButton}
                onPress={() =>
                  Alert.alert("Verify", "Email verification sent!")
                }
              >
                <Text style={styles.verifyText}>Verify</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Date of Birth */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Date of Birth</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateText}>
                {formData.dateOfBirth ? formData.dateOfBirth.toLocaleDateString() : (formData.dob ? new Date(formData.dob).toLocaleDateString() : "DD/MM/YYYY")}
              </Text>
              <MaterialCommunityIcons name="calendar" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Location Fields */}
          <View style={styles.row}>
            <View style={styles.thirdWidth}>
              <Text style={styles.label}>State</Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowStateDropdown(true)}
              >
                <Text style={styles.dropdownText}>{formData.state}</Text>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={20}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
            <View style={styles.thirdWidth}>
              <Text style={styles.label}>City</Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowCityDropdown(true)}
                disabled={!formData.state}
              >
                <Text style={styles.dropdownText}>{formData.city}</Text>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={20}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
            <View style={styles.thirdWidth}>
              <Text style={styles.label}>PIN Code</Text>
              <TextInput
                style={styles.input}
                value={formData.pinCode}
                onChangeText={(text) => handleInputChange("pinCode", text)}
                placeholder="PIN Code"
                keyboardType="numeric"
                maxLength={6}
              />
            </View>
          </View>

          {/* Address */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Address</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.address}
              onChangeText={(text) => handleInputChange("address", text)}
              placeholder="Enter complete address"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Submit Button */}
          <View style={styles.submitContainer}>
            <TouchableOpacity
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
              onPress={handleSubmitToAPI}
              disabled={isSubmitting}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "Updating..." : "Update Personal Details"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Picker Modal */}
        {showDatePicker && (
          <DateTimePicker
            value={formData.dateOfBirth || (formData.dob ? new Date(formData.dob) : new Date())}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}
      </ScrollView>
      )}

      {/* State Dropdown Modal */}
      <Modal
        visible={showStateDropdown}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStateDropdown(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select State</Text>
              <TouchableOpacity onPress={() => setShowStateDropdown(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.optionsList}>
              {states.map((state) => (
                <TouchableOpacity
                  key={state}
                  style={styles.option}
                  onPress={() => handleStateChange(state)}
                >
                  <Text style={styles.optionText}>{state}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* City Dropdown Modal */}
      <Modal
        visible={showCityDropdown}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCityDropdown(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select City</Text>
              <TouchableOpacity onPress={() => setShowCityDropdown(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.optionsList}>
              {cities[formData.state]?.map((city) => (
                <TouchableOpacity
                  key={city}
                  style={styles.option}
                  onPress={() => handleCityChange(city)}
                >
                  <Text style={styles.optionText}>{city}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Image Picker Modal */}
      <Modal
        visible={imagePickerModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setImagePickerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.imagePickerContent}>
            <Text style={styles.modalTitle}>Select Image</Text>
            <TouchableOpacity style={styles.imageOption} onPress={takePicture}>
              <MaterialCommunityIcons name="camera" size={24} color="#FF5722" />
              <Text style={styles.imageOptionText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.imageOption}
              onPress={pickImageFromGallery}
            >
              <MaterialCommunityIcons name="image" size={24} color="#FF5722" />
              <Text style={styles.imageOptionText}>Choose from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelOption}
              onPress={() => setImagePickerModal(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
 header: {
    display:'flex',
    flexDirection:'row',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "ios" ? 20 : 30,
    paddingBottom: 20,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FF5722",
  },
  imageContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  imageWrapper: {
    position: "relative",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#FF5722",
  },
  placeholderImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#FF5722",
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
  },
  editIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#FF5722",
    borderRadius: 15,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  formContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Add bottom padding to prevent overlap with fixed button
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  halfWidth: {
    width: "48%",
  },
  thirdWidth: {
    width: "32%",
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: "#333",
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#fff",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  emailContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  emailInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#fff",
    marginRight: 8,
  },
  verifyButton: {
    borderWidth: 1,
    borderColor: "#FF5722",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  verifyText: {
    color: "#FF5722",
    fontSize: 14,
    fontWeight: "500",
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  dateText: {
    fontSize: 16,
    color: "#333",
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  optionsList: {
    maxHeight: 400,
  },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  optionText: {
    fontSize: 16,
    color: "#333",
  },
  imagePickerContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  imageOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  imageOptionText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 16,
  },
  cancelOption: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 10,
  },
  cancelText: {
    fontSize: 16,
    color: "#666",
  },
  submitContainer: {
    marginTop: 30,
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: "#FF5722",
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
});

export default PersonalDetailsForm;
