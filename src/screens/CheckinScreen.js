import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

// Các loại giấy tờ
const ID_TYPES = ['CMND/CCCD', 'PASSPORT', 'GPLX'];

export default function CheckinScreen({ route, navigation }) {
  const { roomId, roomNumber } = route.params;
  
  // --- STATE KHÁCH CHÍNH ---
  const [name, setName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [idType, setIdType] = useState('CMND/CCCD');
  const [phone, setPhone] = useState('');
  const [licensePlate, setLicensePlate] = useState('');

  // --- STATE NGƯỜI ĐI CÙNG ---
  const [subGuests, setSubGuests] = useState([]);
  
  const [loading, setLoading] = useState(false);

  // Hàm thêm người đi cùng
  const addSubGuest = () => {
    setSubGuests([
      ...subGuests, 
      { name: '', idNumber: '', idType: 'CMND/CCCD', phone: '', licensePlate: '' }
    ]);
  };

  const removeSubGuest = (index) => {
    const newGuests = [...subGuests];
    newGuests.splice(index, 1);
    setSubGuests(newGuests);
  };

  const updateSubGuest = (index, field, value) => {
    const newGuests = [...subGuests];
    newGuests[index][field] = value;
    setSubGuests(newGuests);
  };

  const handleCheckin = async () => {
    if (!name || !idNumber) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập Tên và Số giấy tờ khách chính');
      return;
    }

    for (let i = 0; i < subGuests.length; i++) {
        if (!subGuests[i].name || !subGuests[i].idNumber) {
            Alert.alert('Thiếu thông tin', `Người đi cùng thứ ${i + 1} đang thiếu Tên hoặc Số giấy tờ`);
            return;
        }
    }

    setLoading(true);
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const config = { headers: { Authorization: `Token ${token}` } };

      const payload = {
        full_name: name,
        id_number: idNumber,
        id_type: idType,
        phone: phone,
        license_plate: licensePlate,
        sub_guests: subGuests.map(g => ({
            full_name: g.name,
            id_number: g.idNumber,
            id_type: g.idType,
            phone: g.phone,
            license_plate: g.licensePlate
        }))
      };

      await client.post(`/api/room/${roomId}/walk-in/`, payload, config);

      Alert.alert('Thành công', `Đã Check-in phòng ${roomNumber}`, [
        { text: 'OK', onPress: () => navigation.navigate('Dashboard') }
      ]);
      
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể check-in. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const IdTypeSelector = ({ selected, onSelect }) => (
    <View style={styles.idTypeContainer}>
        {ID_TYPES.map((type) => (
            <TouchableOpacity 
                key={type}
                style={[styles.idTypeBtn, selected === type && styles.idTypeBtnSelected]}
                onPress={() => onSelect(type)}
            >
                <Text style={[styles.idTypeText, selected === type && styles.idTypeTextSelected]}>
                    {type}
                </Text>
            </TouchableOpacity>
        ))}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Check-in Phòng {roomNumber}</Text>
      
      {/* --- FORM KHÁCH CHÍNH --- */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Khách đại diện (Chủ phòng)</Text>
        
        <Text style={styles.label}>Loại giấy tờ:</Text>
        <IdTypeSelector selected={idType} onSelect={setIdType} />

        <TextInput style={styles.input} placeholder="Họ và tên (*)" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Số giấy tờ (*)" value={idNumber} onChangeText={setIdNumber} />
        
        <View style={styles.row}>
            <TextInput style={[styles.input, {flex: 1, marginRight: 5}]} placeholder="Số điện thoại" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            <TextInput style={[styles.input, {flex: 1, marginLeft: 5}]} placeholder="Biển số xe" value={licensePlate} onChangeText={setLicensePlate} />
        </View>
      </View>

      {/* --- FORM NGƯỜI ĐI CÙNG --- */}
      <View style={styles.section}>
        <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>2. Người ở cùng ({subGuests.length})</Text>
            <TouchableOpacity onPress={addSubGuest}>
                <Text style={styles.addText}>+ Thêm người</Text>
            </TouchableOpacity>
        </View>

        {subGuests.map((guest, index) => (
            <View key={index} style={styles.subGuestCard}>
                <View style={styles.rowBetween}>
                    <Text style={styles.subGuestLabel}>Người thứ {index + 1}</Text>
                    <TouchableOpacity onPress={() => removeSubGuest(index)}>
                        <Text style={styles.removeText}>Xóa ✕</Text>
                    </TouchableOpacity>
                </View>
                
                {/* 👇 Phần này đã được sửa lại giao diện giống hệt khách chính */}
                <Text style={styles.label}>Loại giấy tờ:</Text>
                <IdTypeSelector selected={guest.idType} onSelect={(val) => updateSubGuest(index, 'idType', val)} />
                
                <TextInput 
                    style={styles.input} // Sử dụng style 'input'
                    placeholder="Họ và tên (*)" 
                    value={guest.name} 
                    onChangeText={(val) => updateSubGuest(index, 'name', val)} 
                />
                <TextInput 
                    style={styles.input} // Sử dụng style 'input'
                    placeholder="Số giấy tờ (*)" 
                    value={guest.idNumber} 
                    onChangeText={(val) => updateSubGuest(index, 'idNumber', val)} 
                />
                
                <View style={styles.row}>
                    <TextInput 
                        style={[styles.input, {flex: 1, marginRight: 5}]} // Sử dụng style 'input'
                        placeholder="Số điện thoại" 
                        keyboardType="phone-pad"
                        value={guest.phone} 
                        onChangeText={(val) => updateSubGuest(index, 'phone', val)} 
                    />
                    <TextInput 
                        style={[styles.input, {flex: 1, marginLeft: 5}]} // Sử dụng style 'input'
                        placeholder="Biển số xe" 
                        value={guest.licensePlate} 
                        onChangeText={(val) => updateSubGuest(index, 'licensePlate', val)} 
                    />
                </View>
            </View>
        ))}
      </View>

      <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleCheckin} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>XÁC NHẬN CHECK-IN</Text>}
      </TouchableOpacity>
      
      <View style={{height: 50}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 15, color: '#2c3e50' },
  section: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#2980b9', marginBottom: 10 },
  label: { marginBottom: 5, color: '#7f8c8d' },
  
  // Style chính cho ô nhập liệu (Dùng chung cho cả 2 phần)
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 16, marginBottom: 10, backgroundColor: '#fff' },
  
  row: { flexDirection: 'row' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  idTypeContainer: { flexDirection: 'row', marginBottom: 10 },
  idTypeBtn: { flex: 1, padding: 8, borderWidth: 1, borderColor: '#bdc3c7', alignItems: 'center', marginHorizontal: 2, borderRadius: 5 },
  idTypeBtnSelected: { backgroundColor: '#3498db', borderColor: '#3498db' },
  idTypeText: { fontSize: 12, color: '#7f8c8d' },
  idTypeTextSelected: { color: '#fff', fontWeight: 'bold' },
  addText: { color: '#27ae60', fontWeight: 'bold', fontSize: 15 },
  
  // Card bao quanh người đi cùng
  subGuestCard: { backgroundColor: '#f9f9f9', padding: 10, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
  subGuestLabel: { fontWeight: 'bold', color: '#555' },
  removeText: { color: '#e74c3c', fontSize: 12, fontWeight: 'bold' },
  
  // Đã xóa subInput vì không dùng nữa
  
  btn: { backgroundColor: '#27ae60', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnDisabled: { backgroundColor: '#95a5a6' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});