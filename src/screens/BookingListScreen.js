import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function BookingListScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Tự động tải lại danh sách khi quay lại từ màn hình Tạo mới
    const unsubscribe = navigation.addListener('focus', () => {
      fetchBookings();
    });

    return unsubscribe;
  }, [navigation]);

  const fetchBookings = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const response = await client.get('/api/bookings/', {
        headers: { Authorization: `Token ${token}` }
      });
      setBookings(response.data);
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể tải danh sách đặt phòng');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookings();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed': return '#f39c12'; // Vàng (Đã xác nhận)
      case 'Occupied': return '#e74c3c';  // Đỏ (Đang ở)
      case 'Completed': return '#27ae60'; // Xanh (Hoàn thành)
      case 'Cancelled': return '#95a5a6'; // Xám (Đã hủy)
      default: return '#34495e';
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => Alert.alert('Chi tiết', `Mã đặt phòng: #${item.id}\nGhi chú: ${item.note || 'Không có'}`)}>
      <View style={[styles.statusStrip, { backgroundColor: getStatusColor(item.status) }]} />
      
      <View style={styles.cardContent}>
        <View style={styles.rowBetween}>
            <Text style={styles.roomNumber}>Phòng {item.room_number}</Text>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
        </View>
        
        <Text style={styles.guestName}>👤 {item.guest_name}</Text>
        
        <View style={styles.dateContainer}>
            <Text style={styles.dateText}>📅 Đến: {new Date(item.check_in_date).toLocaleDateString('vi-VN')}</Text>
            <Text style={styles.dateText}>👋 Đi:    {new Date(item.check_out_date).toLocaleDateString('vi-VN')}</Text>
        </View>

        {item.note ? <Text style={styles.note} numberOfLines={1}>📝 {item.note}</Text> : null}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
         <Text style={styles.headerTitle}>Danh sách Đặt trước</Text>
         
         {/* NÚT TẠO MỚI */}
         <TouchableOpacity 
            style={styles.addButton}
            onPress={() => navigation.navigate('BookingCreate')}
         >
            <Text style={styles.addButtonText}>+ Tạo mới</Text>
         </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2980b9" style={{marginTop: 20}} />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={<Text style={styles.emptyText}>Chưa có đặt phòng nào.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50' },
  addButton: { backgroundColor: '#2980b9', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 5, elevation: 2 },
  addButtonText: { color: '#fff', fontWeight: 'bold' },

  card: { backgroundColor: '#fff', borderRadius: 10, marginBottom: 15, flexDirection: 'row', elevation: 2, overflow: 'hidden' },
  statusStrip: { width: 6, height: '100%' },
  cardContent: { flex: 1, padding: 15 },
  
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  roomNumber: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  statusText: { fontWeight: 'bold', fontSize: 14 },
  
  guestName: { fontSize: 16, color: '#34495e', marginBottom: 8, fontWeight: '500' },
  dateContainer: { backgroundColor: '#ecf0f1', padding: 8, borderRadius: 5 },
  dateText: { color: '#7f8c8d', fontSize: 13, marginBottom: 2 },
  note: { marginTop: 8, fontSize: 13, color: '#95a5a6', fontStyle: 'italic' },
  
  emptyText: { textAlign: 'center', marginTop: 30, color: '#bdc3c7', fontSize: 16 }
});