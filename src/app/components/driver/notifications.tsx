import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface NotificationSetting {
    id: string;
    title: string;
    description: string;
    icon: string;
    iconColor: string;
    enabled: boolean;
    hasSubSettings?: boolean;
}

interface NotificationGroup {
    title: string;
    settings: NotificationSetting[];
}

const NotificationsScreen: React.FC = () => {
    const router = useRouter();
    const [notificationSettings, setNotificationSettings] = useState<NotificationGroup[]>([
        {
            title: 'Order Notifications',
            settings: [
                {
                    id: 'order_updates',
                    title: 'Order Updates',
                    description: 'Get notified about order status changes',
                    icon: 'package-variant',
                    iconColor: '#FF6B35',
                    enabled: true,
                    hasSubSettings: true,
                },
                {
                    id: 'delivery_updates',
                    title: 'Delivery Updates',
                    description: 'Real-time delivery tracking notifications',
                    icon: 'truck-delivery',
                    iconColor: '#00C853',
                    enabled: true,
                },
                {
                    id: 'payment_confirmations',
                    title: 'Payment Confirmations',
                    description: 'Notifications for successful payments',
                    icon: 'credit-card-check',
                    iconColor: '#2196F3',
                    enabled: true,
                },
            ],
        },
        {
            title: 'Promotional Notifications',
            settings: [
                {
                    id: 'offers_deals',
                    title: 'Offers & Deals',
                    description: 'Special offers and discount notifications',
                    icon: 'tag-multiple',
                    iconColor: '#FF9800',
                    enabled: false,
                },
                {
                    id: 'new_restaurants',
                    title: 'New Restaurants',
                    description: 'Notifications about new restaurants in your area',
                    icon: 'store-plus',
                    iconColor: '#9C27B0',
                    enabled: true,
                },
                {
                    id: 'seasonal_specials',
                    title: 'Seasonal Specials',
                    description: 'Holiday and seasonal menu updates',
                    icon: 'calendar-star',
                    iconColor: '#E91E63',
                    enabled: false,
                },
            ],
        },
        {
            title: 'Account & Security',
            settings: [
                {
                    id: 'login_alerts',
                    title: 'Login Alerts',
                    description: 'Notifications for account login attempts',
                    icon: 'shield-alert',
                    iconColor: '#F44336',
                    enabled: true,
                },
                {
                    id: 'password_changes',
                    title: 'Password Changes',
                    description: 'Alerts for password and security changes',
                    icon: 'key-change',
                    iconColor: '#795548',
                    enabled: true,
                },
                {
                    id: 'privacy_updates',
                    title: 'Privacy Updates',
                    description: 'Important privacy policy and terms updates',
                    icon: 'privacy-tip',
                    iconColor: '#607D8B',
                    enabled: true,
                },
            ],
        },
        {
            title: 'Communication',
            settings: [
                {
                    id: 'chat_messages',
                    title: 'Chat Messages',
                    description: 'Messages from delivery partners and support',
                    icon: 'message-text',
                    iconColor: '#4CAF50',
                    enabled: true,
                },
                {
                    id: 'review_reminders',
                    title: 'Review Reminders',
                    description: 'Reminders to rate your orders',
                    icon: 'star-circle',
                    iconColor: '#FFB300',
                    enabled: false,
                },
                {
                    id: 'feedback_requests',
                    title: 'Feedback Requests',
                    description: 'Requests for app feedback and suggestions',
                    icon: 'comment-question',
                    iconColor: '#00BCD4',
                    enabled: false,
                },
            ],
        },
    ]);

    const handleBackPress = () => {
        router.push('/profile');
    };

    const toggleNotification = (groupIndex: number, settingIndex: number) => {
        const newSettings = [...notificationSettings];
        newSettings[groupIndex].settings[settingIndex].enabled = 
            !newSettings[groupIndex].settings[settingIndex].enabled;
        setNotificationSettings(newSettings);
    };

    const handleNotificationTime = () => {
        Alert.alert(
            'Notification Time',
            'Choose when you want to receive notifications',
            [
                { text: 'Anytime', onPress: () => console.log('Anytime') },
                { text: '9 AM - 9 PM', onPress: () => console.log('9 AM - 9 PM') },
                { text: '10 AM - 8 PM', onPress: () => console.log('10 AM - 8 PM') },
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    const handleTestNotification = () => {
        Alert.alert('Test Notification', 'This is how your notifications will appear!');
    };

    const renderNotificationItem = (
        setting: NotificationSetting,
        groupIndex: number,
        settingIndex: number
    ) => (
        <View key={setting.id} style={styles.notificationItem}>
            <View style={styles.notificationContent}>
                <View style={[styles.iconContainer, { backgroundColor: setting.iconColor + '20' }]}>
                    <MaterialCommunityIcons
                        name={setting.icon as any}
                        size={20}
                        color={setting.iconColor}
                    />
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.notificationTitle}>{setting.title}</Text>
                    <Text style={styles.notificationDescription}>{setting.description}</Text>
                </View>
            </View>
            <View style={styles.switchContainer}>
                <Switch
                    value={setting.enabled}
                    onValueChange={() => toggleNotification(groupIndex, settingIndex)}
                    trackColor={{ false: '#E0E0E0', true: '#FF6B35' }}
                    thumbColor={setting.enabled ? '#FFFFFF' : '#F4F3F4'}
                />
                {setting.hasSubSettings && (
                    <TouchableOpacity style={styles.subSettingsButton}>
                        <MaterialCommunityIcons name="cog" size={16} color="#666666" />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    const renderNotificationGroup = (group: NotificationGroup, groupIndex: number) => (
        <View key={group.title} style={styles.notificationGroup}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.groupContent}>
                {group.settings.map((setting, settingIndex) =>
                    renderNotificationItem(setting, groupIndex, settingIndex)
                )}
            </View>
        </View>
    );

    const getEnabledCount = () => {
        return notificationSettings.reduce((total, group) => {
            return total + group.settings.filter(setting => setting.enabled).length;
        }, 0);
    };

    const getTotalCount = () => {
        return notificationSettings.reduce((total, group) => {
            return total + group.settings.length;
        }, 0);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                    <MaterialCommunityIcons name="chevron-left" size={28} color="#FF6B35" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <TouchableOpacity onPress={handleTestNotification} style={styles.testButton}>
                    <MaterialCommunityIcons name="bell-ring" size={24} color="#FF6B35" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Overview Section */}
                <View style={styles.overviewSection}>
                    <View style={styles.overviewCard}>
                        <View style={styles.overviewIcon}>
                            <MaterialCommunityIcons name="bell-check" size={24} color="#FF6B35" />
                        </View>
                        <Text style={styles.overviewTitle}>Notification Settings</Text>
                        <Text style={styles.overviewDescription}>
                            {getEnabledCount()} of {getTotalCount()} notifications enabled
                        </Text>
                    </View>
                </View>

                {/* Quick Actions */}
                <View style={styles.quickActions}>
                    <TouchableOpacity style={styles.quickActionItem} onPress={handleNotificationTime}>
                        <MaterialCommunityIcons name="clock-outline" size={20} color="#FF6B35" />
                        <Text style={styles.quickActionText}>Set Notification Hours</Text>
                        <MaterialCommunityIcons name="chevron-right" size={16} color="#CCCCCC" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.quickActionItem}>
                        <MaterialCommunityIcons name="volume-high" size={20} color="#FF6B35" />
                        <Text style={styles.quickActionText}>Notification Sound</Text>
                        <MaterialCommunityIcons name="chevron-right" size={16} color="#CCCCCC" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.quickActionItem}>
                        <MaterialCommunityIcons name="vibrate" size={20} color="#FF6B35" />
                        <Text style={styles.quickActionText}>Vibration Settings</Text>
                        <MaterialCommunityIcons name="chevron-right" size={16} color="#CCCCCC" />
                    </TouchableOpacity>
                </View>

                {/* Notification Groups */}
                <View style={styles.notificationGroups}>
                    {notificationSettings.map((group, groupIndex) =>
                        renderNotificationGroup(group, groupIndex)
                    )}
                </View>

                {/* System Settings */}
                <View style={styles.systemSettings}>
                    <Text style={styles.systemSettingsTitle}>System Settings</Text>
                    <TouchableOpacity style={styles.systemSettingsItem}>
                        <MaterialCommunityIcons name="cellphone-cog" size={20} color="#666666" />
                        <Text style={styles.systemSettingsText}>Device Notification Settings</Text>
                        <MaterialCommunityIcons name="open-in-new" size={16} color="#CCCCCC" />
                    </TouchableOpacity>
                    <Text style={styles.systemSettingsNote}>
                        Note: Some notification settings are managed by your device&apos;s system settings.
                    </Text>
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
    testButton: {
        padding: 8,
    },
    scrollView: {
        flex: 1,
    },
    overviewSection: {
        padding: 20,
    },
    overviewCard: {
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    overviewIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#FF6B35' + '20',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    overviewTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333333',
        marginBottom: 4,
    },
    overviewDescription: {
        fontSize: 14,
        color: '#666666',
        textAlign: 'center',
    },
    quickActions: {
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    quickActionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    quickActionText: {
        flex: 1,
        fontSize: 16,
        color: '#333333',
        marginLeft: 12,
    },
    notificationGroups: {
        paddingHorizontal: 16,
    },
    notificationGroup: {
        marginBottom: 24,
    },
    groupTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333333',
        marginBottom: 12,
    },
    groupContent: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        overflow: 'hidden',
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
    notificationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    notificationContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    notificationTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333333',
        marginBottom: 2,
    },
    notificationDescription: {
        fontSize: 14,
        color: '#666666',
        lineHeight: 18,
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    subSettingsButton: {
        padding: 4,
    },
    systemSettings: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        marginTop: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    systemSettingsTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333333',
        marginBottom: 16,
    },
    systemSettingsItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
        backgroundColor: '#F8F9FA',
        borderRadius: 8,
        marginBottom: 12,
    },
    systemSettingsText: {
        flex: 1,
        fontSize: 16,
        color: '#333333',
        marginLeft: 12,
    },
    systemSettingsNote: {
        fontSize: 12,
        color: '#666666',
        lineHeight: 16,
        fontStyle: 'italic',
    },
});

export default NotificationsScreen;