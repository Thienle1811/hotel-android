import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function AddServiceScreen({ route, navigation }) {
  const { reservationId, roomNumber } = route.params; // Nhận ID đặt phòng từ màn hình trước

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State cho Modal chọn số lượng
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const response = await client.get('/api/services/', {
        headers: { Authorization: `Token ${token}` }
      });
      setServices(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không tải được danh sách dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const openQuantityModal = (item) => {
    setSelectedItem(item);
    setQuantity('1'); // Reset số lượng về 1
    setModalVisible(true);
  };

  const handleAddService = async () => {
    if (!quantity || parseInt(quantity) <= 0) {
      Alert.alert('Lỗi', 'Số lượng không hợp lệ');
      return;
    }

    setAdding(true);
    try {
      const token = await SecureStore.getItemAsync('userToken');
      
      // Gọi API thêm dịch vụ
      await client.post('/api/add-service/', {
        reservation_id: reservationId,
        item_id: selectedItem.id,
        quantity: parseInt(quantity)
      }, {
        headers: { Authorization: `Token ${token}` }
      });

      setModalVisible(false);
      Alert.alert('Thành công', `Đã thêm ${quantity} ${selectedItem.item_name} vào phòng ${roomNumber}`, [
        { text: 'OK', onPress: () => navigation.goBack() } // Quay về trang chi tiết sau khi thêm
      ]);

    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể thêm dịch vụ');
    } finally {
      setAdding(false);
    }
  };

  const renderServiceItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => openQuantityModal(item)}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.item_name}</Text>
        <Text style={styles.itemDesc}>{item.description || 'Không có mô tả'}</Text>
      </View>
      <Text style={styles.itemPrice}>{parseInt(item.price).toLocaleString()} đ</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Dịch vụ cho phòng {roomNumber}</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color="#2980b9" style={{marginTop: 20}} />
      ) : (
        <FlatList
          data={services}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderServiceItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {/* MODAL NHẬP SỐ LƯỢNG */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedItem?.item_name}</Text>
            <Text style={styles.modalSub}>Đơn giá: {selectedItem ? parseInt(selectedItem.price).toLocaleString() : 0} đ</Text>
            
            <View style={styles.inputContainer}>
                <Text>Số lượng:</Text>
                <TextInput 
                    style={styles.input} 
                    keyboardType="numeric" 
                    value={quantity}
                    onChangeText={setQuantity}
                    autoFocus={true}
                />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnText}>Hủy</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={[styles.btn, styles.btnConfirm]} onPress={handleAddService} disabled={adding}>
                <Text style={styles.btnText}>{adding ? 'Đang thêm...' : 'Xác nhận'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  header: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 15, color: '#2c3e50' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 2 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: 'bold', color: '#34495e' },
  itemDesc: { fontSize: 12, color: '#7f8c8d' },
  itemPrice: { fontSize: 16, fontWeight: 'bold', color: '#e67e22' },
  
  // Styles Modal
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { width: '80%', backgroundColor: '#fff', padding: 20, borderRadius: 10, elevation: 5 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', color: '#2980b9' },
  modalSub: { textAlign: 'center', marginBottom: 15, color: '#7f8c8d' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#bdc3c7', borderRadius: 5, padding: 8, width: 60, textAlign: 'center', marginLeft: 10, fontSize: 18 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: { flex: 1, padding: 12, borderRadius: 5, alignItems: 'center', marginHorizontal: 5 },
  btnCancel: { backgroundColor: '#95a5a6' },
  btnConfirm: { backgroundColor: '#27ae60' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});