import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    FlatList,
    ScrollView,
    TouchableOpacity,
    View
} from 'react-native';
import {
    Button,
    Chip,
    Icon,
    Searchbar,
    Text
} from 'react-native-paper';
import { styles } from "../css/drivers/notificationscreen";

const DriverNotificationScreen = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'delivery',
      title: 'New Delivery Request',
      message: 'Pickup from McDonald\'s - Delivery to Downtown Area',
      time: '2 minutes ago',
      isRead: false,
      priority: 'high',
      data: { 
        orderId: 'DEL12345', 
        restaurant: 'McDonald\'s',
        pickup: '123 Main St',
        delivery: '456 Oak Ave',
        distance: '2.5 km',
        payment: 12.50
      }
    },
    {
      id: 2,
      type: 'earnings',
      title: 'Daily Earnings Updated',
      message: 'You earned $85.50 today with 8 completed deliveries',
      time: '15 minutes ago',
      isRead: false,
      priority: 'medium',
      data: { 
        amount: 85.50, 
        deliveries: 8, 
        tips: 15.20,
        date: 'Today'
      }
    },
    {
      id: 3,
      type: 'delivery',
      title: 'Delivery Completed',
      message: 'Order #DEL12340 delivered successfully to Sarah Johnson',
      time: '1 hour ago',
      isRead: true,
      priority: 'low',
      data: { 
        orderId: 'DEL12340', 
        customer: 'Sarah Johnson',
        rating: 5,
        tip: 5.00
      }
    },
    {
      id: 4,
      type: 'system',
      title: 'Profile Verification Required',
      message: 'Please update your driver documents for continued service',
      time: '2 hours ago',
      isRead: false,
      priority: 'high',
      data: { 
        documents: ['License', 'Insurance'],
        deadline: '7 days'
      }
    },
    {
      id: 5,
      type: 'delivery',
      title: 'Delivery Cancelled',
      message: 'Order #DEL12338 was cancelled - Customer unavailable',
      time: '3 hours ago',
      isRead: true,
      priority: 'medium',
      data: { 
        orderId: 'DEL12338', 
        reason: 'Customer unavailable',
        compensation: 3.00
      }
    },
    {
      id: 6,
      type: 'earnings',
      title: 'Weekly Bonus Achieved',
      message: 'Congratulations! You earned $25 bonus for 40+ deliveries',
      time: '1 day ago',
      isRead: false,
      priority: 'medium',
      data: { 
        bonus: 25.00, 
        deliveries: 42, 
        requirement: 40
      }
    },
    {
      id: 7,
      type: 'system',
      title: 'App Update Available',
      message: 'New features and bug fixes available. Update now!',
      time: '2 days ago',
      isRead: true,
      priority: 'low',
      data: { 
        version: '2.1.0',
        features: ['Better navigation', 'Improved earnings tracking']
      }
    }
  ]);
  
  const router = useRouter();
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleNotificationClick = (notification: any) => {
    // Mark as read
    setNotifications(prev => 
      prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n)
    );

    // Handle navigation based on notification type
    switch (notification.type) {
      case 'delivery':
        console.log(`Navigating to delivery details for: ${notification.data.orderId}`);
        router.push('/(driver)/' as any);
        break;
      case 'earnings':
        console.log(`Navigating to earnings page`);
        router.push('/(driver)/' as any);
        break;
      case 'system':
        console.log(`Navigating to profile/settings`);
        router.push('/(driver)/profile');
        break;
      default:
        console.log('Default notification action');
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: any) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => setNotifications(prev => prev.filter(n => n.id !== id))
        }
      ]
    );
  };

  const getNotificationIcon = (type: any) => {
    switch (type) {
      case 'delivery':
        return 'truck-delivery';
      case 'earnings':
        return 'cash';
      case 'system':
        return 'cog';
      default:
        return 'bell';
    }
  };

  const getIconColor = (type: any, priority: any) => {
    if (priority === 'high') return '#EF4444';
    if (priority === 'medium') return '#F59E0B';
    return '#3B82F6';
  };

  const getBackgroundColor = (type: any, isRead: any) => {
    if (isRead) return '#F9FAFB';
    
    switch (type) {
      case 'delivery':
        return '#F0FDF4';
      case 'earnings':
        return '#FFFBEB';
      case 'system':
        return '#F0F9FF';
      default:
        return '#F9FAFB';
    }
  };

  const getBorderColor = (type: any, isRead: any) => {
    if (isRead) return 'transparent';
    
    switch (type) {
      case 'delivery':
        return '#10B981';
      case 'earnings':
        return '#F59E0B';
      case 'system':
        return '#3B82F6';
      default:
        return 'transparent';
    }
  };

  const getPriorityChipStyle = (priority: any) => {
    switch (priority) {
      case 'high':
        return {
          backgroundColor: '#FEE2E2',
          textColor: '#DC2626'
        };
      case 'medium':
        return {
          backgroundColor: '#FEF3C7',
          textColor: '#D97706'
        };
      case 'low':
        return {
          backgroundColor: '#E0F2FE',
          textColor: '#0369A1'
        };
      default:
        return {
          backgroundColor: '#F3F4F6',
          textColor: '#6B7280'
        };
    }
  };

  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         n.message.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'unread') return !n.isRead && matchesSearch;
    return n.type === filter && matchesSearch;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filterButtons = [
    { key: 'all', label: 'All', count: notifications.length },
    { key: 'unread', label: 'Unread', count: unreadCount },
    { key: 'delivery', label: 'Deliveries', count: notifications.filter(n => n.type === 'delivery').length },
    { key: 'earnings', label: 'Earnings', count: notifications.filter(n => n.type === 'earnings').length },
    { key: 'system', label: 'System', count: notifications.filter(n => n.type === 'system').length }
  ];

  const renderNotificationItem = ({ item }: any) => {
    const priorityStyle = getPriorityChipStyle(item.priority);
    
    return (
      <TouchableOpacity
        onPress={() => handleNotificationClick(item)}
        style={[
          styles.notificationCard,
          { 
            backgroundColor: getBackgroundColor(item.type, item.isRead),
            borderLeftColor: getBorderColor(item.type, item.isRead),
            borderLeftWidth: item.isRead ? 0 : 4,
          }
        ]}
      >
        <View style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <View style={[
              styles.iconContainer,
              { backgroundColor: getIconColor(item.type, item.priority) + '20' }
            ]}>
              <Icon 
                source={getNotificationIcon(item.type)} 
                color={getIconColor(item.type, item.priority)} 
                size={24} 
              />
            </View>
            
            <View style={styles.contentContainer}>
              <View style={styles.titleRow}>
                <Text style={[
                  styles.notificationTitle,
                  { fontWeight: item.isRead ? '500' : '700' }
                ]}>
                  {item.title}
                </Text>
                <View style={styles.metaContainer}>
                  {item.priority && (
                    <Chip 
                      style={[
                        styles.priorityChip,
                        { backgroundColor: priorityStyle.backgroundColor }
                      ]} 
                      textStyle={[
                        styles.priorityText,
                        { color: priorityStyle.textColor }
                      ]}
                      compact
                    >
                      {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}
                    </Chip>
                  )}
                  {!item.isRead && (
                    <View style={styles.unreadDot} />
                  )}
                </View>
              </View>
              
              <Text style={styles.notificationMessage}>
                {item.message}
              </Text>

              {/* Delivery Info */}
              {item.type === 'delivery' && item.data.orderId && (
                <View style={styles.deliveryInfo}>
                  <Text style={styles.orderDetail}>
                    Order #{item.data.orderId}
                  </Text>
                  {item.data.distance && (
                    <Text style={styles.distanceText}>
                      📍 {item.data.distance}
                    </Text>
                  )}
                  {item.data.payment && (
                    <Text style={styles.paymentAmount}>
                      💰 ${item.data.payment}
                    </Text>
                  )}
                </View>
              )}

              {/* Earnings Info */}
              {item.type === 'earnings' && item.data.amount && (
                <View style={styles.earningsInfo}>
                  <Icon source="cash" size={16} color="#F59E0B" />
                  <Text style={styles.earningsDetail}>
                    ${item.data.amount} earned
                  </Text>
                  {item.data.deliveries && (
                    <Text style={styles.deliveryCount}>
                      • {item.data.deliveries} deliveries
                    </Text>
                  )}
                </View>
              )}

              {/* System Info */}
              {item.type === 'system' && item.data.deadline && (
                <View style={styles.systemInfo}>
                  <Icon source="alert-circle" size={16} color="#EF4444" />
                  <Text style={styles.systemDetail}>
                    Action required within {item.data.deadline}
                  </Text>
                </View>
              )}

              <View style={styles.footerRow}>
                <View style={styles.timeContainer}>
                  <Icon source="clock-outline" size={16} color="#6B7280" />
                  <Text style={styles.timeText}>{item.time}</Text>
                </View>
                
                <TouchableOpacity
                  onPress={() => deleteNotification(item.id)}
                  style={styles.deleteButton}
                >
                  <Icon source="close" size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <Icon source="truck-delivery" color="#fff" size={24} />
            </View>
            <View>
              <Text style={styles.headerTitle}>Notifications</Text>
              <Text style={styles.headerSubtitle}>
                {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
              </Text>
            </View>
          </View>
          {unreadCount > 0 && (
            <Button
              mode="contained"
              onPress={markAllAsRead}
              style={styles.markAllButton}
              labelStyle={styles.markAllButtonLabel}
            >
              Mark all read
            </Button>
          )}
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search notifications..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          iconColor="#6B7280"
          placeholderTextColor="black"
          inputStyle={{color:'black'}}
        />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {filterButtons.map(tab => (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[
                styles.filterButton,
                filter === tab.key && styles.filterButtonActive
              ]}
            >
              <Text style={[
                styles.filterButtonText,
                filter === tab.key && styles.filterButtonTextActive
              ]}>
                {tab.label}
              </Text>
              {tab.count > 0 && (
                <View style={[
                  styles.filterBadge,
                  filter === tab.key && styles.filterBadgeActive
                ]}>
                  <Text style={[
                    styles.filterBadgeText,
                    filter === tab.key && styles.filterBadgeTextActive
                  ]}>
                    {tab.count}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Notifications List */}
      <FlatList
        data={filteredNotifications}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderNotificationItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon source="truck-delivery-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptySubtitle}>
              {filter === 'all' ? 'No notifications yet' : `No ${filter} notifications`}
            </Text>
          </View>
        }
      />

      {/* Bottom Summary */}
      {filteredNotifications.length > 0 && (
        <View style={styles.summaryContainer}>
          <View style={styles.summaryContent}>
            <Text style={styles.summaryText}>
              Showing {filteredNotifications.length} of {notifications.length} notifications
            </Text>
            <View style={styles.summaryStats}>
              <View style={styles.statItem}>
                <View style={styles.unreadIndicator} />
                <Text style={styles.statText}>{unreadCount} unread</Text>
              </View>
              <View style={styles.statItem}>
                <Icon source="check-circle" size={16} color="#10B981" />
                <Text style={styles.statText}>{notifications.length - unreadCount} read</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default DriverNotificationScreen;