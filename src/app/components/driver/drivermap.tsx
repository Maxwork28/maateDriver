// import { MaterialCommunityIcons } from "@expo/vector-icons";
// import { AppleMaps, GoogleMaps } from 'expo-maps';
// import { useRouter } from "expo-router";
// import React, { useState } from "react";
// import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// const DriverMapScreen = ({ order }: any) => {
//   const { orderData } = order;
//   const [orderStatus, setOrderStatus] = useState('accepted'); 
//   const router = useRouter();
  
//   const restaurantLocation = {
//     latitude: 37.7749,
//     longitude: -122.4194,
//   };

//   const customerLocation = {
//     latitude: 37.7849,
//     longitude: -122.4094,
//   };

//   const routeCoordinates = [
//     restaurantLocation,
//     { latitude: 37.7799, longitude: -122.4144 },
//     { latitude: 37.7829, longitude: -122.4104 },
//     customerLocation,
//   ];

//   const mapRegion = {
//     coordinates: {
//       latitude: 37.7799,
//       longitude: -122.4144,
//     },
//     zoom: 14,
//   };

//   const appleMarkers = [
//     {
//       id: 'restaurant',
//       coordinates: restaurantLocation,
//       title: 'Restaurant',
//       tintColor: '#FF6B35',
//       systemImage: 'storefront',
//     },
//     {
//       id: 'customer',
//       coordinates: customerLocation,
//       title: 'Customer',
//       tintColor: '#4CAF50',
//       systemImage: 'person.fill',
//     }
//   ];

//   const googleMarkers = [
//     {
//       id: 'restaurant',
//       coordinates: restaurantLocation,
//       title: 'Restaurant',
//       snippet: orderData?.restaurant?.name || "Pickup Location",
//     },
//     {
//       id: 'customer',
//       coordinates: customerLocation,
//       title: 'Customer',
//       snippet: 'Delivery Location',
//     }
//   ];

//   const applePolylines = [
//     {
//       id: 'route',
//       coordinates: routeCoordinates,
//       color: '#FF6B35',
//       width: 4,
//     }
//   ];

//   const googlePolylines = [
//     {
//       id: 'route',
//       coordinates: routeCoordinates,
//       color: '#FF6B35',
//       width: 4,
//     }
//   ];

//   const handleOrderPicked = () => {
//     setOrderStatus('picked');
//   };

//   const handleOrderDelivered = () => {
//     setOrderStatus('delivered');
//     router.back();
//   };

//   const handleDecline = () => {
//     router.back();
//   };

//   const handleCall = () => {
//     console.log('Calling customer...');
//   };

//   const handleChat = () => {
//     console.log('Opening chat...');
//   };

//   const handleNavigation = () => {
//     console.log('Opening navigation...');
//   };

//   const handleMarkerClick = (marker: any) => {
//     console.log('Marker clicked:', marker);
//   };

//   const handlePolylineClick = (polyline: any) => {
//     console.log('Polyline clicked:', polyline);
//   };

//   const renderMap = () => {
//     if (Platform.OS === 'ios') {
//       return (
//         <AppleMaps.View
//           style={styles.map}
//           cameraPosition={mapRegion}
//           markers={appleMarkers}
//           polylines={applePolylines}
//           onMarkerClick={handleMarkerClick}
//           onPolylineClick={handlePolylineClick}
//           properties={{
//             isTrafficEnabled: true,
//           }}
//         />
//       );
//     } else if (Platform.OS === 'android') {
//       return (
//         <GoogleMaps.View
//           style={styles.map}
//           cameraPosition={mapRegion}
//           markers={googleMarkers}
//           polylines={googlePolylines}
//           onMarkerClick={handleMarkerClick}
//           onPolylineClick={handlePolylineClick}
//           properties={{
//             isTrafficEnabled: true,
//             isMyLocationEnabled: true,
//           }}
//           uiSettings={{
//             compassEnabled: true,
//             myLocationButtonEnabled: true,
//             zoomControlsEnabled: true,
//           }}
//         />
//       );
//     } else {
//       return (
//         <View style={[styles.map, styles.mapFallback]}>
//           <Text style={styles.fallbackText}>Maps are only available on Android and iOS</Text>
//         </View>
//       );
//     }
//   };

//   return (
//     <View style={styles.container}>
//       {renderMap()}

//       <TouchableOpacity style={styles.declineButton} onPress={handleDecline}>
//         <Text style={styles.declineButtonText}>Decline</Text>
//       </TouchableOpacity>

//       <View style={styles.infoContainer}>
//         <View style={styles.infoItem}>
//           <Text style={styles.infoValue}>3.5 km</Text>
//           <Text style={styles.infoLabel}>Total Distance</Text>
//         </View>
//         <View style={styles.infoItem}>
//           <Text style={styles.infoValue}>20 mins</Text>
//           <Text style={styles.infoLabel}>Time Remaining</Text>
//         </View>
//         <View style={styles.infoItem}>
//           <Text style={styles.infoValue}>2.12 km</Text>
//           <Text style={styles.infoLabel}>Distance Away</Text>
//         </View>
//       </View>

//       <View style={styles.actionContainer}>
//         <View style={styles.communicationButtons}>
//           <TouchableOpacity style={styles.iconButton} onPress={handleChat}>
//             <MaterialCommunityIcons name="message-text" size={24} color="#FF6B35" />
//           </TouchableOpacity>
          
//           <TouchableOpacity style={styles.navigationButton} onPress={handleNavigation}>
//             <MaterialCommunityIcons name="navigation" size={28} color="#FFF" />
//           </TouchableOpacity>
          
//           <TouchableOpacity style={styles.iconButton} onPress={handleCall}>
//             <MaterialCommunityIcons name="phone" size={24} color="#FF6B35" />
//           </TouchableOpacity>
//         </View>

//         <View style={styles.statusButtons}>
//           {orderStatus === 'accepted' && (
//             <TouchableOpacity 
//               style={[styles.statusButton, styles.pickupButton]} 
//               onPress={handleOrderPicked}
//             >
//               <Text style={styles.statusButtonText}>Order Picked</Text>
//             </TouchableOpacity>
//           )}
          
//           {orderStatus === 'picked' && (
//             <TouchableOpacity 
//               style={[styles.statusButton, styles.deliveredButton]} 
//               onPress={handleOrderDelivered}
//             >
//               <Text style={styles.statusButtonText}>Order Delivered</Text>
//             </TouchableOpacity>
//           )}
          
//           {orderStatus === 'delivered' && (
//             <View style={[styles.statusButton, styles.completedButton]}>
//               <Text style={styles.statusButtonText}>Completed</Text>
//             </View>
//           )}
//         </View>
//       </View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#fff' },
//   map: { flex: 1 },
//   mapFallback: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f0f0f0',
//   },
//   fallbackText: {
//     fontSize: 16,
//     color: '#666',
//     textAlign: 'center',
//   },
//   declineButton: {
//     position: 'absolute',
//     top: 50,
//     right: 20,
//     backgroundColor: '#FF6B35',
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 25,
//     elevation: 5,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.25,
//     shadowRadius: 3.84,
//   },
//   declineButtonText: {
//     color: '#FFF',
//     fontWeight: 'bold',
//     fontSize: 16,
//   },
//   infoContainer: {
//     position: 'absolute',
//     bottom: 200,
//     left: 20,
//     right: 20,
//     backgroundColor: '#FFF',
//     borderRadius: 15,
//     padding: 15,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     elevation: 5,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.25,
//     shadowRadius: 3.84,
//   },
//   infoItem: { alignItems: 'center', flex: 1 },
//   infoValue: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 5,
//   },
//   infoLabel: {
//     fontSize: 12,
//     color: '#666',
//     textAlign: 'center',
//   },
//   actionContainer: {
//     position: 'absolute',
//     bottom: 20,
//     left: 20,
//     right: 20,
//   },
//   communicationButtons: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 15,
//   },
//   iconButton: {
//     width: 50,
//     height: 50,
//     backgroundColor: '#FFF',
//     borderRadius: 25,
//     justifyContent: 'center',
//     alignItems: 'center',
//     elevation: 3,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.22,
//     shadowRadius: 2.22,
//   },
//   navigationButton: {
//     width: 60,
//     height: 60,
//     backgroundColor: '#FF6B35',
//     borderRadius: 30,
//     justifyContent: 'center',
//     alignItems: 'center',
//     elevation: 5,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.25,
//     shadowRadius: 3.84,
//   },
//   statusButtons: { gap: 10 },
//   statusButton: {
//     paddingVertical: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//   },
//   pickupButton: { backgroundColor: '#4CAF50' },
//   deliveredButton: { backgroundColor: '#2196F3' },
//   completedButton: { backgroundColor: '#9E9E9E' },
//   statusButtonText: {
//     color: '#FFF',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
// });

// export default DriverMapScreen;
