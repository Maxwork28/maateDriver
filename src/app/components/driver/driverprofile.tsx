import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { styles } from '../css/drivers/profile';
import AddressesScreen from './addresscreen';
import FAQsScreen from './faqscreen';
import HelpScreen from './helpscreen';
import NotificationsScreen from './notifications';
import PaymentMethodScreen from './paymentscreen';
import PersonalInfoScreen from './personalinfo';
import ReviewsScreen from './reviewsscreen';
import SettingsScreen from './settingscreen';


interface MenuItem {
  id: number;
  icon: string;
  title: string;
  iconColor: string;
  route: string;
}

type CurrentScreen = 'profile' | 'reviews' | 'faqs' | 'settings' | 'help' | 'personal-info' | 'addresses' | 'notifications' | 'payment-method';

const ProfileScreen: React.FC = () => {
  const router = useRouter();
  const [currentScreen, setCurrentScreen] = useState<CurrentScreen>('profile');

  const menuItems: MenuItem[] = [
    {
      id: 1,
      icon: 'account-outline',
      title: 'Personal Info',
      iconColor: '#FF6B35',
      route: 'personal-info'
    },
    {
      id: 2,
      icon: 'map-marker-outline',
      title: 'Addresses',
      iconColor: '#6B73FF',
      route: 'addresses'
    },
    {
      id: 3,
      icon: 'bell-outline',
      title: 'Notifications',
      iconColor: '#FFB800',
      route: 'notifications'
    },
    {
      id: 4,
      icon: 'credit-card-outline',
      title: 'Payment Method',
      iconColor: '#00B8D4',
      route: 'payment-method'
    },
    {
      id: 5,
      icon: 'help-circle-outline',
      title: 'FAQs',
      iconColor: '#FF6B35',
      route: 'faqs'
    },
    {
      id: 6,
      icon: 'star-outline',
      title: 'User Reviews',
      iconColor: '#00BCD4',
      route: 'reviews'
    },
    {
      id: 7,
      icon: 'cog-outline',
      title: 'Settings',
      iconColor: '#6B73FF',
      route: 'settings'
    },
    {
      id: 8,
      icon: 'phone-outline',
      title: 'Help',
      iconColor: '#FF6B35',
      route: 'help'
    }
  ];

  const handleMenuPress = (route: string) => {
    if (route === 'reviews') {
      setCurrentScreen('reviews');
    } else if (route === 'faqs') {
      setCurrentScreen('faqs');
    } else if (route === 'settings') {
      setCurrentScreen('settings');
    } else if (route === 'help') {
      setCurrentScreen('help');
    } else if (route === 'personal-info') {
      setCurrentScreen('personal-info');
    }else if (route === 'addresses') {
      setCurrentScreen('addresses');
    }else if (route === 'notifications') {
      setCurrentScreen('notifications');
    }
    else if (route === 'payment-method') {
      setCurrentScreen('payment-method');
    }
    else {
      router.push(route as any);
    }
  };



  const renderMenuItem = (item: MenuItem) => (
    <TouchableOpacity
      key={item.id}
      style={styles.menuItem}
      onPress={() => handleMenuPress(item.route)}
      activeOpacity={0.7}
    >
      <View style={styles.menuContent}>
        <View style={[styles.iconContainer, { backgroundColor: item.iconColor + '20' }]}>
          <MaterialCommunityIcons 
            name={item.icon as any} 
            size={22} 
            color={item.iconColor} 
          />
        </View>
        <Text style={styles.menuTitle}>{item.title}</Text>
      </View>
      <MaterialCommunityIcons 
        name="chevron-right" 
        size={20} 
        color="#CCCCCC" 
      />
    </TouchableOpacity>
  );

  // Enhanced Reviews Screen with back navigation
  const EnhancedReviewsScreen = () => {
    return <ReviewsScreen />;
  };

  // Enhanced FAQs Screen with back navigation
  const EnhancedFAQsScreen = () => {
    return <FAQsScreen />;
  };

  // Enhanced Settings Screen with back navigation
  const EnhancedSettingsScreen = () => {
    return <SettingsScreen />;
  };

  // Enhanced Help Screen with back navigation
  const EnhancedHelpScreen = () => {
    return <HelpScreen />;
  };

  // Render different screens based on current screen state
  if (currentScreen === 'reviews') {
    return <EnhancedReviewsScreen />;
  }

  if (currentScreen === 'faqs') {
    return <EnhancedFAQsScreen />;
  }

  if (currentScreen === 'settings') {
    return <EnhancedSettingsScreen />;
  }

  if (currentScreen === 'help') {
    return <EnhancedHelpScreen />;
  }

  if (currentScreen === 'personal-info') {
    return <PersonalInfoScreen />;
  }

  
  if (currentScreen === 'notifications') {
    return <NotificationsScreen />;
  }
  if (currentScreen === 'payment-method') {
    return <PaymentMethodScreen />;
  }
  if (currentScreen === 'addresses') {
    return <AddressesScreen />;
  }
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <View style={styles.profileImageContainer}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80'
              }}
              style={styles.profileImage}
            />
            <View style={styles.crownIcon}>
              <Text style={styles.crown}>👑</Text>
            </View>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Aditya Raj</Text>
            <View style={styles.locationContainer}>
              <MaterialCommunityIcons 
                name="map-marker" 
                size={16} 
                color="#FF6B35" 
              />
              <Text style={styles.locationText}>H-70, Sector 63, Noida</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuContainer}>
          {menuItems.map(renderMenuItem)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;