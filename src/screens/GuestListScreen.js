import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function GuestListScreen() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  
  // State cho Modal chi tiết
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState(null);

  useEffect(() => {
    fetchGuests();
  }, []);

  const fetchGuests = async (query = '') => {
    setLoading(true);
    try {
      const token = await SecureStore.getItemAsync('userToken');
      // Gọi API khách hàng với tham số tìm kiếm
      const url = query ? `/api/guests/?search=${query}` : '/api/guests/';
      
      const response = await client.get(url, {
        headers: { Authorization: `Token ${token}` }
      });
      setGuests(response.data);
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể tải danh sách khách hàng');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchGuests(searchText);
  };

  // Hàm mở Modal chi tiết khi bấm vào khách
  const openDetail = (guest) => {
    setSelectedGuest(guest);
    setModalVisible(true);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => openDetail(item)}>
      <View style={styles.avatarContainer}>
        <Text style={styles.avatarText}>{item.full_name ? item.full_name.charAt(0).toUpperCase() : '?'}</Text>
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{item.full_name}</Text>
        <Text style={styles.subInfo}>📞 {item.phone || '---'}</Text>
        <Text style={styles.subInfo}>💳 {item.id_number}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* THANH TÌM KIẾM */}
      <View style={styles.searchBar}>
        <TextInput 
            style={styles.searchInput}
            placeholder="Tìm theo Tên, SĐT, CCCD..."
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Text style={styles.searchBtnText}>🔍</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2980b9" style={{marginTop: 20}} />
      ) : (
        <FlatList
          data={guests}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.emptyText}>Không tìm thấy khách hàng nào.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {/* --- MODAL CHI TIẾT KHÁCH HÀNG (FULL THÔNG TIN) --- */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Hồ Sơ Khách Hàng</Text>
            
            {selectedGuest && (
              <ScrollView style={styles.detailScroll}>
                <DetailRow label="Họ và Tên" value={selectedGuest.full_name} isBold={true} />
                <DetailRow label="Ngày sinh" value={selectedGuest.dob ? new Date(selectedGuest.dob).toLocaleDateString('vi-VN') : 'Chưa cập nhật'} />
                
                <View style={styles.divider} />
                
                <DetailRow label="Loại giấy tờ" value={selectedGuest.id_type} />
                <DetailRow label="Số giấy tờ" value={selectedGuest.id_number} highlight={true} />
                
                <View style={styles.divider} />
                
                <DetailRow label="Số điện thoại" value={selectedGuest.phone} />
                <DetailRow label="Biển số xe" value={selectedGuest.license_plate} />
                <DetailRow label="Địa chỉ" value={selectedGuest.address} />
                
                <View style={styles.divider} />
                
                <DetailRow label="Ngày tạo hồ sơ" value={new Date(selectedGuest.created_at).toLocaleString('vi-VN')} />
              </ScrollView>
            )}

            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtnText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

// Component hiển thị từng dòng thông tin cho gọn code
const DetailRow = ({ label, value, isBold, highlight }) => (
    <View style={styles.detailRow}>
        <Text style={styles.label}>{label}:</Text>
        <Text style={[
            styles.value, 
            isBold && { fontWeight: 'bold', fontSize: 18 },
            highlight && { color: '#2980b9', fontWeight: 'bold' }
        ]}>
            {value || '---'}
        </Text>
    </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  
  searchBar: { flexDirection: 'row', marginBottom: 15 },
  searchInput: { flex: 1, backgroundColor: '#fff', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#ddd', marginRight: 10 },
  searchBtn: { backgroundColor: '#2980b9', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 15, borderRadius: 8 },
  searchBtnText: { color: '#fff', fontSize: 18 },

  card: { backgroundColor: '#fff', flexDirection: 'row', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2, alignItems: 'center' },
  avatarContainer: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#3498db', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 20 },
  infoContainer: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50', marginBottom: 4 },
  subInfo: { fontSize: 14, color: '#7f8c8d', marginBottom: 2 },
  emptyText: { textAlign: 'center', marginTop: 30, color: '#bdc3c7', fontSize: 16 },

  // Styles Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', backgroundColor: '#fff', borderRadius: 15, padding: 20, elevation: 5, maxHeight: '80%' },
  modalHeader: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 10, color: '#2c3e50' },
  
  detailScroll: { marginBottom: 15 },
  detailRow: { marginBottom: 12 },
  label: { fontSize: 14, color: '#7f8c8d', marginBottom: 2 },
  value: { fontSize: 16, color: '#2c3e50' },
  divider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 10 },

  closeBtn: { backgroundColor: '#e74c3c', padding: 12, borderRadius: 8, alignItems: 'center' },
  closeBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});