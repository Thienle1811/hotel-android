import axios from 'axios';

// ⚠️ BẮT BUỘC: Thay địa chỉ IP nội bộ bằng tên miền chính thức của Server
// Đảm bảo URL này sử dụng HTTPS (nếu tên miền của bạn có)
const BASE_URL = 'https://qly74031.pythonanywhere.com/'; 

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default client;