import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import client from '../api/client';

export default function ScheduleScreen() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      // Gọi API số 10
      const response = await client.get('/api/staff-schedule/', {
        headers: { Authorization: `Token ${token}` }
      });
      setSchedules(response.data);
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể tải lịch làm việc');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchSchedule();
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Reception': return { label: 'Lễ tân', color: '#2980b9', bg: '#eaf2f8' };
      case 'Housekeeping': return { label: 'Buồng phòng', color: '#e67e22', bg: '#fef5e7' };
      case 'Guard': return { label: 'Bảo vệ', color: '#27ae60', bg: '#eafaf1' };
      default: return { label: role, color: '#7f8c8d', bg: '#f5f6fa' };
    }
  };

  const getShiftLabel = (shift) => {
    switch (shift) {
      case 'Morning': return 'Ca Sáng (7h-15h)';
      case 'Afternoon': return 'Ca Chiều (15h-22h)';
      case 'Night': return 'Ca Đêm (22h-7h)';
      default: return shift;
    }
  };

  const renderItem = ({ item }) => {
    const roleInfo = getRoleBadge(item.role);
    
    return (
      <View style={styles.card}>
        <View style={styles.dateRow}>
            <Text style={styles.dateText}>📅 {new Date(item.date).toLocaleDateString('vi-VN')}</Text>
            <View style={[styles.roleBadge, { backgroundColor: roleInfo.bg }]}>
                <Text style={[styles.roleText, { color: roleInfo.color }]}>{roleInfo.label}</Text>
            </View>
        </View>

        <Text style={styles.staffName}>{item.staff_name}</Text>
        <Text style={styles.shiftText}>🕒 {getShiftLabel(item.shift)}</Text>
        
        {item.note ? (
            <Text style={styles.noteText}>📝 Ghi chú: {item.note}</Text>
        ) : null}
      </View>
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#2980b9" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Lịch Trực Nhân Viên</Text>
      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.emptyText}>Chưa có lịch làm việc sắp tới.</Text>}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15, textAlign: 'center' },
  
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#34495e'
  },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  dateText: { fontSize: 16, fontWeight: 'bold', color: '#34495e' },
  
  roleBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  roleText: { fontWeight: 'bold', fontSize: 12 },

  staffName: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 5 },
  shiftText: { fontSize: 15, color: '#555', marginBottom: 5 },
  noteText: { fontSize: 14, fontStyle: 'italic', color: '#7f8c8d', marginTop: 5 },

  emptyText: { textAlign: 'center', marginTop: 30, color: '#bdc3c7', fontSize: 16 }
});