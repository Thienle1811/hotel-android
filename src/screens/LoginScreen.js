import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import client from '../api/client';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên và mật khẩu');
      return;
    }

    setLoading(true);
    try {
      // Gọi API Django: /api/login/
      const response = await client.post('/api/login/', {
        username: username,
        password: password
      });

      // Nếu thành công
      if (response.data.token) {
        await SecureStore.setItemAsync('userToken', response.data.token);
        
        // --- THAY ĐỔI ĐOẠN NÀY ---
        // Alert.alert('Thành công', ...); // Xóa dòng này đi
        
        // Chuyển hướng sang Dashboard
        navigation.replace('Dashboard');
      }
    } catch (error) {
      console.log(error);
      Alert.alert('Thất bại', 'Sai tài khoản hoặc không kết nối được Server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hotel PMS Login</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Tên đăng nhập"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      
      <TextInput
        style={styles.input}
        placeholder="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Button 
        title={loading ? "Đang xử lý..." : "Đăng nhập"} 
        onPress={handleLogin} 
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
  },
});