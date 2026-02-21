require('dotenv').config();

module.exports = {
  host: process.env.PLC_HOST || '192.168.1.100',
  port: parseInt(process.env.PLC_PORT, 10) || 502,
  unitId: parseInt(process.env.PLC_UNIT_ID, 10) || 1,
  timeout: Math.max(parseInt(process.env.PLC_TIMEOUT, 10) || 5000, 1000),
  reconnectInterval: Math.max(parseInt(process.env.PLC_RECONNECT_INTERVAL, 10) || 10000, 1000),
  
  // Opcje połączenia
  options: {
    connectionDelay: 200,
    autoReconnect: true
  }
}