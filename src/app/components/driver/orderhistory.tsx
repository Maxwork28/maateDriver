// OrderHistory.js
import { ORDER_HISTORY_DATA } from '@/constant/driver/orderhistory';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { styles } from '../css/drivers/orderhistory';

const OrderHistory = () => {
  const [activeFilter, setActiveFilter] = useState('Fulfilled');
  const router = useRouter();
  const filteredOrders = ORDER_HISTORY_DATA.filter(
    order => order.status === activeFilter
  );

  const formatItemsText = (items : any) => {
    return items.map((item : any) => 
      `${item.name}(${item.quantity})`
    ).join(', ');
  };

  const renderOrderCard = (order : any) => (
    <View key={order.id} style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.restaurantInfo}>
          <Text style={styles.restaurantName}>{order.restaurantName}</Text>
          <View style={styles.locationRow}>
            <MaterialCommunityIcons 
              name="map-marker-outline" 
              size={14} 
              color="#666" 
            />
            <Text style={styles.locationText}>{order.location}</Text>
          </View>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>Rs {order.totalAmount}</Text>
          <Text style={styles.paymentMethod}>{order.paymentMethod}</Text>
        </View>
      </View>

      <View style={styles.deliverySection}>
        <View style={styles.deliveryRow}>
          <MaterialCommunityIcons 
            name="home-outline" 
            size={16} 
            color="#ff6b35" 
          />
          <Text style={styles.deliveryLabel}>{order.deliveryAddress}</Text>
        </View>
        <Text style={styles.deliveryAddress}>{order.fullAddress}</Text>
      </View>

      <View style={styles.itemsSection}>
        <View style={styles.itemsRow}>
          <MaterialCommunityIcons 
            name="food-outline" 
            size={16} 
            color="#666" 
          />
          <Text style={styles.itemsText}>
            {formatItemsText(order.items)}
          </Text>
        </View>
      </View>
    </View>
  );
  const handlGoBack = () =>{
    router.back();
  }
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
        onPress={handlGoBack} 
        >
          <MaterialCommunityIcons 
            name="chevron-left" 
            size={34} 
            color="#ff6b35" 
          />
        </TouchableOpacity>
        <Text style={styles.title}>History</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            activeFilter === 'Fulfilled' && styles.filterButtonActive,
          ]}
          onPress={() => setActiveFilter('Fulfilled')}
        >
          <Text
            style={[
              styles.filterButtonText,
              activeFilter === 'Fulfilled' && styles.filterButtonTextActive,
            ]}
          >
            Fulfilled
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            activeFilter === 'Cancelled' && styles.filterButtonActive,
          ]}
          onPress={() => setActiveFilter('Cancelled')}
        >
          <Text
            style={[
              styles.filterButtonText,
              activeFilter === 'Cancelled' && styles.filterButtonTextActive,
            ]}
          >
            Cancelled
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {filteredOrders.length > 0 ? (
          filteredOrders.map(renderOrderCard)
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons 
              name="cart-outline" 
              size={48} 
              color="#ccc" 
            />
            <Text style={styles.emptyText}>
              No {activeFilter.toLowerCase()} orders found
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default OrderHistory;