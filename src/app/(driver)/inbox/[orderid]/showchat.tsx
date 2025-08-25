import ChatScreen from "@/src/app/components/driver/chatscreen";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";


const ChatWindow = () => {
  const { orderid,userid } = useLocalSearchParams();
  return (
    <View style={{ flex: 1 }}>
        <ChatScreen/>
    </View>
  );
};

export default ChatWindow;
