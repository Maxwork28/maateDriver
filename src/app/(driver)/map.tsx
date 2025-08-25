// import { useLocalSearchParams } from "expo-router";
// import { View } from "react-native";
// import DriverMapScreen from "../components/driver/drivermap";

// const DriverMap = () => {
//   const { 
//     orderId,
//     restaurantName,
//     restaurantAddress,
//     customerAddress,
//     amount,
//     items,
//     paymentType
//   } = useLocalSearchParams();

//   // Create the order object from the parameters
//   const orderData = {
//     id: orderId,
//     restaurant: { 
//       name: restaurantName, 
//       address: restaurantAddress 
//     },
//     customer: { 
//       address: customerAddress 
//     },
//     amount,
//     items,
//     paymentType
//   };

//   return (
//     <View style={{ flex: 1 }}>
//       <DriverMapScreen order={{ orderData }} />
//     </View>
//   );
// };

// export default DriverMap;