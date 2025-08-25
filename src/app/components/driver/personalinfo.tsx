import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from "expo-image-picker";
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface PersonalInfo {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    gender: string;
    emergencyContact: string;
}

interface ImageAsset {
    uri: string;
    type?: string;
    fileName?: string;
    fileSize?: number;
}

const PersonalInfoScreen: React.FC = () => {
    const router = useRouter();
    const [isEditing, setIsEditing] = useState(false);
    const [profileImage, setProfileImage] = useState<ImageAsset | null>(null);
    const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
        firstName: 'Aditya',
        lastName: 'Raj',
        email: 'aditya.raj@example.com',
        phone: '+91 98765 43210',
        dateOfBirth: '15/08/1995',
        gender: 'Male',
        emergencyContact: '+91 98765 43211'
    });

    const handleBackPress = () => {
        router.push('/profile');
    };

    const handleEditPress = () => {
        setIsEditing(!isEditing);
    };

    const handleSave = () => {
        setIsEditing(false);
        Alert.alert('Success', 'Your personal information has been updated successfully!');
    };

    const handleChangeProfilePhoto = () => {
        Alert.alert(
            'Change Profile Photo',
            'Choose an option',
            [
                { text: 'Camera', onPress: () => openCamera() },
                { text: 'Gallery', onPress: () => openGallery() },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    const openCamera = async (): Promise<void> => {
        try {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== "granted") {
                Alert.alert("Permission Required", "Sorry, we need camera permissions to take photos!");
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1], // Square aspect ratio for profile photo
                quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets[0]) {
                const imageAsset: ImageAsset = {
                    uri: result.assets[0].uri,
                    type: "image/jpeg",
                    fileName: `profile_${Date.now()}.jpg`,
                    fileSize: result.assets[0].fileSize,
                };
                setProfileImage(imageAsset);
            }
        } catch (error) {
            console.log("Camera error:", error);
            Alert.alert("Error", "Failed to open camera. Please try again.");
        }
    };

    const openGallery = async (): Promise<void> => {
        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== "granted") {
                Alert.alert("Permission Required", "Sorry, we need gallery permissions to select photos!");
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1], // Square aspect ratio for profile photo
                quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets[0]) {
                const imageAsset: ImageAsset = {
                    uri: result.assets[0].uri,
                    type: "image/jpeg",
                    fileName: `profile_${Date.now()}.jpg`,
                    fileSize: result.assets[0].fileSize,
                };
                setProfileImage(imageAsset);
            }
        } catch (error) {
            console.log("Gallery error:", error);
            Alert.alert("Error", "Failed to open gallery. Please try again.");
        }
    };

    const renderInfoField = (label: string, value: string, field: keyof PersonalInfo, icon: string) => (
        <View style={styles.infoField} key={field}>
            <View style={styles.fieldHeader}>
                <MaterialCommunityIcons name={icon as any} size={20} color="#FF6B35" />
                <Text style={styles.fieldLabel}>{label}</Text>
            </View>
            {isEditing ? (
                <TextInput
                    style={styles.textInput}
                    value={value}
                    onChangeText={(text) => setPersonalInfo({ ...personalInfo, [field]: text })}
                    placeholder={`Enter ${label.toLowerCase()}`}
                />
            ) : (
                <Text style={styles.fieldValue}>{value}</Text>
            )}
        </View>
    );

    const getProfileImageSource = () => {
        if (profileImage) {
            return { uri: profileImage.uri };
        }
        // Default profile image from Unsplash
        return {
            uri: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80'
        };
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                    <MaterialCommunityIcons name="chevron-left" size={28} color="#FF6B35" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Personal Info</Text>
                <TouchableOpacity onPress={handleEditPress} style={styles.editButton}>
                    <MaterialCommunityIcons 
                        name={isEditing ? "check" : "pencil"} 
                        size={24} 
                        color="#FF6B35" 
                    />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Profile Photo Section */}
                <View style={styles.profileSection}>
                    <View style={styles.profileImageContainer}>
                        <Image
                            source={getProfileImageSource()}
                            style={styles.profileImage}
                            onError={(error) => {
                                console.log("Profile image load error:", error);
                            }}
                        />
                        <TouchableOpacity 
                            style={styles.cameraButton}
                            onPress={handleChangeProfilePhoto}
                        >
                            <MaterialCommunityIcons name="camera" size={20} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity onPress={handleChangeProfilePhoto}>
                        <Text style={styles.changePhotoText}>Change Profile Photo</Text>
                    </TouchableOpacity>
                    {profileImage && (
                        <Text style={styles.imageInfo}>
                            {profileImage.fileName} 
                            {profileImage.fileSize && ` • ${Math.round(profileImage.fileSize / 1024)} KB`}
                        </Text>
                    )}
                </View>

                {/* Personal Information */}
                <View style={styles.infoContainer}>
                    <Text style={styles.sectionTitle}>Personal Information</Text>
                    
                    {renderInfoField('First Name', personalInfo.firstName, 'firstName', 'account')}
                    {renderInfoField('Last Name', personalInfo.lastName, 'lastName', 'account')}
                    {renderInfoField('Email', personalInfo.email, 'email', 'email')}
                    {renderInfoField('Phone', personalInfo.phone, 'phone', 'phone')}
                    {renderInfoField('Date of Birth', personalInfo.dateOfBirth, 'dateOfBirth', 'calendar')}
                    {renderInfoField('Gender', personalInfo.gender, 'gender', 'gender-male-female')}
                    {renderInfoField('Emergency Contact', personalInfo.emergencyContact, 'emergencyContact', 'phone-alert')}
                </View>

                {/* Action Buttons */}
                {isEditing && (
                    <View style={styles.actionButtons}>
                        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                            <Text style={styles.saveButtonText}>Save Changes</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={styles.cancelButton} 
                            onPress={() => setIsEditing(false)}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Account Settings */}
                <View style={styles.accountSection}>
                    <Text style={styles.sectionTitle}>Account Settings</Text>
                    
                    <TouchableOpacity style={styles.settingItem}>
                        <MaterialCommunityIcons name="key" size={20} color="#FF6B35" />
                        <Text style={styles.settingText}>Change Password</Text>
                        <MaterialCommunityIcons name="chevron-right" size={20} color="#CCCCCC" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.settingItem}>
                        <MaterialCommunityIcons name="shield-check" size={20} color="#00C853" />
                        <Text style={styles.settingText}>Two-Factor Authentication</Text>
                        <MaterialCommunityIcons name="chevron-right" size={20} color="#CCCCCC" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.settingItem}>
                        <MaterialCommunityIcons name="delete" size={20} color="#F44336" />
                        <Text style={[styles.settingText, { color: '#F44336' }]}>Delete Account</Text>
                        <MaterialCommunityIcons name="chevron-right" size={20} color="#CCCCCC" />
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#FF6B35',
    },
    editButton: {
        padding: 8,
    },
    scrollView: {
        flex: 1,
    },
    profileSection: {
        alignItems: 'center',
        paddingVertical: 30,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    profileImageContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    cameraButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#FF6B35',
        borderRadius: 15,
        width: 30,
        height: 30,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    changePhotoText: {
        color: '#FF6B35',
        fontSize: 16,
        fontWeight: '500',
    },
    imageInfo: {
        fontSize: 12,
        color: '#666666',
        marginTop: 8,
        textAlign: 'center',
    },
    infoContainer: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333333',
        marginBottom: 20,
    },
    infoField: {
        marginBottom: 20,
    },
    fieldHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    fieldLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#666666',
        marginLeft: 8,
    },
    fieldValue: {
        fontSize: 16,
        color: '#333333',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#F8F9FA',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    textInput: {
        fontSize: 16,
        color: '#333333',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#FF6B35',
    },
    actionButtons: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 10,
        gap: 12,
    },
    saveButton: {
        flex: 1,
        backgroundColor: '#FF6B35',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    cancelButton: {
        flex: 1,
        backgroundColor: '#F0F0F0',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#666666',
        fontSize: 16,
        fontWeight: '600',
    },
    accountSection: {
        padding: 20,
        marginTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    settingText: {
        flex: 1,
        fontSize: 16,
        color: '#333333',
        marginLeft: 12,
    },
});

export default PersonalInfoScreen;