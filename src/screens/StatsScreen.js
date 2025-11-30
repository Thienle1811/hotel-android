import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function StatsScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const response = await client.get('/api/management-stats/', {
        headers: { Authorization: `Token ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu báo cáo');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const StatCard = ({ label, value, color, isMoney }) => (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Text style={[styles.cardValue, { color: color, fontSize: isMoney ? 22 : 32 }]}>
        {isMoney ? parseInt(value).toLocaleString() + ' đ' : value}
      </Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#2980b9" /></View>;

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.headerDate}>📅 Báo cáo ngày: {new Date().toLocaleDateString('vi-VN')}</Text>

      {stats && (
        <View style={styles.grid}>
            {/* Hàng 1: Tổng quan phòng */}
            <View style={styles.row}>
                <StatCard label="Tổng số phòng" value={stats.total_rooms} color="#34495e" />
                <StatCard label="Phòng trống" value={stats.vacant_rooms} color="#27ae60" />
            </View>

            {/* Hàng 2: Khách đang ở */}
            <View style={styles.row}>
                <StatCard label="Phòng có khách" value={stats.occupied_rooms} color="#c0392b" />
                <StatCard label="Khách đang ở" value={stats.guests_in_house} color="#e67e22" />
            </View>

            {/* Hàng 3: Hoạt động hôm nay */}
            <View style={styles.row}>
                <StatCard label="Check-out hôm nay" value={stats.today_checkouts} color="#2980b9" />
                <StatCard label="Yêu cầu cần xử lý" value={stats.pending_requests} color="#8e44ad" />
            </View>

            {/* 👇 HÀNG 4: DOANH THU THÁNG (MỚI) */}
            <View style={styles.sectionHeaderContainer}>
                <Text style={styles.sectionHeader}>KẾT QUẢ KINH DOANH THÁNG {new Date().getMonth() + 1}</Text>
            </View>

            <View style={styles.row}>
                <StatCard 
                    label="Tổng Doanh Thu" 
                    value={stats.monthly_revenue} 
                    color="#d35400" 
                    isMoney={true} 
                />
                <StatCard 
                    label="Lượt khách trả phòng" 
                    value={stats.monthly_guests} 
                    color="#16a085" 
                />
            </View>
        </View>
      )}

      <TouchableOpacity style={styles.reloadBtn} onPress={fetchStats}>
        <Text style={styles.reloadText}>🔄 Cập nhật số liệu</Text>
      </TouchableOpacity>
      
      <View style={{height: 30}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  headerDate: { textAlign: 'center', fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15 },
  
  sectionHeaderContainer: { marginTop: 10, marginBottom: 15, borderBottomWidth: 1, borderColor: '#ccc', paddingBottom: 5 },
  sectionHeader: { fontSize: 16, fontWeight: 'bold', color: '#7f8c8d', textAlign: 'center' },

  grid: { marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  
  card: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 15, // Giảm padding một chút để vừa số tiền dài
    borderRadius: 10,
    elevation: 3,
    borderLeftWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100
  },
  cardValue: { fontWeight: 'bold', marginBottom: 5 },
  cardLabel: { fontSize: 13, color: '#7f8c8d', textAlign: 'center' },

  reloadBtn: { backgroundColor: '#34495e', padding: 15, borderRadius: 8, alignItems: 'center' },
  reloadText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});