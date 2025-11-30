import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// --- IMPORT TOÀN BỘ CÁC MÀN HÌNH ---
import AddServiceScreen from './src/screens/AddServiceScreen';
import BookingCreateScreen from './src/screens/BookingCreateScreen';
import BookingListScreen from './src/screens/BookingListScreen';
import CheckinScreen from './src/screens/CheckinScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import GuestListScreen from './src/screens/GuestListScreen'; // <--- 12. Tra cứu Khách hàng
import LoginScreen from './src/screens/LoginScreen';
import RequestListScreen from './src/screens/RequestListScreen';
import RoomDetailScreen from './src/screens/RoomDetailScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';
import ServiceLookupScreen from './src/screens/ServiceLookupScreen'; // <--- 13. Tra cứu Dịch vụ
import StatsScreen from './src/screens/StatsScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        
        {/* 1. Màn hình Đăng nhập */}
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />

        {/* 2. Màn hình Dashboard (Trang chủ) */}
        <Stack.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ 
            title: 'Trang chủ', 
            headerLeft: null // Ẩn nút back
          }} 
        />

        {/* 3. Màn hình Chi tiết phòng */}
        <Stack.Screen 
          name="RoomDetail" 
          component={RoomDetailScreen} 
          options={{ title: 'Chi tiết phòng' }} 
        />

        {/* 4. Màn hình Check-in */}
        <Stack.Screen 
          name="Checkin" 
          component={CheckinScreen} 
          options={{ title: 'Thông tin Check-in' }} 
        />

        {/* 5. Màn hình Thêm Dịch Vụ */}
        <Stack.Screen 
          name="AddService" 
          component={AddServiceScreen} 
          options={{ title: 'Thêm Dịch Vụ' }} 
        />

        {/* 6. Màn hình Thanh Toán */}
        <Stack.Screen 
          name="Checkout" 
          component={CheckoutScreen} 
          options={{ title: 'Hóa Đơn & Thanh Toán' }} 
        />

        {/* 7. Màn hình Danh sách Đặt phòng */}
        <Stack.Screen 
          name="BookingList" 
          component={BookingListScreen} 
          options={{ title: 'Quản lý Đặt phòng' }} 
        />

        {/* 8. Màn hình Tạo Đặt Phòng Mới */}
        <Stack.Screen 
          name="BookingCreate" 
          component={BookingCreateScreen} 
          options={{ title: 'Tạo Đặt Phòng Mới' }} 
        />

        {/* 9. Màn hình Báo Cáo Thống Kê */}
        <Stack.Screen 
          name="Stats" 
          component={StatsScreen} 
          options={{ title: 'Báo Cáo & Thống Kê' }} 
        />

        {/* 10. Màn hình Quản lý Yêu cầu */}
        <Stack.Screen 
          name="RequestList" 
          component={RequestListScreen} 
          options={{ title: 'Yêu cầu & Phản hồi' }} 
        />

        {/* 11. Màn hình Lịch làm việc */}
        <Stack.Screen 
          name="Schedule" 
          component={ScheduleScreen} 
          options={{ title: 'Lịch Làm Việc' }} 
        />

        {/* 12. Danh sách Khách hàng */}
        <Stack.Screen 
          name="GuestList" 
          component={GuestListScreen} 
          options={{ title: 'Tra Cứu Khách Hàng' }} 
        />
        
        {/* 13. Tra cứu Dịch vụ */}
        <Stack.Screen 
          name="ServiceLookup" 
          component={ServiceLookupScreen} 
          options={{ title: 'Tra Cứu Giá Dịch Vụ' }} 
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}