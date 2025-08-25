import { View } from "react-native";
import OrderHistory from "../../components/driver/orderhistory";

const DriverHome = () => {
  return (
    <View style={{ flex: 1 }}>
      <OrderHistory />
    </View>
  );
};

export default DriverHome;
