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

interface PaymentMethod {
    id: string;
    type: 'card' | 'upi' | 'wallet';
    name: string;
    details: string;
    icon: string;
    isDefault: boolean;
    lastUsed?: string;
}

interface WalletBalance {
    amount: number;
    currency: string;
}

const PaymentMethodScreen: React.FC = () => {
    const router = useRouter();
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedPaymentType, setSelectedPaymentType] = useState<PaymentMethod['type']>('card');
    const [walletBalance] = useState<WalletBalance>({ amount: 150.75, currency: '₹' });
    
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
        {
            id: '1',
            type: 'card',
            name: 'HDFC Bank Card',
            details: '**** **** **** 1234',
            icon: 'credit-card',
            isDefault: true,
            lastUsed: '2 days ago',
        },
        {
            id: '2',
            type: 'upi',
            name: 'PhonePe UPI',
            details: 'aditya.raj@paytm',
            icon: 'qrcode',
            isDefault: false,
            lastUsed: '1 week ago',
        },
        {
            id: '3',
            type: 'wallet',
            name: 'Paytm Wallet',
            details: 'Balance: ₹245.50',
            icon: 'wallet',
            isDefault: false,
            lastUsed: '3 days ago',
        },
    ]);

    const [newPaymentMethod, setNewPaymentMethod] = useState({
        type: 'card' as PaymentMethod['type'],
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        holderName: '',
        upiId: '',
        walletPhone: '',
    });

    const handleBackPress = () => {
        router.push('/profile');
    };

    const handleSetDefault = (id: string) => {
        setPaymentMethods(methods =>
            methods.map(method => ({
                ...method,
                isDefault: method.id === id,
            }))
        );
        Alert.alert('Success', 'Default payment method updated!');
    };

    const handleDeletePaymentMethod = (id: string) => {
        Alert.alert(
            'Delete Payment Method',
            'Are you sure you want to remove this payment method?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        setPaymentMethods(methods => methods.filter(method => method.id !== id));
                    },
                },
            ]
        );
    };

    const handleAddPaymentMethod = () => {
        // Validation logic here
        if (selectedPaymentType === 'card' && (!newPaymentMethod.cardNumber || !newPaymentMethod.expiryDate || !newPaymentMethod.cvv || !newPaymentMethod.holderName)) {
            Alert.alert('Error', 'Please fill all card details');
            return;
        }
        
        if (selectedPaymentType === 'upi' && !newPaymentMethod.upiId) {
            Alert.alert('Error', 'Please enter UPI ID');
            return;
        }

        // Add new payment method
        const newMethod: PaymentMethod = {
            id: Date.now().toString(),
            type: selectedPaymentType,
            name: selectedPaymentType === 'card' ? 'New Card' : 
                  selectedPaymentType === 'upi' ? 'UPI' : 'Wallet',
            details: selectedPaymentType === 'card' ? `**** **** **** ${newPaymentMethod.cardNumber.slice(-4)}` :
                     selectedPaymentType === 'upi' ? newPaymentMethod.upiId : 
                     `+91 ${newPaymentMethod.walletPhone}`,
            icon: selectedPaymentType === 'card' ? 'credit-card' :
                  selectedPaymentType === 'upi' ? 'qrcode' : 'wallet',
            isDefault: false,
        };

        setPaymentMethods([...paymentMethods, newMethod]);
        setShowAddModal(false);
        setNewPaymentMethod({
            type: 'card',
            cardNumber: '',
            expiryDate: '',
            cvv: '',
            holderName: '',
            upiId: '',
            walletPhone: '',
        });
        Alert.alert('Success', 'Payment method added successfully!');
    };

    const getPaymentMethodIcon = (type: PaymentMethod['type']) => {
        switch (type) {
            case 'card':
                return 'credit-card';
            case 'upi':
                return 'qrcode';
            case 'wallet':
                return 'wallet';
            default:
                return 'credit-card';
        }
    };

    const getPaymentMethodColor = (type: PaymentMethod['type']) => {
        switch (type) {
            case 'card':
                return '#2196F3';
            case 'upi':
                return '#FF9800';
            case 'wallet':
                return '#4CAF50';
            default:
                return '#2196F3';
        }
    };

    const renderPaymentMethod = (method: PaymentMethod) => (
        <View key={method.id} style={styles.paymentMethodItem}>
            <View style={styles.paymentMethodHeader}>
                <View style={styles.paymentMethodInfo}>
                    <View style={[styles.paymentIcon, { backgroundColor: getPaymentMethodColor(method.type) + '20' }]}>
                        <MaterialCommunityIcons
                            name={getPaymentMethodIcon(method.type) as any}
                            size={20}
                            color={getPaymentMethodColor(method.type)}
                        />
                    </View>
                    <View style={styles.paymentDetails}>
                        <View style={styles.paymentNameRow}>
                            <Text style={styles.paymentName}>{method.name}</Text>
                            {method.isDefault && (
                                <View style={styles.defaultBadge}>
                                    <Text style={styles.defaultBadgeText}>Default</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.paymentDetailsText}>{method.details}</Text>
                        {method.lastUsed && (
                            <Text style={styles.lastUsedText}>Last used: {method.lastUsed}</Text>
                        )}
                    </View>
                </View>
            </View>
            
            <View style={styles.paymentActions}>
                {!method.isDefault && (
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleSetDefault(method.id)}
                    >
                        <MaterialCommunityIcons name="check-circle-outline" size={18} color="#00C853" />
                        <Text style={styles.actionButtonText}>Set Default</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.actionButton}>
                    <MaterialCommunityIcons name="pencil-outline" size={18} color="#FF6B35" />
                    <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDeletePaymentMethod(method.id)}
                >
                    <MaterialCommunityIcons name="delete-outline" size={18} color="#F44336" />
                    <Text style={[styles.actionButtonText, { color: '#F44336' }]}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderAddPaymentForm = () => {
        switch (selectedPaymentType) {
            case 'card':
                return (
                    <View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Card Number</Text>
                            <TextInput
                                style={styles.textInput}
                                value={newPaymentMethod.cardNumber}
                                onChangeText={(text) => setNewPaymentMethod({ ...newPaymentMethod, cardNumber: text })}
                                placeholder="1234 5678 9012 3456"
                                keyboardType="numeric"
                                maxLength={19}
                            />
                        </View>
                        <View style={styles.inputRow}>
                            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                                <Text style={styles.inputLabel}>Expiry Date</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={newPaymentMethod.expiryDate}
                                    onChangeText={(text) => setNewPaymentMethod({ ...newPaymentMethod, expiryDate: text })}
                                    placeholder="MM/YY"
                                    keyboardType="numeric"
                                    maxLength={5}
                                />
                            </View>
                            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                                <Text style={styles.inputLabel}>CVV</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={newPaymentMethod.cvv}
                                    onChangeText={(text) => setNewPaymentMethod({ ...newPaymentMethod, cvv: text })}
                                    placeholder="123"
                                    keyboardType="numeric"
                                    maxLength={3}
                                    secureTextEntry
                                />
                            </View>
                        </View>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Cardholder Name</Text>
                            <TextInput
                                style={styles.textInput}
                                value={newPaymentMethod.holderName}
                                onChangeText={(text) => setNewPaymentMethod({ ...newPaymentMethod, holderName: text })}
                                placeholder="John Doe"
                            />
                        </View>
                    </View>
                );
            case 'upi':
                return (
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>UPI ID</Text>
                        <TextInput
                            style={styles.textInput}
                            value={newPaymentMethod.upiId}
                            onChangeText={(text) => setNewPaymentMethod({ ...newPaymentMethod, upiId: text })}
                            placeholder="yourname@paytm"
                        />
                    </View>
                );
            case 'wallet':
                return (
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Phone Number</Text>
                        <TextInput
                            style={styles.textInput}
                            value={newPaymentMethod.walletPhone}
                            onChangeText={(text) => setNewPaymentMethod({ ...newPaymentMethod, walletPhone: text })}
                            placeholder="9876543210"
                            keyboardType="phone-pad"
                            maxLength={10}
                        />
                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                    <MaterialCommunityIcons name="chevron-left" size={28} color="#FF6B35" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Payment Methods</Text>
                <TouchableOpacity 
                    style={styles.addButton}
                    onPress={() => setShowAddModal(true)}
                >
                    <MaterialCommunityIcons name="plus" size={24} color="#FF6B35" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Wallet Balance Section */}
                <View style={styles.walletSection}>
                    <View style={styles.walletHeader}>
                        <MaterialCommunityIcons name="wallet" size={24} color="#4CAF50" />
                        <Text style={styles.walletTitle}>Wallet Balance</Text>
                    </View>
                    <View style={styles.walletBalance}>
                        <Text style={styles.balanceAmount}>
                            {walletBalance.currency}{walletBalance.amount.toFixed(2)}
                        </Text>
                        <TouchableOpacity style={styles.addMoneyButton}>
                            <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
                            <Text style={styles.addMoneyText}>Add Money</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Payment Methods Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Your Payment Methods</Text>
                    {paymentMethods.map(renderPaymentMethod)}
                </View>
            </ScrollView>

            {/* Add Payment Method Modal */}
            <Modal
                visible={showAddModal}
                animationType="slide"
                presentationStyle="pageSheet"
            >
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity onPress={() => setShowAddModal(false)}>
                            <MaterialCommunityIcons name="close" size={24} color="#333" />
                        </TouchableOpacity>
                        <Text style={styles.modalTitle}>Add Payment Method</Text>
                        <View style={{ width: 24 }} />
                    </View>

                    <ScrollView style={styles.modalContent}>
                        {/* Payment Type Selection */}
                        <View style={styles.paymentTypeSection}>
                            <Text style={styles.sectionTitle}>Select Payment Type</Text>
                            <View style={styles.paymentTypeButtons}>
                                {(['card', 'upi', 'wallet'] as const).map((type) => (
                                    <TouchableOpacity
                                        key={type}
                                        style={[
                                            styles.paymentTypeButton,
                                            selectedPaymentType === type && styles.paymentTypeButtonActive
                                        ]}
                                        onPress={() => setSelectedPaymentType(type)}
                                    >
                                        <MaterialCommunityIcons
                                            name={getPaymentMethodIcon(type) as any}
                                            size={24}
                                            color={selectedPaymentType === type ? '#FFFFFF' : getPaymentMethodColor(type)}
                                        />
                                        <Text style={[
                                            styles.paymentTypeButtonText,
                                            selectedPaymentType === type && styles.paymentTypeButtonTextActive
                                        ]}>
                                            {type.charAt(0).toUpperCase() + type.slice(1)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Form Fields */}
                        <View style={styles.formSection}>
                            {renderAddPaymentForm()}
                        </View>
                    </ScrollView>

                    <View style={styles.modalFooter}>
                        <TouchableOpacity 
                            style={styles.addMethodButton}
                            onPress={handleAddPaymentMethod}
                        >
                            <Text style={styles.addMethodButtonText}>Add Payment Method</Text>
                        </TouchableOpacity>
                    </View>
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
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    addButton: {
        padding: 8,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    walletSection: {
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
    },
    walletHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    walletTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginLeft: 8,
    },
    walletBalance: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    balanceAmount: {
        fontSize: 24,
        fontWeight: '700',
        color: '#4CAF50',
    },
    addMoneyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FF6B35',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
    },
    addMoneyText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 4,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 16,
    },
    paymentMethodItem: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    paymentMethodHeader: {
        marginBottom: 12,
    },
    paymentMethodInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    paymentIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    paymentDetails: {
        flex: 1,
    },
    paymentNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    paymentName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    defaultBadge: {
        backgroundColor: '#E8F5E8',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        marginLeft: 8,
    },
    defaultBadgeText: {
        fontSize: 12,
        color: '#4CAF50',
        fontWeight: '500',
    },
    paymentDetailsText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
    },
    lastUsedText: {
        fontSize: 12,
        color: '#999',
    },
    paymentActions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    actionButtonText: {
        fontSize: 12,
        color: '#666',
        marginLeft: 4,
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
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    modalContent: {
        flex: 1,
        padding: 16,
    },
    paymentTypeSection: {
        marginBottom: 24,
    },
    paymentTypeButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    paymentTypeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
    },
    paymentTypeButtonActive: {
        backgroundColor: '#FF6B35',
        borderColor: '#FF6B35',
    },
    paymentTypeButtonText: {
        fontSize: 14,
        color: '#333',
        marginLeft: 8,
        fontWeight: '500',
    },
    paymentTypeButtonTextActive: {
        color: '#FFFFFF',
    },
    formSection: {
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#333',
        marginBottom: 8,
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#FFFFFF',
    },
    inputRow: {
        flexDirection: 'row',
    },
    modalFooter: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    addMethodButton: {
        backgroundColor: '#FF6B35',
        borderRadius: 8,
        paddingVertical: 16,
        alignItems: 'center',
    },
    addMethodButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default PaymentMethodScreen;