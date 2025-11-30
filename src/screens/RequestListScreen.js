import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function RequestListScreen({ navigation }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null); // ID đang xử lý để hiện loading nhỏ

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const response = await client.get('/api/guest-requests/', {
        headers: { Authorization: `Token ${token}` }
      });
      setRequests(response.data);
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể tải danh sách yêu cầu');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  // Hàm cập nhật trạng thái yêu cầu (New -> Processing -> Completed)
  const updateStatus = async (item) => {
    let nextStatus = '';
    let nextStatusLabel = '';

    if (item.status === 'New') {
        nextStatus = 'Processing';
        nextStatusLabel = 'Đang xử lý';
    } else if (item.status === 'Processing') {
        nextStatus = 'Completed';
        nextStatusLabel = 'Hoàn thành';
    } else {
        return; // Đã hoàn thành thì không bấm nữa
    }

    Alert.alert(
        'Cập nhật trạng thái',
        `Chuyển yêu cầu phòng ${item.room_number} sang "${nextStatusLabel}"?`,
        [
            { text: 'Hủy', style: 'cancel' },
            { 
                text: 'Đồng ý', 
                onPress: async () => {
                    setProcessingId(item.id);
                    try {
                        const token = await SecureStore.getItemAsync('userToken');
                        // Gọi API cập nhật (PATCH)
                        await client.patch(`/api/guest-requests/${item.id}/`, 
                            { status: nextStatus },
                            { headers: { Authorization: `Token ${token}` } }
                        );
                        fetchRequests(); // Tải lại danh sách
                    } catch (error) {
                        Alert.alert('Lỗi', 'Không cập nhật được trạng thái');
                    } finally {
                        setProcessingId(null);
                    }
                } 
            }
        ]
    );
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'New': return { color: '#e74c3c', label: 'Mới (Chưa xử lý)' };
      case 'Processing': return { color: '#f39c12', label: 'Đang thực hiện' };
      case 'Completed': return { color: '#27ae60', label: 'Đã xong' };
      default: return { color: '#95a5a6', label: status };
    }
  };

  const renderItem = ({ item }) => {
    const statusInfo = getStatusInfo(item.status);
    const isProcessingThis = processingId === item.id;

    return (
      <TouchableOpacity 
        style={[styles.card, { borderLeftColor: statusInfo.color }]} 
        onPress={() => updateStatus(item)}
        disabled={isProcessingThis}
      >
        <View style={styles.cardHeader}>
            <Text style={styles.roomNumber}>Phòng {item.room_number}</Text>
            <Text style={[styles.statusText, { color: statusInfo.color }]}>
                {statusInfo.label}
            </Text>
        </View>
        
        <Text style={styles.content}>{item.content}</Text>
        <Text style={styles.date}>{new Date(item.created_at).toLocaleString('vi-VN')}</Text>
        
        {isProcessingThis && <ActivityIndicator size="small" color="#2980b9" style={{marginTop: 5}} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Danh sách Yêu cầu</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color="#2980b9" style={{marginTop: 20}} />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.emptyText}>Không có yêu cầu nào.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15 },
  
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    borderLeftWidth: 5, // Viền màu bên trái thể hiện trạng thái
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  roomNumber: { fontSize: 18, fontWeight: 'bold', color: '#34495e' },
  statusText: { fontWeight: 'bold', fontSize: 14 },
  
  content: { fontSize: 16, color: '#2c3e50', marginBottom: 10 },
  date: { fontSize: 12, color: '#7f8c8d', fontStyle: 'italic', textAlign: 'right' },
  
  emptyText: { textAlign: 'center', marginTop: 30, color: '#bdc3c7', fontSize: 16 }
});