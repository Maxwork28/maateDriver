import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { SafeAreaView, TouchableOpacity, View } from "react-native";
import { Badge, Text } from "react-native-paper";
import { styles } from "../css/drivers/navbarstyle";

interface Props {
  children?: React.ReactNode;
}

const NavBar = ({ children }: Props) => {
  const [activeTab, setActiveTab] = useState("Home");
  const router = useRouter();
  const navItems = [
    { id: "Home", label: "Home", icon: "home",route: "/(driver)"  },
    { id: "History", label: "History", icon: "clock",route: "/(driver)/orderhistory"  },
    {
      id: "Inbox",
      label: "Inbox",
      icon: "message-text",
      badge: 3,
      route: "/(driver)/inbox" 
    },
    { id: "Profile", label: "Profile", icon: "account-tie",route: "/(driver)/profile"  },
  ];

  const handleTabPress = (item: any) => {
    setActiveTab(item.id);
    router.push(item.route)
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.childrenWrapper}>{children}</View>
      <View style={styles.container}>
        {navItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.navItem}
            onPress={() => handleTabPress(item)}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name={item.icon as any}
                size={23}
                color={
                  activeTab === item.id
                    ? styles.activeColor.color
                    : styles.inactiveColor.color
                }
              />
              {item.badge && (
                <Badge
                  style={[styles.badge, { backgroundColor: "#FF6B6B" }]}
                  size={16}
                >
                  {item.badge}
                </Badge>
              )}
            </View>
            <Text
              style={[
                styles.navLabel,
                activeTab === item.id
                  ? styles.activeLabel
                  : styles.inactiveLabel,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
};

export default NavBar;
