import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface FAQ {
  id: number;
  question: string;
  answer: string;
}

const FAQsScreen: React.FC = () => {
  const router = useRouter();
  const [expandedItems, setExpandedItems] = useState<number[]>([]);

  const faqs: FAQ[] = [
    {
      id: 1,
      question: 'How can I receive real-time updates about my deliveries?',
      answer: 'You can receive real-time updates by enabling push notifications in your app settings. We\'ll send you notifications when your order is confirmed, being prepared, out for delivery, and delivered.'
    },
    {
      id: 2,
      question: 'Is it possible to track my deliveries offline?',
      answer: 'Yes, you can track your deliveries offline. The app stores your recent order information locally, so you can view the last known status even without an internet connection. However, for real-time updates, you\'ll need an active internet connection.'
    },
    {
      id: 3,
      question: 'Does the app have a feature to display videos of the food items?',
      answer: 'Yes, many of our restaurant partners provide video content of their food items. You can find these videos on the restaurant\'s menu page by looking for the play button on food item images.'
    },
    {
      id: 4,
      question: 'What\'s the quickest way to reach out to support regarding my deliveries?',
      answer: 'The quickest way to reach support is through the in-app chat feature. You can access it by going to Help > Chat Support. For urgent delivery issues, you can also call our 24/7 hotline directly from the app.'
    },
    {
      id: 5,
      question: 'Can I view videos of the menu items in the app?',
      answer: 'Yes, you can view videos of menu items. Look for the video icon on food items in the restaurant menus. These videos show the actual preparation and presentation of the dishes to help you make better choices.'
    }
  ];

  const handleBackPress = () => {
    router.push('/profile');
  };

  const toggleExpanded = (itemId: number) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const renderFAQItem = (faq: FAQ) => {
    const isExpanded = expandedItems.includes(faq.id);
    
    return (
      <View key={faq.id} style={styles.faqItem}>
        <TouchableOpacity
          style={styles.faqQuestion}
          onPress={() => toggleExpanded(faq.id)}
          activeOpacity={0.7}
        >
          <Text style={styles.questionText}>{faq.question}</Text>
          <MaterialCommunityIcons
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={24}
            color="#666666"
          />
        </TouchableOpacity>
        {isExpanded && (
          <View style={styles.faqAnswer}>
            <Text style={styles.answerText}>{faq.answer}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#FF6B35" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>FAQs</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.faqsList}>
          {faqs.map(renderFAQItem)}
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
  faqsList: {
    padding: 16,
  },
  faqItem: {
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  faqQuestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  questionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    marginRight: 16,
    lineHeight: 22,
  },
  faqAnswer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#F8F9FA',
  },
  answerText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});

export default FAQsScreen;