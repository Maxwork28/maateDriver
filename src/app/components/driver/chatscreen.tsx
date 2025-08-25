import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { IconButton } from 'react-native-paper';
import { COLORS } from '../css/drivers/deliverymessage';

const ChatScreen = () => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Hi Aditya! Can I know where is my order?',
      sender: 'customer',
      time: '9:25 AM'
    },
    {
      id: '2',
      text: 'Hello! I am about to reach your location.',
      sender: 'driver',
      time: '9:28 AM'
    }
  ]);
  const router = useRouter();

  const makePhoneCall = () => {
    const phoneNumber = '+1234567890'; // Replace with actual customer phone number
    const url = `tel:${phoneNumber}`;
    
    Linking.openURL(url)
      .catch((err) => {
        console.error('Error making phone call:', err);
        Alert.alert('Error', 'Unable to make phone call. Please check if you have a phone app installed.');
      });
  };

  const sendMessage = () => {
    if (message.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        text: message.trim(),
        sender: 'driver',
        time: new Date().toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        })
      };
      setMessages([...messages, newMessage]);
      setMessage('');
    }
  };

  const renderMessage = ({ item } : any) => {
    const isDriver = item.sender === 'driver';
    
    return (
      <View style={[
        styles.messageContainer,
        isDriver ? styles.driverContainer : styles.customerContainer
      ]}>
        <View style={[
          styles.messageBubble,
          isDriver ? styles.driverBubble : styles.customerBubble
        ]}>
          <Text style={[
            styles.messageText,
            isDriver ? styles.driverText : styles.customerText
          ]}>
            {item.text}
          </Text>
        </View>
        <Text style={styles.timeText}>{item.time}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 30}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        
        {/* Header */}
        <View style={styles.header}>
         <TouchableOpacity style={styles.backButton}>
          <IconButton
            icon="arrow-left"
            size={24}
            iconColor={COLORS.onSurface}
            onPress={() => router.back()}
          />
        </TouchableOpacity>
          <Text style={styles.headerTitle}>Order ID - #123456</Text>
          <TouchableOpacity style={styles.callButton} onPress={makePhoneCall}>
            <Text style={styles.callButtonText}>📞</Text>
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
        />

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.emojiButton}>
            <Text style={styles.emojiText}>😊</Text>
          </TouchableOpacity>
          
          <TextInput
            style={styles.textInput}
            value={message}
            onChangeText={setMessage}
            placeholder="Type something..."
            placeholderTextColor="#999"
            multiline
          />
          
          <TouchableOpacity 
            style={[
              styles.sendButton,
              message.trim() ? styles.sendButtonActive : styles.sendButtonInactive
            ]}
            onPress={sendMessage}
            disabled={!message.trim()}
          >
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 24,
    color: '#FF6B35',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF6B35',
  },
  callButton: {
    padding: 8,
  },
  callButtonText: {
    fontSize: 20,
  },
  messagesList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messagesContent: {
    paddingVertical: 16,
  },
  messageContainer: {
    marginVertical: 8,
  },
  customerContainer: {
    alignItems: 'flex-start',
  },
  driverContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  customerBubble: {
    backgroundColor: '#F0F0F0',
    borderBottomLeftRadius: 4,
  },
  driverBubble: {
    backgroundColor: '#FF6B35',
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  customerText: {
    color: '#333333',
  },
  driverText: {
    color: '#FFFFFF',
  },
  timeText: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
    marginHorizontal: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  emojiButton: {
    padding: 8,
  },
  emojiText: {
    fontSize: 20,
  },
  textInput: {
    flex: 1,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 8,
    fontSize: 16,
    maxHeight: 100,
    color: '#333333',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonActive: {
    backgroundColor: '#FF6B35',
  },
  sendButtonInactive: {
    backgroundColor: '#CCCCCC',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ChatScreen;