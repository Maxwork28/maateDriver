export const DRIVER_DATA = {
  name: "Brandon",
  location: "H-70, Sector 63, Noida",
  todaysEarnings: {
    amount: "Rs 2,000.50",
    deliveries: 12,
    hours: 6.5,
    rating: 4.5
  }
};

export const ORDERS_DATA = [
  {
    id: "#12345687",
    restaurant: {
      name: "Aunty's Kitchen",
      address: "GT Road, Ludhiana"
    },
    type: "subscription",
    amount: "Rs150.50",
    paymentType: "COD",
    customer: {
      address: "#744, UE, Phase-II, Ludhiana"
    },
    distance: "3.5km",
    items: "French Fries(1), Chicken Biryani(2), Smoky Chicken BBQ Burger(1)",
    orderReceivedTime: "01:10 PM",
    deliveryTime: "01:45 PM",
    status: "Pickup Ready"
  },
  {
    id: "#12345688",
    restaurant: {
      name: "Pizza Palace",
      address: "Main Street, Chandigarh"
    },
     type: "subscription",
    amount: "Rs250.75",
    paymentType: "Prepaid",
    customer: {
      address: "#220, Sector 34, Chandigarh"
    },
    distance: "5.2km",
    items: "Margherita Pizza(1), Garlic Bread(2)",
    orderReceivedTime: "01:20 PM",
    deliveryTime: "01:50 PM",
    status: "On the way"
  },
  {
    id: "#12345689",
    restaurant: {
      name: "Burger Junction",
      address: "Sector 17, Chandigarh"
    },
     type: "one-time", 
    amount: "Rs180.25",
    paymentType: "COD",
    customer: {
      address: "#456, Sector 22, Chandigarh"
    },
    distance: "2.8km",
    items: "Chicken Burger(2), Fries(1), Coke(2)",
    orderReceivedTime: "01:15 PM",
    deliveryTime: "01:40 PM",
    status: "Ready for pickup"
  },
  {
    id: "#12345690",
    restaurant: {
      name: "Dosa Corner",
      address: "Phase 3B2, Mohali"
    },
     type: "one-time", 
    amount: "Rs120.00",
    paymentType: "Prepaid",
    customer: {
      address: "#789, Phase 5, Mohali"
    },
    distance: "4.1km",
    items: "Masala Dosa(2), Sambhar(1), Coconut Chutney(1)",
    orderReceivedTime: "01:25 PM",
    deliveryTime: "02:00 PM",
    status: "Preparing"
  }
];

export const TABS = ["One Time", "Subscriptions"];