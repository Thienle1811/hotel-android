import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

// Tính toán kích thước ô phòng để hiển thị đều 2 cột trên mọi thiết bị
const { width } = Dimensions.get('window');
const cardWidth = (width - 40) / 2; 

export default function DashboardScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();

    // Tự động tải lại dữ liệu (refresh) khi quay lại màn hình này từ các màn hình khác
    const unsubscribe = navigation.addListener('focus', () => {
      loadDashboard();
    });

    return unsubscribe;
  }, [navigation]);

  const loadDashboard = async () => {
    try {
      // 1. Kiểm tra Token đăng nhập
      const token = await SecureStore.getItemAsync('userToken');
      if (!token) {
        navigation.replace('Login');
        return;
      }

      // 2. Gọi API lấy danh sách phòng
      const config = {
        headers: { Authorization: `Token ${token}` }
      };
      
      const response = await client.get('/api/dashboard/', config);
      setRooms(response.data);
    
    } catch (error) {
      console.log(error);
      // Nếu lỗi 401 (Unauthorized) nghĩa là token hết hạn -> Logout
      if (error.response && error.response.status === 401) {
          handleLogout();
      } else {
          Alert.alert('Lỗi', 'Không tải được dữ liệu phòng. Vui lòng kiểm tra mạng.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Hàm xử lý Đăng xuất
  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('userToken');
    navigation.replace('Login');
  };

  // Hàm chọn màu sắc dựa trên trạng thái phòng
  const getStatusColor = (status) => {
    switch (status) {
      case 'Occupied': return '#e74c3c'; // Đỏ (Có khách)
      case 'Booked':
      case 'Confirmed': return '#f39c12'; // Vàng (Đặt trước)
      case 'Dirty': return '#95a5a6'; // Xám (Chờ dọn)
      default: return '#2ecc71'; // Xanh (Trống)
    }
  };

  const renderRoom = ({ item }) => (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: getStatusColor(item.status) }]}
      onPress={() => navigation.navigate('RoomDetail', { roomId: item.room_id })}
    >
      <Text style={styles.roomNumber}>{item.room_number}</Text>
      <Text style={styles.roomStatus}>{item.status_display}</Text>
      
      {/* Hiển thị tên khách nếu có, hoặc giá phòng nếu trống */}
      {item.guest_name ? (
        <Text style={styles.guestName}>👤 {item.guest_name}</Text>
      ) : (
        <Text style={styles.price}>{parseInt(item.price).toLocaleString()} đ</Text>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#0000ff" /></View>;
  }

  return (
    <View style={styles.container}>
      {/* --- HEADER --- */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Sơ Đồ Khách Sạn</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>

      {/* --- MENU CHỨC NĂNG (GRID 2x2 + 2) --- */}
      <View style={styles.menuGrid}>
          
          {/* Hàng 1: Đặt phòng, Yêu cầu */}
          <TouchableOpacity 
            style={[styles.menuBtnSmall, { backgroundColor: '#3498db' }]} 
            onPress={() => navigation.navigate('BookingList')}
          >
            <Text style={styles.menuIcon}>📅</Text>
            <Text style={styles.menuText}>Đặt phòng</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.menuBtnSmall, { backgroundColor: '#3498db' }]} 
            onPress={() => navigation.navigate('RequestList')}
          >
            <Text style={styles.menuIcon}>🔔</Text>
            <Text style={styles.menuText}>Yêu cầu</Text>
          </TouchableOpacity>

          {/* Hàng 2: Báo cáo, Lịch trực */}
          <TouchableOpacity 
            style={[styles.menuBtnSmall, { backgroundColor: '#3498db' }]} 
            onPress={() => navigation.navigate('Stats')}
          >
            <Text style={styles.menuIcon}>📊</Text>
            <Text style={styles.menuText}>Báo cáo</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.menuBtnSmall, { backgroundColor: '#3498db' }]} 
            onPress={() => navigation.navigate('Schedule')}
          >
            <Text style={styles.menuIcon}>📆</Text>
            <Text style={styles.menuText}>Lịch trực</Text>
          </TouchableOpacity>
          
          {/* Hàng 3: Khách hàng, Tra cứu giá */}
          <TouchableOpacity 
            style={[styles.menuBtnSmall, { backgroundColor: '#3498db' }]} 
            onPress={() => navigation.navigate('GuestList')}
          >
            <Text style={styles.menuIcon}>👥</Text>
            <Text style={styles.menuText}>Khách hàng</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.menuBtnSmall, { backgroundColor: '#3498db' }]} 
            onPress={() => navigation.navigate('ServiceLookup')}
          >
            <Text style={styles.menuIcon}>💰</Text>
            <Text style={styles.menuText}>Tra cứu giá</Text>
          </TouchableOpacity>

      </View>
      {/* ---------------------------------- */}

      {/* --- DANH SÁCH PHÒNG --- */}
      <FlatList
        data={rooms}
        keyExtractor={(item) => item.room_id.toString()}
        renderItem={renderRoom}
        numColumns={2}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', paddingTop: 10 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // Style cho Header (Tiêu đề + Nút Logout)
  headerRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 15, 
    marginBottom: 15 
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50' },
  logoutBtn: { backgroundColor: '#e74c3c', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  logoutText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  list: { paddingHorizontal: 10, paddingBottom: 20 },
  
  // Style cho Menu Grid
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginBottom: 5,
  },
  menuBtnSmall: {
    width: '48%', // Chia đôi màn hình (trừ khoảng cách)
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
    elevation: 3,
    flexDirection: 'row', // Icon nằm ngang với chữ
    justifyContent: 'center'
  },
  menuIcon: { fontSize: 20, color: '#fff', marginRight: 8 },
  menuText: { fontSize: 15, fontWeight: 'bold', color: '#fff' },

  // Style cho Thẻ Phòng (Card)
  card: {
    width: cardWidth,
    margin: 5,
    padding: 15,
    borderRadius: 10,
    elevation: 3,
    minHeight: 120, // Chiều cao tối thiểu để các ô bằng nhau
    justifyContent: 'center',
    alignItems: 'center',
  },
  roomNumber: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
  roomStatus: { fontSize: 14, color: '#fff', marginBottom: 5, fontStyle: 'italic' },
  
  guestName: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#fff', 
    backgroundColor: 'rgba(0,0,0,0.2)', 
    padding: 4, 
    borderRadius: 5 
  },
  price: { fontSize: 14, color: '#fff' }
});