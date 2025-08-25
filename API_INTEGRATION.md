# Driver App API Integration

This document explains the API integration for the Driver App, including setup, configuration, and usage.

## 📁 Project Structure

```
driverapp/src/
├── services/
│   ├── apiConfig.ts          # API configuration and types
│   ├── apiConnector.ts       # HTTP client and auth management
│   └── driverApi.ts          # Driver-specific API services
├── context/
│   └── DriverContext.tsx     # React context for state management
└── app/
    ├── components/
    │   ├── common/
    │   │   ├── auth-screen.tsx    # Login screen with API integration
    │   │   └── otp-screen.tsx     # OTP verification screen
    │   └── driver/
    │       └── dashboard.tsx      # Dashboard with real-time data
    ├── (auth)/
    │   ├── index.tsx         # Auth routing
    │   └── otp.tsx           # OTP routing
    └── _layout.tsx           # Root layout with context provider
```

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
cd driverapp
npm install @react-native-async-storage/async-storage
```

### 2. Configure API Base URL

Update the base URL in `src/services/apiConfig.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://YOUR_BACKEND_IP:3001/api', // Update this
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};
```

### 3. Start the Backend

Make sure your backend server is running:

```bash
cd maateBackend
npm install
npm run dev
```

## 🔐 Authentication Flow

### Simplified Auth Process

1. **Phone Number Entry**: Driver enters phone number
2. **Auto-Registration**: If driver doesn't exist, they're automatically registered
3. **OTP Verification**: Driver receives and verifies OTP
4. **Token Storage**: JWT token is stored in AsyncStorage
5. **Auto-Navigation**: App navigates to appropriate screen based on registration status

### API Endpoints Used

- `POST /api/driver/send-otp` - Send OTP (auto-registers new users)
- `POST /api/driver/verify-otp` - Verify OTP and login
- `POST /api/driver/logout` - Logout and clear token

## 📱 Features Implemented

### 1. Authentication
- ✅ Phone number validation
- ✅ OTP sending and verification
- ✅ Auto-registration for new users
- ✅ JWT token management
- ✅ Automatic logout on token expiry

### 2. Driver Dashboard
- ✅ Real-time driver data display
- ✅ Registration progress tracking
- ✅ Online/offline status toggle
- ✅ Logout functionality
- ✅ Loading states and error handling

### 3. Registration Flow
- ✅ Step-by-step registration process
- ✅ Progress tracking
- ✅ Form validation
- ✅ Image upload support (ready for implementation)

## 🔧 API Services

### Driver Auth API
```typescript
// Send OTP (auto-registers if new user)
const result = await sendOTP(phoneNumber);

// Verify OTP and login
const result = await verifyOTP(phoneNumber, otp);

// Logout
await logout();
```

### Driver Profile API
```typescript
// Get driver profile
const profile = await getProfile();

// Update profile
await updateProfile(profileData);

// Get dashboard data
const dashboard = await getDashboard();

// Update online status
await updateOnlineStatus(isOnline);
```

### Driver Registration API
```typescript
// Get registration progress
const progress = await getRegistrationProgress();

// Update personal details (Step 1)
await updatePersonalDetails(data);

// Update bank details (Step 2)
await updateBankDetails(data);

// Update Aadhar details (Step 3)
await updateAadharDetails();

// Update driving license (Step 4)
await updateDrivingLicenseDetails();

// Update vehicle details (Step 5)
await updateVehicleDetails(data);

// Complete registration (Step 7)
await completeRegistration();
```

## 🎯 Usage Examples

### Using the Driver Context

```typescript
import { useDriver } from '../context/DriverContext';

const MyComponent = () => {
  const { state, sendOTP, verifyOTP } = useDriver();

  const handleLogin = async () => {
    try {
      const result = await sendOTP('1234567890');
      if (result.success) {
        // Navigate to OTP screen
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <View>
      {state.isLoading && <ActivityIndicator />}
      {state.error && <Text>{state.error}</Text>}
      {state.driver && <Text>Welcome {state.driver.firstName}</Text>}
    </View>
  );
};
```

### Direct API Usage

```typescript
import { driverAuthApi, driverProfileApi } from '../services/driverApi';

// Direct API calls
const authResult = await driverAuthApi.sendOTP('1234567890');
const profile = await driverProfileApi.getProfile();
```

## 🔄 State Management

The app uses React Context with useReducer for state management:

### State Structure
```typescript
interface DriverState {
  driver: Driver | null;
  dashboard: DashboardData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}
```

### Actions Available
- `sendOTP(phone)` - Send OTP and auto-register if needed
- `verifyOTP(phone, otp)` - Verify OTP and login
- `logout()` - Logout and clear data
- `getProfile()` - Fetch driver profile
- `updateProfile(data)` - Update profile information
- `getDashboard()` - Fetch dashboard data
- `updateOnlineStatus(isOnline)` - Toggle online status
- All registration step functions

## 🛠️ Error Handling

The API integration includes comprehensive error handling:

1. **Network Errors**: Automatic retry and user-friendly messages
2. **Authentication Errors**: Automatic logout on token expiry
3. **Validation Errors**: Form validation with helpful messages
4. **Loading States**: Proper loading indicators during API calls

## 🔒 Security Features

1. **JWT Token Storage**: Secure token storage in AsyncStorage
2. **Automatic Token Refresh**: Handled by the API connector
3. **Secure Headers**: All requests include proper authentication headers
4. **Error Sanitization**: Sensitive information is not exposed in error messages

## 🧪 Testing

### Test OTP
For development, use the hardcoded OTP: `123456`

### Test Phone Numbers
Any 10-digit phone number will work for testing.

## 🚨 Troubleshooting

### Common Issues

1. **API Connection Failed**
   - Check if backend server is running
   - Verify API base URL in `apiConfig.ts`
   - Check network connectivity

2. **Authentication Issues**
   - Clear AsyncStorage: `await AsyncStorage.clear()`
   - Restart the app
   - Check JWT token validity

3. **OTP Not Received**
   - Use test OTP: `123456`
   - Check console for API response
   - Verify phone number format

### Debug Mode

Enable debug logging by checking the console for:
- API request/response logs
- Authentication status
- Error messages

## 📈 Next Steps

1. **Image Upload**: Implement image upload for documents
2. **Real-time Updates**: Add WebSocket for real-time order updates
3. **Push Notifications**: Implement push notification handling
4. **Offline Support**: Add offline data caching
5. **Analytics**: Add usage analytics and crash reporting

## 📞 Support

For issues or questions:
1. Check the console logs for error details
2. Verify API endpoints are working
3. Ensure all dependencies are installed
4. Check network connectivity
