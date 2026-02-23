import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/plc';

// Utworzenie instancji axios z konfiguracją
const plcApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 sekund
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - logowanie requestów
plcApi.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor - obsługa błędów
plcApi.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.config.url} - Status: ${response.status}`);
    return response;
  },
  (error) => {
    // Obsługa różnych typów błędów
    if (error.code === 'ECONNABORTED') {
      console.error('[API Timeout] Serwer nie odpowiada - sprawdź połączenie z PLC');
      error.message = 'Timeout - serwer nie odpowiedział w czasie';
    } else if (error.response) {
      // Serwer odpowiedział z kodem błędu (4xx, 5xx)
      console.error(`[API Error] ${error.response.status}: ${error.response.data?.error || error.message}`);
      error.message = error.response.data?.error || error.message;
    } else if (error.request) {
      // Request został wysłany, ale brak odpowiedzi
      console.error('[API Error] Brak odpowiedzi od serwera');
      error.message = 'Brak połączenia z serwerem';
    } else {
      console.error('[API Error]', error.message);
    }
    return Promise.reject(error);
  }
);

// API Client - publiczne metody
export const plcAPI = {
  // POŁĄCZENIE
  getConnectionStatus: () => plcApi.get('/status'),
  connect: () => plcApi.post('/connect'),
  disconnect: () => plcApi.post('/disconnect'),
  
  // ALARMY
  getAllAlarms: () => plcApi.get('/alarms'),
  getActiveAlarms: () => plcApi.get('/alarms/active'),
  clearAlarm: (id) => plcApi.post(`/alarms/clear/${id}`),
  clearAllAlarms: () => plcApi.post('/alarms/clear-all'),
  
  // STAN URZĄDZENIA
  getDeviceStatus: () => plcApi.get('/device-status'),
  
  // STEROWANIE
  startDevice: () => plcApi.post('/start'),
  stopDevice: () => plcApi.post('/stop'),
  resetDevice: () => plcApi.post('/reset'),
  
  // LIVE DATA
  getLiveData: () => plcApi.get('/live-data'),
  
  // HEALTH
  healthCheck: () => plcApi.get('/health')
};

export default plcAPI;