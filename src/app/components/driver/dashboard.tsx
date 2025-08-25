import { DRIVER_DATA, ORDERS_DATA, TABS } from "@/constant/driver/dashboarddata";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { FlatList, TouchableOpacity, View } from "react-native";
import { Button, Card, Text } from "react-native-paper";
import { styles } from "../css/drivers/dashboardstyle";

const DriverDashboard = () => {
  const [selectedTab, setSelectedTab] = useState(TABS[0]);
  const router = useRouter();
  const handleTabPress = (tab : any) => {
    setSelectedTab(tab);
  };

const handleOrderAction = (action: string, order: any) => {
  if (action === "Accept") {
    // try {
    //   router.push({
    //     pathname: "/(driver)/map" as any,
    //     params: { 
    //       orderId: order.id,
    //       restaurantName: order.restaurant.name,
    //       customerAddress: order.customer.address,
    //       amount: order.amount.toString(),
    //     }
    //   });
    // } catch (error) {
    //   console.error("Navigation error:", error);
    // }
  } else {
    console.log(`${action} order:`, order);
  }
};


  // Filter orders based on selected tab
  const getFilteredOrders = () => {
    if (selectedTab === 'One Time') {
      return ORDERS_DATA.filter(order => order.type === 'one-time' || !order.type);
    } else if (selectedTab === 'Subscriptions') {
      return ORDERS_DATA.filter(order => order.type === 'subscription');
    }
    return ORDERS_DATA;
  };

  // Get filtered data
  const filteredOrders = getFilteredOrders();

  const renderOrderCard = ({ item: order } : any) => (
    <Card style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderHeaderLeft}>
          <MaterialCommunityIcons
            name="store"
            size={20}
            color="#666"
          />
          <View style={styles.orderHeaderText}>
            <Text style={styles.restaurantName}>{order.restaurant.name}</Text>
            <Text style={styles.restaurantAddress}>
              {order.restaurant.address}
            </Text>
            <Text style={styles.orderNumber}>Order No. - {order.id}</Text>
            
          </View>
        </View>
        <View style={styles.orderHeaderRight}>
          <Text style={styles.orderAmount}>{order.amount}</Text>
          <Text style={[styles.orderType, { 
            color: order.paymentType === 'COD' ? '#FF6B35' : '#00C853' 
          }]}>
            {order.paymentType}
          </Text>
          {/* Show order type badge */}
          <View style={[styles.orderTypeBadge, {
            backgroundColor: order.type === 'subscription' ? '#E3F2FD' : '#FFF3E0'
          }]}>
            <Text style={[styles.orderTypeBadgeText, {
              color: order.type === 'subscription' ? '#1976D2' : '#F57C00'
            }]}>
              {order.type === 'subscription' ? 'Subscription' : 'One Time'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.customerSection}>
        <MaterialCommunityIcons name="account" size={20} color="#666" />
        <View style={styles.customerInfo}>
          <Text style={styles.customerLabel}>Customer Address</Text>
          <Text style={styles.customerAddress}>
            {order.customer.address}
          </Text>
        </View>
        <Text style={styles.distance}>{order.distance}</Text>
      </View>

      {/* Show subscription-specific details */}
      {order.type === 'subscription' && order.subscriptionDetails && (
        <View style={styles.subscriptionDetailsSection}>
          <MaterialCommunityIcons name="calendar-clock" size={20} color="#666" />
          <View style={styles.subscriptionDetails}>
            <Text style={styles.subscriptionLabel}>Subscription Details</Text>
            <Text style={styles.subscriptionText}>
              Next Delivery: {order.subscriptionDetails.nextDelivery}
            </Text>
            <Text style={styles.subscriptionText}>
              Duration: {order.subscriptionDetails.duration}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.itemsSection}>
        <MaterialCommunityIcons name="silverware" size={20} color="#666" />
        <Text style={styles.itemsText}>
          {order.items}
        </Text>
      </View>

      <View style={styles.timeSection}>
        <View style={styles.timeItem}>
          <View style={styles.timeRow}>
            <MaterialCommunityIcons name="clock-outline" size={16} color="#666" />
            <Text style={styles.timeLabel}>
              {order.type === 'subscription' ? 'Next Delivery' : 'Order Received'}
            </Text>
          </View>
          <Text style={styles.timeValue}>{order.orderReceivedTime}</Text>
        </View>
        <View style={styles.timeItem}>
          <View style={styles.timeRow}>
            <MaterialCommunityIcons name="clock-outline" size={16} color="#666" />
            <Text style={styles.timeLabel}>Delivery Time</Text>
          </View>
          <Text style={styles.timeValue}>{order.deliveryTime}</Text>
        </View>
      </View>

      <View style={styles.statusSection}>
        <TouchableOpacity style={styles.detailsButton}>
          <Text style={styles.detailsButtonText}>Details</Text>
        </TouchableOpacity>
        <Text style={styles.statusText}>{order.status}</Text>
      </View>

      <View style={styles.actionButtons}>
        <Button
          mode="contained"
          onPress={() => handleOrderAction("Decline", order.id)}
          style={styles.declineButton}
          labelStyle={styles.declineButtonText}
        >
          {order.type === 'subscription' ? 'Skip' : 'Decline'}
        </Button>
        <Button
          mode="contained"
          onPress={() => handleOrderAction("Accept", order)}
          style={styles.acceptButton}
          labelStyle={styles.acceptButtonText}
        >
          Accept
        </Button>
      </View>
    </Card>
  );

  return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <MaterialCommunityIcons
              name="map-marker-radius-outline"
              size={24}
              color="#FF6B35"
            />
            <View style={styles.headerText}>
              <Text style={styles.greetingText}>Hello {DRIVER_DATA.name}!</Text>
              <Text style={styles.locationText}>{DRIVER_DATA.location}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.notificationButton} onPress={()=>router.push('/(driver)/notifications' as any)}>
            <MaterialCommunityIcons name="bell-outline" size={24} color="#666" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* Go Online Button */}
        <TouchableOpacity style={styles.goOnlineButton}>
          <Text style={styles.goOnlineText}>GO ONLINE</Text>
        </TouchableOpacity>

        {/* Today's Earnings Card */}
        <Card style={styles.earningsCard}>
          <View style={styles.earningsHeader}>
            <Text style={styles.earningsTitle}>Today&apos;s Earnings</Text>
            <MaterialCommunityIcons name="wallet" size={24} color="#FFF" />
          </View>
          <Text style={styles.earningsAmount}>{DRIVER_DATA.todaysEarnings.amount}</Text>
          <View style={styles.earningsStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Deliveries</Text>
              <Text style={styles.statValue}>{DRIVER_DATA.todaysEarnings.deliveries}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Hours</Text>
              <Text style={styles.statValue}>{DRIVER_DATA.todaysEarnings.hours}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Rating</Text>
              <Text style={styles.statValue}>{DRIVER_DATA.todaysEarnings.rating}</Text>
            </View>
          </View>
        </Card>

        {/* Tab Buttons */}
        <View style={styles.tabContainer}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabButton,
                selectedTab === tab && styles.tabButtonActive,
              ]}
              onPress={() => handleTabPress(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  selectedTab === tab && styles.tabTextActive,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Orders List - Only this section scrolls */}
        {filteredOrders.length > 0 ? (
          <FlatList
            data={filteredOrders}
            renderItem={renderOrderCard}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            style={styles.ordersList}
          />
        ) : (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons 
              name={selectedTab === 'Subscription' ? 'repeat-off' : 'clipboard-text-off'} 
              size={60} 
              color="#ccc" 
            />
            <Text style={styles.emptyStateText}>
              No {selectedTab === 'Subscriptions' ? 'subscription' : 'one-time'} orders available
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {selectedTab === 'Subscriptions' 
                ? 'Subscription orders will appear here when Restaurant schedule order for you.'
                : 'One-time orders will appear here when customers place individual orders.'
              }
            </Text>
          </View>
        )}
      </View>
  );
};

export default DriverDashboard;