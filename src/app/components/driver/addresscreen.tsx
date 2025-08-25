import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface Address {
    id: number;
    type: 'home' | 'work' | 'other';
    name: string;
    address: string;
    city: string;
    pincode: string;
    isDefault: boolean;
}

const AddressesScreen: React.FC = () => {
    const router = useRouter();
    const [addresses, setAddresses] = useState<Address[]>([
        {
            id: 1,
            type: 'home',
            name: 'Home',
            address: 'H-70, Sector 63, Noida',
            city: 'Noida, Uttar Pradesh',
            pincode: '201301',
            isDefault: true,
        },
        {
            id: 2,
            type: 'work',
            name: 'Office',
            address: 'Tower A, DLF Cyber City, Phase 2',
            city: 'Gurgaon, Haryana',
            pincode: '122002',
            isDefault: false,
        },
    ]);

    const [showAddModal, setShowAddModal] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);
    const [newAddress, setNewAddress] = useState<Omit<Address, 'id'>>({
        type: 'home',
        name: '',
        address: '',
        city: '',
        pincode: '',
        isDefault: false,
    });

    const handleBackPress = () => {
        router.push('/profile');
    };

    const handleAddAddress = () => {
        if (!newAddress.name || !newAddress.address || !newAddress.city || !newAddress.pincode) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        if (editingAddress) {
            // Update existing address
            let updatedAddresses = addresses.map(addr => 
                addr.id === editingAddress.id 
                    ? { ...newAddress, id: editingAddress.id }
                    : addr
            );

            // If this is set as default, update all other addresses to not be default
            if (newAddress.isDefault) {
                updatedAddresses = updatedAddresses.map(addr => ({
                    ...addr,
                    isDefault: addr.id === editingAddress.id,
                }));
            }

            setAddresses(updatedAddresses);
            Alert.alert('Success', 'Address updated successfully!');
        } else {
            const id = Math.max(...addresses.map(a => a.id), 0) + 1;
            let addressToAdd = { ...newAddress, id };

            // If this is set as default, update all other addresses to not be default
            if (newAddress.isDefault) {
                setAddresses(prev => [
                    ...prev.map(addr => ({ ...addr, isDefault: false })),
                    addressToAdd
                ]);
            } else {
                setAddresses(prev => [...prev, addressToAdd]);
            }

            Alert.alert('Success', 'Address added successfully!');
        }

        // Reset form
        setNewAddress({
            type: 'home',
            name: '',
            address: '',
            city: '',
            pincode: '',
            isDefault: false,
        });
        setEditingAddress(null);
        setShowAddModal(false);
    };

    const handleDeleteAddress = (id: number) => {
        const addressToDelete = addresses.find(addr => addr.id === id);
        
        if (addressToDelete?.isDefault && addresses.length > 1) {
            Alert.alert(
                'Cannot Delete Default Address',
                'Please set another address as default before deleting this one.',
                [{ text: 'OK', style: 'default' }]
            );
            return;
        }

        Alert.alert(
            'Delete Address',
            'Are you sure you want to delete this address?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        setAddresses(addresses.filter(addr => addr.id !== id));
                    },
                },
            ]
        );
    };

    const handleSetDefault = (id: number) => {
        setAddresses(addresses.map(addr => ({
            ...addr,
            isDefault: addr.id === id,
        })));
    };

    const handleEditAddress = (address: Address) => {
        setEditingAddress(address);
        setNewAddress({
            type: address.type,
            name: address.name,
            address: address.address,
            city: address.city,
            pincode: address.pincode,
            isDefault: address.isDefault,
        });
        setShowAddModal(true);
    };

    const handleCancelEdit = () => {
        setEditingAddress(null);
        setNewAddress({
            type: 'home',
            name: '',
            address: '',
            city: '',
            pincode: '',
            isDefault: false,
        });
        setShowAddModal(false);
    };

    const getAddressIcon = (type: Address['type']) => {
        switch (type) {
            case 'home':
                return 'home';
            case 'work':
                return 'office-building';
            default:
                return 'map-marker';
        }
    };

    const getAddressColor = (type: Address['type']) => {
        switch (type) {
            case 'home':
                return '#FF6B35';
            case 'work':
                return '#2196F3';
            default:
                return '#9C27B0';
        }
    };

    const renderAddressItem = (address: Address) => (
        <View key={address.id} style={styles.addressItem}>
            <View style={styles.addressHeader}>
                <View style={styles.addressTypeContainer}>
                    <View style={[styles.addressIcon, { backgroundColor: getAddressColor(address.type) + '20' }]}>
                        <MaterialCommunityIcons
                            name={getAddressIcon(address.type) as any}
                            size={20}
                            color={getAddressColor(address.type)}
                        />
                    </View>
                    <View style={styles.addressInfo}>
                        <View style={styles.addressNameRow}>
                            <Text style={styles.addressName}>{address.name}</Text>
                            {address.isDefault && (
                                <View style={styles.defaultBadge}>
                                    <Text style={styles.defaultBadgeText}>Default</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.addressText}>{address.address}</Text>
                        <Text style={styles.addressCity}>{address.city} - {address.pincode}</Text>
                    </View>
                </View>
            </View>
            
            <View style={styles.addressActions}>
                {!address.isDefault && (
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleSetDefault(address.id)}
                    >
                        <MaterialCommunityIcons name="check-circle-outline" size={20} color="#00C853" />
                        <Text style={styles.actionButtonText}>Set Default</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleEditAddress(address)}
                >
                    <MaterialCommunityIcons name="pencil-outline" size={20} color="#FF6B35" />
                    <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDeleteAddress(address.id)}
                >
                    <MaterialCommunityIcons name="delete-outline" size={20} color="#F44336" />
                    <Text style={[styles.actionButtonText, { color: '#F44336' }]}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                    <MaterialCommunityIcons name="chevron-left" size={28} color="#FF6B35" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Addresses</Text>
                <TouchableOpacity onPress={() => setShowAddModal(true)} style={styles.addButton}>
                    <MaterialCommunityIcons name="plus" size={24} color="#FF6B35" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Section Header */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Saved Addresses</Text>
                    <Text style={styles.sectionDescription}>
                        Manage your delivery addresses
                    </Text>
                </View>

                {/* Address List */}
                <View style={styles.addressList}>
                    {addresses.map(renderAddressItem)}
                </View>

                {/* Add Address Button */}
                <TouchableOpacity
                    style={styles.addAddressButton}
                    onPress={() => setShowAddModal(true)}
                >
                    <MaterialCommunityIcons name="plus-circle" size={24} color="#FF6B35" />
                    <Text style={styles.addAddressButtonText}>Add New Address</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Add Address Modal */}
            <Modal
                visible={showAddModal}
                animationType="slide"
                presentationStyle="pageSheet"
            >
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity onPress={handleCancelEdit}>
                            <MaterialCommunityIcons name="close" size={24} color="#666666" />
                        </TouchableOpacity>
                        <Text style={styles.modalTitle}>
                            {editingAddress ? 'Edit Address' : 'Add New Address'}
                        </Text>
                        <TouchableOpacity onPress={handleAddAddress}>
                            <Text style={styles.saveText}>Save</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Address Type</Text>
                            <View style={styles.typeSelector}>
                                {(['home', 'work', 'other'] as const).map((type) => (
                                    <TouchableOpacity
                                        key={type}
                                        style={[
                                            styles.typeOption,
                                            newAddress.type === type && styles.typeOptionSelected,
                                        ]}
                                        onPress={() => setNewAddress({ ...newAddress, type })}
                                    >
                                        <Text
                                            style={[
                                                styles.typeOptionText,
                                                newAddress.type === type && styles.typeOptionTextSelected,
                                            ]}
                                        >
                                            {type.charAt(0).toUpperCase() + type.slice(1)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Address Name</Text>
                            <TextInput
                                style={styles.textInput}
                                value={newAddress.name}
                                onChangeText={(text) => setNewAddress({ ...newAddress, name: text })}
                                placeholder="e.g., Home, Office"
                                placeholderTextColor="#999999"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Full Address</Text>
                            <TextInput
                                style={[styles.textInput, styles.textAreaInput]}
                                value={newAddress.address}
                                onChangeText={(text) => setNewAddress({ ...newAddress, address: text })}
                                placeholder="House/Flat/Office No., Street, Area"
                                placeholderTextColor="#999999"
                                multiline
                                numberOfLines={3}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>City</Text>
                            <TextInput
                                style={styles.textInput}
                                value={newAddress.city}
                                onChangeText={(text) => setNewAddress({ ...newAddress, city: text })}
                                placeholder="City, State"
                                placeholderTextColor="#999999"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Pincode</Text>
                            <TextInput
                                style={styles.textInput}
                                value={newAddress.pincode}
                                onChangeText={(text) => setNewAddress({ ...newAddress, pincode: text })}
                                placeholder="6-digit pincode"
                                placeholderTextColor="#999999"
                                keyboardType="numeric"
                                maxLength={6}
                            />
                        </View>

                        <TouchableOpacity
                            style={styles.defaultToggle}
                            onPress={() => setNewAddress({ ...newAddress, isDefault: !newAddress.isDefault })}
                        >
                            <MaterialCommunityIcons
                                name={newAddress.isDefault ? "checkbox-marked" : "checkbox-blank-outline"}
                                size={20}
                                color="#FF6B35"
                            />
                            <Text style={styles.defaultToggleText}>Set as default address</Text>
                        </TouchableOpacity>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity 
                                style={styles.cancelButton}
                                onPress={handleCancelEdit}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.saveButton}
                                onPress={handleAddAddress}
                            >
                                <Text style={styles.saveButtonText}>
                                    {editingAddress ? 'Update Address' : 'Save Address'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </SafeAreaView>
            </Modal>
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
    addButton: {
        padding: 8,
    },
    scrollView: {
        flex: 1,
    },
    sectionHeader: {
        padding: 20,
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#333333',
        marginBottom: 8,
    },
    sectionDescription: {
        fontSize: 16,
        color: '#666666',
        textAlign: 'center',
        lineHeight: 22,
    },
    addressList: {
        padding: 16,
    },
    addressItem: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    addressHeader: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    addressTypeContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    addressIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    addressInfo: {
        flex: 1,
    },
    addressNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    addressName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333333',
        marginRight: 8,
    },
    defaultBadge: {
        backgroundColor: '#00C853',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    defaultBadgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '600',
    },
    addressText: {
        fontSize: 14,
        color: '#666666',
        marginBottom: 4,
        lineHeight: 20,
    },
    addressCity: {
        fontSize: 14,
        color: '#666666',
    },
    addressActions: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionButtonText: {
        fontSize: 12,
        color: '#666666',
        fontWeight: '500',
    },
    addAddressButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8F9FA',
        marginHorizontal: 16,
        paddingVertical: 20,
        borderRadius: 12,
        gap: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        marginBottom: 20,
    },
    addAddressButtonText: {
        fontSize: 16,
        color: '#FF6B35',
        fontWeight: '600',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333333',
    },
    saveText: {
        fontSize: 16,
        color: '#FF6B35',
        fontWeight: '600',
    },
    modalContent: {
        flex: 1,
        padding: 16,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#333333',
        marginBottom: 8,
    },
    typeSelector: {
        flexDirection: 'row',
        gap: 8,
    },
    typeOption: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        alignItems: 'center',
    },
    typeOptionSelected: {
        backgroundColor: '#FF6B35',
        borderColor: '#FF6B35',
    },
    typeOptionText: {
        fontSize: 14,
        color: '#666666',
        fontWeight: '500',
    },
    typeOptionTextSelected: {
        color: '#FFFFFF',
    },
    textInput: {
        fontSize: 16,
        color: '#333333',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#F8F9FA',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    textAreaInput: {
        height: 80,
        textAlignVertical: 'top',
    },
    defaultToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        gap: 8,
    },
    defaultToggleText: {
        fontSize: 16,
        color: '#333333',
        fontWeight: '500',
    },
    modalFooter: {
        flexDirection: 'row',
        gap: 12,
        paddingTop: 20,
        paddingBottom: 40,
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#666666',
        fontWeight: '600',
    },
    saveButton: {
        flex: 1,
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 8,
        backgroundColor: '#FF6B35',
        alignItems: 'center',
    },
    saveButtonText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '600',
    },
});

export default AddressesScreen;