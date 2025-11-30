import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function BookingCreateScreen({ navigation }) {
  // --- STATE DỮ LIỆU ---
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestIdNumber, setGuestIdNumber] = useState('');
  
  const [deposit, setDeposit] = useState('');
  const [note, setNote] = useState('');

  // --- STATE NGÀY THÁNG (Dạng chuỗi text) ---
  // Hàm lấy ngày hiện tại dạng DD/MM/YYYY
  const getTodayString = (offsetDays = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const [checkInText, setCheckInText] = useState(getTodayString(0)); // Mặc định hôm nay
  const [checkOutText, setCheckOutText] = useState(getTodayString(1)); // Mặc định ngày mai

  // --- STATE GIAO DIỆN ---
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, []);

  // 1. Lấy danh sách phòng
  const fetchRooms = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const response = await client.get('/api/dashboard/', {
        headers: { Authorization: `Token ${token}` }
      });
      setRooms(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không tải được danh sách phòng');
    }
  };

  // 2. Hàm chuyển đổi DD/MM/YYYY -> YYYY-MM-DD (ISO) để gửi lên Server
  const parseDateToISO = (dateStr) => {
    try {
        const parts = dateStr.split('/');
        if (parts.length !== 3) return null;
        
        const day = parts[0];
        const month = parts[1];
        const year = parts[2];
        
        // Kiểm tra sơ bộ
        if (day.length > 2 || month.length > 2 || year.length !== 4) return null;
        
        // Trả về định dạng ISO: YYYY-MM-DD
        return `${year}-${month}-${day}`;
    } catch (e) {
        return null;
    }
  };

  // 3. Gửi Booking
  const handleCreateBooking = async () => {
    if (!selectedRoom || !guestName || !guestPhone) {
      Alert.alert('Thiếu thông tin', 'Vui lòng chọn Phòng, nhập Tên và SĐT khách.');
      return;
    }

    // Validate ngày tháng
    const isoCheckIn = parseDateToISO(checkInText);
    const isoCheckOut = parseDateToISO(checkOutText);

    if (!isoCheckIn || !isoCheckOut) {
        Alert.alert('Lỗi ngày tháng', 'Vui lòng nhập đúng định dạng ngày: dd/mm/yyyy (Ví dụ: 30/11/2025)');
        return;
    }

    setLoading(true);
    try {
      const token = await SecureStore.getItemAsync('userToken');
      
      const payload = {
        room_id: selectedRoom.room_id,
        guest_name: guestName,
        guest_phone: guestPhone,
        guest_id_number: guestIdNumber,
        check_in_date: new Date(isoCheckIn).toISOString(),
        check_out_date: new Date(isoCheckOut).toISOString(),
        deposit: deposit ? parseInt(deposit) : 0,
        note: note
      };

      await client.post('/api/bookings/', payload, {
        headers: { Authorization: `Token ${token}` }
      });

      Alert.alert('Thành công', `Đã tạo đặt phòng cho ${guestName}!`, [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);

    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể tạo đặt phòng. Kiểm tra lại dữ liệu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      
      {/* 1. CHỌN PHÒNG */}
      <View style={styles.section}>
        <Text style={styles.label}>Chọn phòng (*)</Text>
        <TouchableOpacity style={styles.dropdownBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.dropdownText}>
            {selectedRoom ? `Phòng ${selectedRoom.room_number} - ${selectedRoom.room_type}` : '-- Bấm để chọn phòng --'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 2. THÔNG TIN KHÁCH */}
      <View style={styles.section}>
        <Text style={styles.header}>Thông tin khách hàng</Text>
        <TextInput style={styles.input} placeholder="Họ và tên (*)" value={guestName} onChangeText={setGuestName} />
        <TextInput style={styles.input} placeholder="Số điện thoại (*)" keyboardType="phone-pad" value={guestPhone} onChangeText={setGuestPhone} />
        <TextInput style={styles.input} placeholder="Số CCCD / CMND" keyboardType="numeric" value={guestIdNumber} onChangeText={setGuestIdNumber} />
      </View>

      {/* 3. THỜI GIAN & TIỀN CỌC (NHẬP TAY) */}
      <View style={styles.section}>
        <Text style={styles.header}>Chi tiết đặt phòng</Text>
        
        <View style={styles.row}>
            <View style={{flex: 1, marginRight: 5}}>
                <Text style={styles.label}>Ngày đến (dd/mm/yyyy):</Text>
                <TextInput 
                    style={styles.dateInput} 
                    placeholder="30/11/2025" 
                    value={checkInText} 
                    onChangeText={setCheckInText} 
                    keyboardType="numeric"
                />
            </View>
            <View style={{flex: 1, marginLeft: 5}}>
                <Text style={styles.label}>Ngày đi (dd/mm/yyyy):</Text>
                <TextInput 
                    style={styles.dateInput} 
                    placeholder="01/12/2025" 
                    value={checkOutText} 
                    onChangeText={setCheckOutText} 
                    keyboardType="numeric"
                />
            </View>
        </View>

        <Text style={[styles.label, {marginTop: 10}]}>Tiền đặt cọc (VNĐ):</Text>
        <TextInput 
            style={styles.input} 
            placeholder="0" 
            keyboardType="numeric" 
            value={deposit} 
            onChangeText={setDeposit} 
        />
        
        <TextInput 
            style={[styles.input, {height: 80, textAlignVertical: 'top'}]} 
            placeholder="Ghi chú thêm..." 
            multiline={true}
            value={note} 
            onChangeText={setNote} 
        />
      </View>

      {/* NÚT XÁC NHẬN */}
      <TouchableOpacity 
        style={[styles.btn, loading && styles.btnDisabled]} 
        onPress={handleCreateBooking}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>TẠO ĐẶT PHÒNG</Text>}
      </TouchableOpacity>

      <View style={{height: 50}} />

      {/* MODAL CHỌN PHÒNG */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Danh sách phòng</Text>
                <FlatList 
                    data={rooms}
                    keyExtractor={item => item.room_id.toString()}
                    renderItem={({item}) => (
                        <TouchableOpacity 
                            style={[styles.roomItem, item.status === 'Occupied' && styles.roomOccupied]}
                            onPress={() => {
                                setSelectedRoom(item);
                                setModalVisible(false);
                            }}
                        >
                            <View>
                                <Text style={styles.roomText}>Phòng {item.room_number}</Text>
                                <Text style={styles.roomSub}>{item.status_display}</Text>
                            </View>
                            <Text style={{color: '#2980b9'}}>{parseInt(item.price).toLocaleString()}đ</Text>
                        </TouchableOpacity>
                    )}
                />
                <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
                    <Text style={{color: 'white', fontWeight: 'bold'}}>Đóng</Text>
                </TouchableOpacity>
            </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  section: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  header: { fontSize: 16, fontWeight: 'bold', color: '#2980b9', marginBottom: 10 },
  label: { marginBottom: 5, color: '#7f8c8d', fontWeight: '500' },
  
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 16, marginBottom: 10 },
  // Style riêng cho ô nhập ngày để nó nổi bật
  dateInput: { borderWidth: 1, borderColor: '#3498db', borderRadius: 8, padding: 10, fontSize: 16, fontWeight: 'bold', color: '#2c3e50', textAlign: 'center' },
  
  dropdownBtn: { borderWidth: 1, borderColor: '#3498db', borderRadius: 8, padding: 12, backgroundColor: '#f0f8ff' },
  dropdownText: { fontSize: 16, color: '#2c3e50', textAlign: 'center', fontWeight: 'bold' },
  
  row: { flexDirection: 'row' },
  
  btn: { backgroundColor: '#27ae60', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnDisabled: { backgroundColor: '#95a5a6' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '90%', height: '70%', backgroundColor: '#fff', borderRadius: 10, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  roomItem: { padding: 15, borderBottomWidth: 1, borderColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roomOccupied: { backgroundColor: '#fce4ec' }, 
  roomText: { fontSize: 16, fontWeight: 'bold' },
  roomSub: { color: '#7f8c8d', fontSize: 12 },
  closeBtn: { marginTop: 10, backgroundColor: '#e74c3c', padding: 12, borderRadius: 8, alignItems: 'center' }
});