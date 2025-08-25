// components/DeliveryMessages.js
import { DELIVERY_MESSAGES } from "@/constant/driver/deliverymessage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Linking,
    SafeAreaView,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import {
    ActivityIndicator,
    Avatar,
    IconButton,
    Searchbar,
    Surface,
} from "react-native-paper";
import { COLORS, styles } from "../css/drivers/deliverymessage";

export const STRINGS = {
  searchPlaceholder: "Search conversations...",
  callButton: "Call",
  onlineStatus: "Online",
  offlineStatus: "Offline",
  noMessages: "No messages found",
  deliveryTitle: "Delivery Messages",
};

const DeliveryMessages = () => {
  const [messages, setMessages] = useState([]);
  const [filteredMessages, setFilteredMessages] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
    const loadMessages = () => {
      setTimeout(() => {
        setMessages(DELIVERY_MESSAGES as any);
        setFilteredMessages(DELIVERY_MESSAGES as any);
        setIsLoading(false);
      }, 1000);
    };
    loadMessages();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredMessages(messages);
    } else {
      const filtered = messages.filter(
        (message: any) =>
          message.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          message.message.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredMessages(filtered);
    }
  }, [searchQuery, messages]);

  const handleCall = () => {
    const phoneNumber = "+1234567890"; // Replace with actual customer phone number
    const url = `tel:${phoneNumber}`;

    Linking.openURL(url).catch((err) => {
      console.error("Error making phone call:", err);
      Alert.alert(
        "Error",
        "Unable to make phone call. Please check if you have a phone app installed."
      );
    });
  };

  const handleMessagePress = (message: any) => {
    const orderid = "1232";
    const userid = "023hbjfs";
    console.log("Called");
    router.push(`/(driver)/inbox/${orderid}/showchat?userid=${userid}` as any);
  };

  const getTypeColor = (type: any) => {
    switch (type) {
      case "delivery":
        return COLORS.success;
      case "query":
        return COLORS.info;
      case "note":
        return COLORS.warning;
      case "update":
        return COLORS.primary;
      case "confirmation":
        return COLORS.secondary;
      case "suggestion":
        return COLORS.info;
      default:
        return COLORS.outline;
    }
  };

  const renderMessageItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.messageItem}
      onPress={() => handleMessagePress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.avatarContainer}>
        <Avatar.Image
          size={48}
          source={{ uri: item.avatar }}
          style={styles.avatar}
        />
        {item.isOnline && <View style={styles.onlineIndicator} />}
      </View>

      <View style={styles.messageContent}>
        <View style={styles.messageHeader}>
          <Text style={styles.senderName}>{item.name}</Text>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
        </View>
        <Text style={styles.messageText} numberOfLines={2}>
          {item.message}
        </Text>
      </View>

      {item.hasNotification && item.notificationCount > 0 && (
        <View style={styles.notificationBadge}>
          <Text style={styles.notificationCount}>{item.notificationCount}</Text>
        </View>
      )}

      <View
        style={[
          styles.typeIndicator,
          { backgroundColor: getTypeColor(item.type) + "20" },
        ]}
      >
        <Text style={[styles.typeText, { color: getTypeColor(item.type) }]}>
          {item.type}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <IconButton
        icon="message-outline"
        size={48}
        iconColor={COLORS.outline}
        style={styles.emptyIcon}
      />
      <Text style={styles.emptyText}>
        {searchQuery ? "No messages found for your search" : STRINGS.noMessages}
      </Text>
    </View>
  );

  const renderHeader = () => (
    <Surface style={styles.header}>
      <TouchableOpacity style={styles.backButton}>
        <IconButton
          icon="arrow-left"
          size={24}
          iconColor={COLORS.onSurface}
          onPress={() => router.back()}
        />
      </TouchableOpacity>

      <Text style={styles.headerTitle}>{STRINGS.deliveryTitle}</Text>

      <TouchableOpacity style={styles.callButton} onPress={handleCall}>
        <Text style={styles.callButtonText}>{STRINGS.callButton}</Text>
      </TouchableOpacity>
    </Surface>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.emptyText, { marginTop: 16 }]}>
            Loading messages...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      {renderHeader()}

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder={STRINGS.searchPlaceholder}
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchInput}
          inputStyle={{ fontSize: 16 }}
          iconColor={COLORS.outline}
        />
      </View>

      <FlatList
        style={styles.messagesList}
        data={filteredMessages}
        renderItem={renderMessageItem}
        keyExtractor={(item: any) => item.id}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          filteredMessages.length === 0 ? { flex: 1 } : { paddingBottom: 80 }
        }
      />
    </SafeAreaView>
  );
};

export default DeliveryMessages;
