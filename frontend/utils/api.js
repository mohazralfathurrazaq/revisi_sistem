// utils/api.js
import axios from "axios";

// Untuk development dengan device fisik:
// Ganti dengan IP lokal komputer Anda (gunakan 'ipconfig' di Windows atau 'ifconfig' di Mac/Linux)
// Contoh: jika IP lokal Anda adalah 192.168.1.15, maka gunakan: "http://192.168.1.15:4000/api"
// Untuk emulator Android Studio, Anda bisa menggunakan: "http://10.0.2.2:4000/api"
// Untuk emulator iOS, Anda bisa menggunakan: "http://localhost:4000/api"

const API_BASE_URL = "http://192.168.1.8:4000/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export default api;
