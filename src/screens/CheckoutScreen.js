import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function CheckoutScreen({ route, navigation }) {
  const { reservationId, roomNumber } = route.params;
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchBillDetails();
  }, []);

  const fetchBillDetails = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const response = await client.get(`/api/reservation/${reservationId}/checkout/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setBill(response.data);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lấy thông tin hóa đơn');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCheckout = async () => {
    Alert.alert(
      'Xác nhận',
      `Thanh toán và trả phòng ${roomNumber}?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'ĐỒNG Ý', 
          onPress: async () => {
            setProcessing(true);
            try {
              const token = await SecureStore.getItemAsync('userToken');
              await client.post(`/api/reservation/${reservationId}/checkout/`, {}, {
                headers: { Authorization: `Token ${token}` }
              });
              
              Alert.alert('Thành công', 'Đã trả phòng thành công!', [
                { text: 'Về trang chủ', onPress: () => navigation.navigate('Dashboard') }
              ]);
            } catch (error) {
              Alert.alert('Lỗi', 'Có lỗi xảy ra khi trả phòng');
            } finally {
              setProcessing(false);
            }
          }
        }
      ]
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#0000ff" /></View>;
  if (!bill) return <View style={styles.center}><Text>Lỗi dữ liệu</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Hóa Đơn Phòng {bill.room_number}</Text>

      {/* 1. THÔNG TIN CHUNG */}
      <View style={styles.section}>
        <Text style={styles.label}>Khách hàng: <Text style={styles.value}>{bill.guest_name}</Text></Text>
        <Text style={styles.label}>Check-in: <Text style={styles.value}>{new Date(bill.check_in).toLocaleString()}</Text></Text>
        <Text style={styles.label}>Check-out: <Text style={styles.value}>{new Date(bill.check_out_now).toLocaleString()}</Text></Text>
      </View>

      {/* 2. TIỀN PHÒNG */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Tiền phòng</Text>
        <View style={styles.rowBetween}>
            <Text style={styles.textDetail}>{bill.num_nights} đêm x {parseInt(bill.price_per_night).toLocaleString()}</Text>
            <Text style={styles.textPrice}>{parseInt(bill.total_room_cost).toLocaleString()} đ</Text>
        </View>
      </View>

      {/* 3. DỊCH VỤ */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>2. Dịch vụ ({bill.service_list?.length || 0})</Text>
        {bill.service_list && bill.service_list.length > 0 ? (
            bill.service_list.map((item, index) => (
                <View key={index} style={styles.rowBetween}>
                    <Text style={styles.textDetail}>{item.item_name} (x{item.quantity})</Text>
                    <Text style={styles.textPrice}>{parseInt(item.total).toLocaleString()} đ</Text>
                </View>
            ))
        ) : (
            <Text style={{fontStyle: 'italic', color: '#7f8c8d'}}>Không sử dụng</Text>
        )}
        <View style={styles.divider} />
        <View style={styles.rowBetween}>
            <Text style={{fontWeight: 'bold'}}>Tổng dịch vụ:</Text>
            <Text style={styles.textPrice}>{parseInt(bill.total_service_cost).toLocaleString()} đ</Text>
        </View>
      </View>

      {/* 4. TỔNG KẾT & TRỪ CỌC */}
      <View style={[styles.section, {borderWidth: 1, borderColor: '#2980b9'}]}>
        <View style={styles.rowBetween}>
            <Text style={styles.label}>Tổng cộng (Phòng + DV):</Text>
            <Text style={[styles.textPrice, {fontSize: 18}]}>
                {parseInt(bill.total_room_cost + bill.total_service_cost).toLocaleString()} đ
            </Text>
        </View>

        {/* 👇 HIỂN THỊ TIỀN CỌC NẾU CÓ */}
        {bill.deposit > 0 && (
            <View style={styles.rowBetween}>
                <Text style={[styles.label, {color: '#c0392b'}]}>Trừ cọc đã thanh toán:</Text>
                <Text style={[styles.textPrice, {color: '#c0392b'}]}>
                    - {parseInt(bill.deposit).toLocaleString()} đ
                </Text>
            </View>
        )}
        
        <View style={styles.divider} />
        
        <View style={styles.totalRow}>
            <Text style={styles.finalLabel}>PHẢI THANH TOÁN:</Text>
            <Text style={styles.finalPrice}>{parseInt(bill.final_bill).toLocaleString()} đ</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.btn, processing && styles.btnDisabled]} 
        onPress={handleConfirmCheckout}
        disabled={processing}
      >
        {processing ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>XÁC NHẬN THANH TOÁN</Text>}
      </TouchableOpacity>
      
      <View style={{height: 50}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#2c3e50' },
  section: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  sectionTitle: { fontWeight: 'bold', fontSize: 16, marginBottom: 10, color: '#2980b9' },
  
  label: { fontSize: 15, color: '#7f8c8d', marginBottom: 5 },
  value: { color: '#2c3e50', fontWeight: '500' },
  
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  textDetail: { fontSize: 15, color: '#34495e' },
  textPrice: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50' },
  
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
  
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 },
  finalLabel: { color: '#2c3e50', fontSize: 18, fontWeight: 'bold' },
  finalPrice: { color: '#e67e22', fontSize: 24, fontWeight: 'bold' },

  btn: { backgroundColor: '#c0392b', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnDisabled: { backgroundColor: '#95a5a6' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});