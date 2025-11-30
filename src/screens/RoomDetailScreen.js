import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function RoomDetailScreen({ route, navigation }) {
  const { roomId } = route.params; 
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false); // State để disable nút khi đang xử lý

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchRoomDetail();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchRoomDetail = async () => {
    try {
      setLoading(true);
      const token = await SecureStore.getItemAsync('userToken');
      const config = { headers: { Authorization: `Token ${token}` } };
      
      const response = await client.get(`/api/room/${roomId}/`, config);
      setRoom(response.data);
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không tải được thông tin phòng');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  // --- HÀM XỬ LÝ CHECK-IN CHO KHÁCH ĐẶT TRƯỚC ---
  const handleBookingCheckin = async (reservationId) => {
    Alert.alert(
      'Xác nhận nhận phòng',
      'Khách đã đến và muốn nhận phòng này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'ĐỒNG Ý',
          onPress: async () => {
            setProcessing(true);
            try {
              const token = await SecureStore.getItemAsync('userToken');
              // Gọi API Check-in dành cho Booking (View số 6 trong api_views.py)
              await client.post(`/api/reservation/${reservationId}/checkin/`, {}, {
                headers: { Authorization: `Token ${token}` }
              });
              
              Alert.alert('Thành công', 'Đã nhận phòng thành công!', [
                { text: 'OK', onPress: () => fetchRoomDetail() } // Tải lại dữ liệu ngay
              ]);
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể check-in. Vui lòng thử lại.');
            } finally {
              setProcessing(false);
            }
          }
        }
      ]
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#0000ff" /></View>;
  if (!room) return <View style={styles.center}><Text>Không có dữ liệu</Text></View>;

  // --- PHÂN LOẠI TRẠNG THÁI ---
  const isOccupied = room.status === 'Occupied';
  const isVacant = room.status === 'Vacant' || room.status === 'Dirty';
  // 👇 Thêm trạng thái này:
  const isBooked = room.status === 'Confirmed' || room.status === 'Booked'; 
  
  const reservation = room.current_reservation;

  return (
    <ScrollView style={styles.container}>
      {/* 1. THÔNG TIN CƠ BẢN */}
      <View style={styles.section}>
        <Text style={styles.title}>Phòng {room.room_number}</Text>
        
        {/* Đổi màu chữ theo trạng thái */}
        <Text style={[
            styles.status, 
            { color: isOccupied ? '#c0392b' : (isBooked ? '#f39c12' : '#27ae60') }
        ]}>
          {room.status_display}
        </Text>
        
        <View style={styles.rowInfo}>
          <Text style={styles.infoLabel}>Loại phòng:</Text>
          <Text style={styles.infoValue}>{room.room_type}</Text>
        </View>
        <View style={styles.rowInfo}>
          <Text style={styles.infoLabel}>Giá niêm yết:</Text>
          <Text style={styles.infoValue}>{parseInt(room.price_per_night).toLocaleString()} đ/đêm</Text>
        </View>
      </View>

      {/* 2. THÔNG TIN KHÁCH HÀNG (Hiện cho cả Đang ở và Đã đặt) */}
      {(isOccupied || isBooked) && reservation && (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Thông tin khách hàng</Text>
          
          <View style={styles.rowInfo}>
            <Text style={styles.infoLabel}>Họ tên:</Text>
            <Text style={styles.infoValue}>👤 {reservation.guest_name}</Text>
          </View>
          
          <View style={styles.rowInfo}>
            <Text style={styles.infoLabel}>{isBooked ? 'Dự kiến đến:' : 'Ngày đến:'}</Text>
            <Text style={styles.infoValue}>📅 {new Date(reservation.check_in_date).toLocaleString()}</Text>
          </View>

           {/* Hiển thị tiền cọc nếu có */}
           {reservation.deposit > 0 && (
            <View style={styles.rowInfo}>
              <Text style={styles.infoLabel}>Đã cọc:</Text>
              <Text style={[styles.infoValue, {color: '#e67e22'}]}>{parseInt(reservation.deposit).toLocaleString()} đ</Text>
            </View>
          )}
          
          {reservation.note ? (
            <View style={{marginTop: 10}}>
                <Text style={styles.infoLabel}>Ghi chú:</Text>
                <Text style={styles.noteText}>{reservation.note}</Text>
            </View>
          ) : null}
        </View>
      )}

      {/* 3. CÁC NÚT CHỨC NĂNG */}
      <View style={styles.actionContainer}>
        
        {/* A. PHÒNG TRỐNG -> CHECK-IN KHÁCH LẺ */}
        {isVacant && (
          <TouchableOpacity 
            style={[styles.btn, styles.btnGreen]}
            onPress={() => navigation.navigate('Checkin', { 
              roomId: room.id, 
              roomNumber: room.room_number,
              price: room.price_per_night 
            })}
          >
            <Text style={styles.btnText}>📝 Check-in Khách lẻ</Text>
          </TouchableOpacity>
        )}

        {/* B. PHÒNG ĐÃ ĐẶT -> NHẬN PHÒNG (MỚI THÊM) */}
        {isBooked && reservation && (
          <TouchableOpacity 
            style={[styles.btn, styles.btnOrange, processing && styles.btnDisabled]}
            onPress={() => handleBookingCheckin(reservation.id)}
            disabled={processing}
          >
            {processing ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>🔑 Nhận phòng (Check-in)</Text>}
          </TouchableOpacity>
        )}

        {/* C. PHÒNG ĐANG Ở -> DỊCH VỤ & CHECK-OUT */}
        {isOccupied && reservation && (
          <>
            <TouchableOpacity 
              style={[styles.btn, styles.btnBlue]}
              onPress={() => navigation.navigate('AddService', { 
                reservationId: reservation.id, 
                roomNumber: room.room_number 
              })}
            >
              <Text style={styles.btnText}>🛒 Thêm dịch vụ</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.btn, styles.btnRed]}
              onPress={() => navigation.navigate('Checkout', { 
                reservationId: reservation.id,
                roomNumber: room.room_number 
              })}
            >
              <Text style={styles.btnText}>👋 Trả phòng (Check-out)</Text>
            </TouchableOpacity>
          </>
        )}

      </View>
      
      <View style={{height: 30}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  section: { backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 15, elevation: 2 },
  sectionHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 5, color: '#2c3e50' },
  
  title: { fontSize: 28, fontWeight: 'bold', color: '#2c3e50', textAlign: 'center' },
  status: { fontSize: 18, textAlign: 'center', marginBottom: 15, fontWeight: '500' },
  
  rowInfo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  infoLabel: { color: '#7f8c8d', fontSize: 16 },
  infoValue: { color: '#2c3e50', fontSize: 16, fontWeight: '500' },
  noteText: { color: '#34495e', fontStyle: 'italic', marginTop: 3, backgroundColor: '#ecf0f1', padding: 8, borderRadius: 5 },

  actionContainer: { marginTop: 5 },
  btn: { padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 12, elevation: 3, flexDirection: 'row', justifyContent: 'center' },
  btnDisabled: { backgroundColor: '#95a5a6' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  
  btnGreen: { backgroundColor: '#27ae60' },
  btnBlue: { backgroundColor: '#2980b9' },
  btnRed: { backgroundColor: '#c0392b' },
  btnOrange: { backgroundColor: '#e67e22' }, // Màu cam cho nút Nhận phòng Booking
});