import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Alert,
    Linking,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface HelpItem {
  id: number;
  icon: string;
  title: string;
  description: string;
  iconColor: string;
  action: () => void;
}

const HelpScreen: React.FC = () => {
  const router = useRouter();

  const handleCall = () => {
    const phoneNumber = 'tel:+911234567890';
    Linking.openURL(phoneNumber).catch(() => {
      Alert.alert('Error', 'Unable to make phone call');
    });
  };

  const handleEmail = () => {
    const email = 'mailto:support@yourapp.com?subject=Support Request';
    Linking.openURL(email).catch(() => {
      Alert.alert('Error', 'Unable to open email client');
    });
  };

  const handleChat = () => {
    Alert.alert('Live Chat', 'Opening live chat support...');
  };

  const handleReportIssue = () => {
    Alert.alert('Report Issue', 'Opening issue reporting form...');
  };

  const helpItems: HelpItem[] = [
    {
      id: 1,
      icon: 'phone',
      title: 'Call Support',
      description: 'Speak directly with our support team',
      iconColor: '#00C853',
      action: handleCall
    },
    {
      id: 2,
      icon: 'email',
      title: 'Email Support',
      description: 'Send us your queries via email',
      iconColor: '#2196F3',
      action: handleEmail
    },
    {
      id: 3,
      icon: 'chat',
      title: 'Live Chat',
      description: 'Chat with our support agents',
      iconColor: '#FF9800',
      action: handleChat
    },
    {
      id: 4,
      icon: 'bug',
      title: 'Report an Issue',
      description: 'Help us improve by reporting bugs',
      iconColor: '#F44336',
      action: handleReportIssue
    }
  ];

  const handleBackPress = () => {
    router.push('/profile');
  };

  const renderHelpItem = (item: HelpItem) => (
    <TouchableOpacity
      key={item.id}
      style={styles.helpItem}
      onPress={item.action}
      activeOpacity={0.7}
    >
      <View style={styles.helpContent}>
        <View style={[styles.iconContainer, { backgroundColor: item.iconColor + '20' }]}>
          <MaterialCommunityIcons 
            name={item.icon as any} 
            size={24} 
            color={item.iconColor} 
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.helpTitle}>{item.title}</Text>
          <Text style={styles.helpDescription}>{item.description}</Text>
        </View>
      </View>
      <MaterialCommunityIcons 
        name="chevron-right" 
        size={20} 
        color="#CCCCCC" 
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#FF6B35" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Help Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>How can we help you?</Text>
          <Text style={styles.sectionDescription}>
            Choose the best way to get support for your queries
          </Text>
        </View>

        {/* Help Options */}
        <View style={styles.helpList}>
          {helpItems.map(renderHelpItem)}
        </View>

        {/* Additional Info */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <MaterialCommunityIcons name="clock-outline" size={20} color="#666" />
            <Text style={styles.infoText}>Support Hours: 24/7</Text>
          </View>
          <View style={styles.infoCard}>
            <MaterialCommunityIcons name="flash-outline" size={20} color="#666" />
            <Text style={styles.infoText}>Average Response: 2 minutes</Text>
          </View>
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
  headerSpacer: {
    width: 44,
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
  helpList: {
    padding: 16,
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 12,
    marginBottom: 12,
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
  helpContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  helpDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
  },
  infoSection: {
    padding: 16,
    gap: 12,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 8,
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  }
});

export default HelpScreen;