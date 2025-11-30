import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import client from '../api/client';

export default function ServiceLookupScreen() {
  const [initialServices, setInitialServices] = useState([]);
  const [displayedServices, setDisplayedServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      // Lấy toàn bộ danh sách dịch vụ
      const response = await client.get('/api/services/', {
        headers: { Authorization: `Token ${token}` }
      });
      
      setInitialServices(response.data);
      setDisplayedServices(response.data); // Hiển thị ban đầu là toàn bộ danh sách
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải danh mục dịch vụ');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = (text) => {
    setSearchText(text);
    if (text === '') {
      setDisplayedServices(initialServices);
      return;
    }
    
    const filtered = initialServices.filter(item => 
      item.item_name.toLowerCase().includes(text.toLowerCase()) || 
      (item.description && item.description.toLowerCase().includes(text.toLowerCase()))
    );
    setDisplayedServices(filtered);
  };
  
  const onRefresh = () => {
    setRefreshing(true);
    fetchServices();
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.item_name}</Text>
        {item.description ? <Text style={styles.itemDesc}>{item.description}</Text> : null}
      </View>
      <Text style={styles.itemPrice}>{parseInt(item.price).toLocaleString()} đ</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Tra cứu Đơn giá Dịch vụ</Text>
      
      {/* THANH TÌM KIẾM */}
      <View style={styles.searchBar}>
        <TextInput 
            style={styles.searchInput}
            placeholder="Tìm món: Coca, giặt ủi, thuê xe..."
            value={searchText}
            onChangeText={handleSearch}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={() => handleSearch(searchText)}>
            <Text style={styles.searchBtnText}>🔍</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2980b9" style={{marginTop: 20}} />
      ) : (
        <FlatList
          data={displayedServices}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.emptyText}>Không tìm thấy dịch vụ nào khớp.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 15 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15, textAlign: 'center' },
  
  searchBar: { flexDirection: 'row', marginBottom: 15 },
  searchInput: { flex: 1, backgroundColor: '#fff', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#3498db', marginRight: 10 },
  searchBtn: { backgroundColor: '#3498db', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 15, borderRadius: 8 },
  searchBtnText: { color: '#fff', fontSize: 18 },

  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 2, borderLeftWidth: 5, borderLeftColor: '#1abc9c' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: 'bold', color: '#34495e' },
  itemDesc: { fontSize: 13, color: '#7f8c8d' },
  itemPrice: { fontSize: 18, fontWeight: 'bold', color: '#e67e22' },
  
  emptyText: { textAlign: 'center', marginTop: 30, color: '#bdc3c7', fontSize: 16 }
});