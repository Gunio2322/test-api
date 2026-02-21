# 📋 Plan Implementacji Dashboard PLC Mitsubishi

## Modbus TCP - System Zarządzania i Monitoringu

---

## 🔧 BACKEND (Server) - Zmiany i Dodatki

### 1. Instalacja Nowych Zależności

Dodać do `server/package.json`:

```json
"dependencies": {
  "express": "^4.18.2",
  "cors": "^2.8.5",
  "modbus-serial": "^8.0.13",
  "dotenv": "^16.3.1"
}
```

Komenda instalacji:
```bash
cd server
npm install modbus-serial dotenv
```

---

### 2. Konfiguracja Połączenia Modbus TCP

**Utworzyć plik: `server/.env`**

```env
PLC_HOST=192.168.1.100
PLC_PORT=502
PLC_UNIT_ID=1
PLC_TIMEOUT=5000
PLC_RECONNECT_INTERVAL=10000
```

**Utworzyć plik: `server/modbusConfig.js`**

```javascript
require('dotenv').config();

module.exports = {
  host: process.env.PLC_HOST || '192.168.1.100',
  port: parseInt(process.env.PLC_PORT) || 502,
  unitId: parseInt(process.env.PLC_UNIT_ID) || 1,
  timeout: parseInt(process.env.PLC_TIMEOUT) || 5000,
  reconnectInterval: parseInt(process.env.PLC_RECONNECT_INTERVAL) || 10000,
  
  // Opcje połączenia
  options: {
    connectionDelay: 200,
    autoReconnect: true
  }
};
```

---

### 3. Mapowanie Rejestrów Modbus

**Utworzyć plik: `server/plcRegisters.js`**

```javascript
module.exports = {
  // ========================================
  // ALARMY
  // ========================================
  alarms: {
    startAddress: 1000,    // Początkowy adres rejestrów alarmów
    count: 32,             // Liczba bitów alarmowych (32 alarmy)
    type: 'coil'           // Typ: 'coil' lub 'input' 
    // Coil (cewka) to rejestr binarny z możliwością zapisu i odczytu.
    //W kontekście PLC, to tutaj wysyłamy komendy sterujące.


    // Input (wejście dyskretne) to rejestr binarny tylko do odczytu.
     // na przykład stan czujnika ruchu, pozycję krańcówki czy stan przycisku
  },
  
  // Reset alarmów
  alarmReset: {
    startAddress: 1100,    // Adres do kasowania alarmów
    type: 'coil'
  },
  
  // ========================================
  // STAN URZĄDZENIA
  // ========================================
  deviceStatus: {
    // Bity statusowe
    running: { address: 2000, type: 'coil' },
    stopped: { address: 2001, type: 'coil' },
    emergency: { address: 2002, type: 'coil' },
    warning: { address: 2003, type: 'coil' },
    
    // Parametry analogowe (holding registers)
    temperature: { address: 3000, type: 'holding', scale: 10 },      // °C * 10
    pressure: { address: 3001, type: 'holding', scale: 100 },        // bar * 100
    speed: { address: 3002, type: 'holding', scale: 1 },             // RPM
    runtime: { address: 3010, type: 'holding', length: 2 },          // sekundy (32-bit)
    cycleCounter: { address: 3020, type: 'holding', length: 2 },     // licznik (32-bit)
    vibration: { address: 3030, type: 'holding', scale: 100 },       // mm/s * 100
    current: { address: 3031, type: 'holding', scale: 100 }          // A * 100
  },
  
  // ========================================
  // STEROWANIE
  // ========================================
  control: {
    start: { address: 4000, type: 'coil' },
    stop: { address: 4001, type: 'coil' },
    reset: { address: 4002, type: 'coil' },
    emergencyStop: { address: 4003, type: 'coil' }
  },
  
  // ========================================
  // SETPOINTY (opcjonalne)
  // ========================================
  setpoints: {
    targetSpeed: { address: 5000, type: 'holding', scale: 1 },      // RPM
    targetTemp: { address: 5001, type: 'holding', scale: 10 }       // °C * 10
  }
};
```

---

### 4. Definicje Alarmów

**Utworzyć plik: `server/alarmDefinitions.js`**

```javascript
module.exports = {
  1: { 
    name: "Przegrzanie silnika głównego", 
    severity: "critical",
    description: "Temperatura silnika przekroczyła wartość maksymalną"
  },
  2: { 
    name: "Niskie ciśnienie oleju", 
    severity: "critical",
    description: "Ciśnienie oleju poniżej wartości minimalnej"
  },
  3: { 
    name: "Błąd czujnika temperatury", 
    severity: "warning",
    description: "Brak komunikacji z czujnikiem temperatury"
  },
  4: { 
    name: "Przekroczenie prędkości", 
    severity: "warning",
    description: "Prędkość obrotowa przekroczyła wartość zadaną"
  },
  5: { 
    name: "Awaryjne zatrzymanie", 
    severity: "critical",
    description: "Naciśnięto przycisk EMERGENCY STOP"
  },
  6: { 
    name: "Przeciążenie silnika", 
    severity: "critical",
    description: "Prąd silnika przekroczył wartość maksymalną"
  },
  7: { 
    name: "Błąd komunikacji", 
    severity: "warning",
    description: "Utrata komunikacji z urządzeniem peryferyjnym"
  },
  8: { 
    name: "Niski poziom paliwa", 
    severity: "info",
    description: "Poziom paliwa poniżej 20%"
  },
  9: { 
    name: "Wysoka wibracja", 
    severity: "warning",
    description: "Wibracje przekroczyły dopuszczalny poziom"
  },
  10: { 
    name: "Błąd zasilania", 
    severity: "critical",
    description: "Niestabilne napięcie zasilania"
  },
  // Dodaj pozostałe do 32
  11: { name: "Alarm 11", severity: "info", description: "Opis alarmu 11" },
  12: { name: "Alarm 12", severity: "info", description: "Opis alarmu 12" },
  13: { name: "Alarm 13", severity: "info", description: "Opis alarmu 13" },
  14: { name: "Alarm 14", severity: "info", description: "Opis alarmu 14" },
  15: { name: "Alarm 15", severity: "info", description: "Opis alarmu 15" },
  16: { name: "Alarm 16", severity: "info", description: "Opis alarmu 16" },
  17: { name: "Alarm 17", severity: "info", description: "Opis alarmu 17" },
  18: { name: "Alarm 18", severity: "info", description: "Opis alarmu 18" },
  19: { name: "Alarm 19", severity: "info", description: "Opis alarmu 19" },
  20: { name: "Alarm 20", severity: "info", description: "Opis alarmu 20" },
  21: { name: "Alarm 21", severity: "info", description: "Opis alarmu 21" },
  22: { name: "Alarm 22", severity: "info", description: "Opis alarmu 22" },
  23: { name: "Alarm 23", severity: "info", description: "Opis alarmu 23" },
  24: { name: "Alarm 24", severity: "info", description: "Opis alarmu 24" },
  25: { name: "Alarm 25", severity: "info", description: "Opis alarmu 25" },
  26: { name: "Alarm 26", severity: "info", description: "Opis alarmu 26" },
  27: { name: "Alarm 27", severity: "info", description: "Opis alarmu 27" },
  28: { name: "Alarm 28", severity: "info", description: "Opis alarmu 28" },
  29: { name: "Alarm 29", severity: "info", description: "Opis alarmu 29" },
  30: { name: "Alarm 30", severity: "info", description: "Opis alarmu 30" },
  31: { name: "Alarm 31", severity: "info", description: "Opis alarmu 31" },
  32: { name: "Alarm 32", severity: "info", description: "Opis alarmu 32" }
};
```

---

### 5. Usługa Modbus

**Utworzyć plik: `server/modbusService.js`**

```javascript
const ModbusRTU = require('modbus-serial');
const config = require('./modbusConfig');
const registers = require('./plcRegisters');
const alarmDefs = require('./alarmDefinitions');

// Factory function - paradygmat funkcyjny
const createModbusService = () => {
  // Stan prywatny (zamknięcie/closure)
  const client = new ModbusRTU();  // const zamiast let - referencja nie zmienia się
  let isConnected = false;
  let reconnectTimer = null;

  // ========================================
  // FUNKCJE POMOCNICZE
  // ========================================
  
  const startReconnect = (connectFn) => {
    if (!reconnectTimer) {
      reconnectTimer = setInterval(async () => {
        console.log('🔄 Próba ponownego połączenia...');
        try {
          await connectFn();
        } catch (err) {
          // Ignoruj błędy - będzie próbować dalej
        }
      }, config.reconnectInterval);
    }
  };

  // ========================================
  // POŁĄCZENIE
  // ========================================
  
  const connectToPLC = async () => {
    try {
      await client.connectTCP(config.host, { port: config.port });
      client.setID(config.unitId);
      client.setTimeout(config.timeout);
      
      isConnected = true;
      console.log(`✅ Połączono z PLC: ${config.host}:${config.port}`);
      
      // Zatrzymaj próby reconnect jeśli istnieją
      if (reconnectTimer) {
        clearInterval(reconnectTimer);
        reconnectTimer = null;
      }
      
      return { success: true, message: 'Połączono z PLC' };
    } catch (error) {
      isConnected = false;
      console.error('❌ Błąd połączenia z PLC:', error.message);
      
      // Automatyczny reconnect
      startReconnect(connectToPLC);
      
      throw new Error(`Nie można połączyć z PLC: ${error.message}`);
    }
  };

  const disconnectFromPLC = async () => {
    try {
      if (reconnectTimer) {
        clearInterval(reconnectTimer);
        reconnectTimer = null;
      }
      
      if (client.isOpen) {
        await client.close();
      }
      
      isConnected = false;
      console.log('✅ Rozłączono z PLC');
      return { success: true, message: 'Rozłączono' };
    } catch (error) {
      console.error('❌ Błąd rozłączania:', error.message);
      throw error;
    }
  };

  const getConnectionStatus = () => ({
    connected: isConnected,
    host: config.host,
    port: config.port,
    unitId: config.unitId
  });

  // ========================================
  // ALARMY
  // ========================================
  
  const readAlarms = async () => {
    try {
      const { startAddress, count } = registers.alarms;
      
      // Odczyt bitów alarmowych
      const data = await client.readCoils(startAddress, count);
      
      const alarms = data.data.map((value, index) => {
        const alarmId = index + 1;
        const alarmInfo = alarmDefs[alarmId] || {
          name: `Alarm ${alarmId}`,
          severity: 'info',
          description: 'Brak opisu'
        };
        
        return {
          id: alarmId,
          address: startAddress + index,
          active: value,
          name: alarmInfo.name,
          severity: alarmInfo.severity,
          description: alarmInfo.description,
          timestamp: value ? new Date().toISOString() : null
        };
      });
      
      return alarms;
    } catch (error) {
      console.error('❌ Błąd odczytu alarmów:', error.message);
      isConnected = false;
      throw error;
    }
  };

  const getActiveAlarms = async () => {
    const allAlarms = await readAlarms();
    return allAlarms.filter(alarm => alarm.active);
  };

  const clearAlarm = async (alarmId) => {
    try {
      const address = registers.alarmReset.startAddress + (alarmId - 1);
      
      // Wyślij impuls resetujący
      await writeCoilPulse(address);
      
      console.log(`✅ Skasowano alarm ${alarmId}`);
      return { success: true, message: `Alarm ${alarmId} skasowany` };
    } catch (error) {
      console.error('❌ Błąd kasowania alarmu:', error.message);
      throw error;
    }
  };

  const clearAllAlarms = async () => {
    try {
      const { count } = registers.alarms;
      
      // Kasuj wszystkie alarmy (funkcyjnie) - sekwencyjnie aby nie przeciążyć PLC
      for (let i = 1; i <= count; i++) {
        await clearAlarm(i);
      }
      
      console.log('✅ Skasowano wszystkie alarmy');
      return { success: true, message: 'Wszystkie alarmy skasowane' };
    } catch (error) {
      console.error('❌ Błąd kasowania alarmów:', error.message);
      throw error;
    }
  };

  // ========================================
  // STAN URZĄDZENIA
  // ========================================
  
  const readDeviceStatus = async () => {
    try {
      const ds = registers.deviceStatus;
      
      // Funkcja pomocnicza do odczytu pojedynczego coila
      const readCoil = async (address) => 
        (await client.readCoils(address, 1)).data[0];
      
      // Funkcja pomocnicza do odczytu holding register
      const readHolding = async (address, length = 1) => 
        (await client.readHoldingRegisters(address, length)).data;
      
      // Odczyt bitów statusowych (równolegle)
      const [running, stopped, emergency, warning] = await Promise.all([
        readCoil(ds.running.address),
        readCoil(ds.stopped.address),
        readCoil(ds.emergency.address),
        readCoil(ds.warning.address)
      ]);
      
      // Odczyt rejestrów analogowych (równolegle)
      const [tempData, pressData, speedData, runtimeData, cycleData, vibData, currData] = 
        await Promise.all([
          readHolding(ds.temperature.address),
          readHolding(ds.pressure.address),
          readHolding(ds.speed.address),
          readHolding(ds.runtime.address, 2),
          readHolding(ds.cycleCounter.address, 2),
          readHolding(ds.vibration.address),
          readHolding(ds.current.address)
        ]);
      
      // Budowanie obiektu statusu (niezmiennie)
      return {
        running,
        stopped,
        emergency,
        warning,
        temperature: tempData[0] / ds.temperature.scale,
        pressure: pressData[0] / ds.pressure.scale,
        speed: speedData[0],
        runtime: (runtimeData[0] << 16) | runtimeData[1],
        cycleCounter: (cycleData[0] << 16) | cycleData[1],
        vibration: vibData[0] / ds.vibration.scale,
        current: currData[0] / ds.current.scale
      };
    } catch (error) {
      console.error('❌ Błąd odczytu stanu urządzenia:', error.message);
      isConnected = false;
      throw error;
    }
  };

  // ========================================
  // STEROWANIE
  // ========================================
  
  const writeCoilPulse = async (address, duration = 500) => {
    await client.writeCoil(address, true);
    setTimeout(async () => {
    // Użyj Promise zamiast setTimeout dla lepszej kontroli async
    return new Promise((resolve) => {
      setTimeout(async () => {
        try {
          await client.writeCoil(address, false);
          resolve();
        } catch (error) {
          console.error('❌ Błąd resetowania impulsu:', error.message);
          resolve(); // Nie blokuj nawet przy błędzie resetu
        }
      }, duration);
    }

  const startDevice = async () => {
    try {
      // Sprawdź czy można wystartować
      const status = await readDeviceStatus();
      
      if (status.emergency) {
        throw new Error('Nie można wystartować - aktywny EMERGENCY STOP');
      }
      
      if (status.running) {
        return { success: true, message: 'Urządzenie już pracuje' };
      }
      
      // Wyślij impuls START
      await writeCoilPulse(registers.control.start.address);
      
      console.log('✅ Wysłano komendę START');
      return { success: true, message: 'Urządzenie wystartowane' };
    } catch (error) {
      console.error('❌ Błąd START:', error.message);
      throw error;
    }
  };

  const stopDevice = async () => {
    try {
      // Wyślij impuls STOP
      await writeCoilPulse(registers.control.stop.address);
      
      console.log('✅ Wysłano komendę STOP');
      return { success: true, message: 'Urządzenie zatrzymane' };
    } catch (error) {
      console.error('❌ Błąd STOP:', error.message);
      throw error;
    }
  };

  const resetDevice = async () => {
    try {
      // Wyślij impuls RESET
      await writeCoilPulse(registers.control.reset.address);
      
      console.log('✅ Wysłano komendę RESET');
      return { success: true, message: 'Reset wykonany' };
    } catch (error) {
      console.error('❌ Błąd RESET:', error.message);
      throw error;
    }
  };

  // ========================================
  // HEALTHCHECK
  // ========================================
  
  const healthCheck = async () => {
    try {
      // Spróbuj odczytać jeden rejestr
      await client.readHoldingRegisters(0, 1);
      return { connected: true };
    } catch (error) {
      isConnected = false;
      return { connected: false, error: error.message };
    }
  };

  // Zwróć API (publiczne funkcje)
  return {
    connectToPLC,
    disconnectFromPLC,
    getConnectionStatus,
    readAlarms,
    getActiveAlarms,
    clearAlarm,
    clearAllAlarms,
    readDeviceStatus,
    startDevice,
    stopDevice,
    resetDevice,
    healthCheck
  };
};

// Eksportuj singleton
module.exports = createModbusService();
```

---

### 6. Nowe Endpointy API

**Zmodyfikować plik: `server/server.js`**

```javascript
const express = require('express');
const cors = require('cors');
const modbusService = require('./modbusService');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// ============================================
// POŁĄCZENIE Z PLC
// ============================================

// Automatyczne połączenie przy starcie
modbusService.connectToPLC().catch(err => {
  console.error('Nie udało się połączyć przy starcie:', err.message);
});

// Status połączenia
app.get('/api/plc/status', (req, res) => {
  const status = modbusService.getConnectionStatus();
  res.json(status);
});

// Manualne połączenie
app.post('/api/plc/connect', async (req, res) => {
  try {
    const result = await modbusService.connectToPLC();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rozłączenie
app.post('/api/plc/disconnect', async (req, res) => {
  try {
    const result = await modbusService.disconnectFromPLC();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ALARMY
// ============================================

// Pobierz wszystkie alarmy
app.get('/api/plc/alarms', async (req, res) => {
  try {
    const alarms = await modbusService.readAlarms();
    res.json(alarms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Pobierz tylko aktywne alarmy
app.get('/api/plc/alarms/active', async (req, res) => {
  try {
    const alarms = await modbusService.getActiveAlarms();
    res.json(alarms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Skasuj konkretny alarm
app.post('/api/plc/alarms/clear/:id', async (req, res) => {
  try {
    const alarmId = parseInt(req.params.id);
    const result = await modbusService.clearAlarm(alarmId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Skasuj wszystkie alarmy
app.post('/api/plc/alarms/clear-all', async (req, res) => {
  try {
    const result = await modbusService.clearAllAlarms();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// STAN URZĄDZENIA
// ============================================

app.get('/api/plc/device-status', async (req, res) => {
  try {
    const status = await modbusService.readDeviceStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// STEROWANIE
// ============================================

app.post('/api/plc/start', async (req, res) => {
  try {
    const result = await modbusService.startDevice();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/plc/stop', async (req, res) => {
  try {
    const result = await modbusService.stopDevice();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/plc/reset', async (req, res) => {
  try {
    const result = await modbusService.resetDevice();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// DANE LIVE (połączone)
// ============================================

app.get('/api/plc/live-data', async (req, res) => {
  try {
    const [status, alarms] = await Promise.all([
      modbusService.readDeviceStatus(),
      modbusService.getActiveAlarms()
    ]);
    
    res.json({
      deviceStatus: status,
      activeAlarms: alarms,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// HEALTHCHECK
// ============================================

app.get('/api/plc/health', async (req, res) => {
  try {
    const health = await modbusService.healthCheck();
    res.json(health);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ROOT
// ============================================

app.get('/', (req, res) => {
  res.json({
    message: 'PLC Dashboard API - Mitsubishi Modbus TCP',
    endpoints: {
      connection: [
        'GET  /api/plc/status',
        'POST /api/plc/connect',
        'POST /api/plc/disconnect'
      ],
      alarms: [
        'GET  /api/plc/alarms',
        'GET  /api/plc/alarms/active',
        'POST /api/plc/alarms/clear/:id',
        'POST /api/plc/alarms/clear-all'
      ],
      device: [
        'GET  /api/plc/device-status'
      ],
      control: [
        'POST /api/plc/start',
        'POST /api/plc/stop',
        'POST /api/plc/reset'
      ],
      other: [
        'GET  /api/plc/live-data',
        'GET  /api/plc/health'
      ]
    }
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log('╔═══════════════════════════════════════╗');
  console.log('║  PLC Dashboard API - Running 🚀       ║');
  console.log('╠═══════════════════════════════════════╣');
  console.log(`║  URL: http://localhost:${PORT}           ║`);
  console.log('║  PLC: Mitsubishi Modbus TCP           ║');
  console.log('╚═══════════════════════════════════════╝');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Zatrzymywanie serwera...');
  await modbusService.disconnectFromPLC();
  process.exit(0);
});
```

---

## 🎨 FRONTEND (Client) - Zmiany i Dodatki

### 1. Instalacja Nowych Zależności

```bash
cd client
npm install axios
```

---

### 2. Struktura Katalogów

```
client/src/
  ├── components/
  │   ├── Dashboard.js
  │   ├── ConnectionStatus.js
  │   ├── AlarmPanel.js
  │   ├── DeviceStatus.js
  │   ├── ControlPanel.js
  │   └── LiveData.js
  │
  ├── services/
  │   └── plcApi.js
  │
  ├── config/
  │   └── alarmDescriptions.js
  │
  ├── App.js
  ├── App.css
  └── index.js
```

---

### 3. Service Layer - API Client

**Utworzyć plik: `client/src/services/plcApi.js`**

```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/plc';

const plcApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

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

export default plcApi;
```

---

### 4. Definicje Alarmów (Frontend)

**Utworzyć plik: `client/src/config/alarmDescriptions.js`**

```javascript
export const ALARM_DESCRIPTIONS = {
  1: { 
    name: "Przegrzanie silnika głównego", 
    severity: "critical",
    icon: "🔥",
    description: "Temperatura silnika przekroczyła wartość maksymalną"
  },
  2: { 
    name: "Niskie ciśnienie oleju", 
    severity: "critical",
    icon: "💧",
    description: "Ciśnienie oleju poniżej wartości minimalnej"
  },
  3: { 
    name: "Błąd czujnika temperatury", 
    severity: "warning",
    icon: "⚠️",
    description: "Brak komunikacji z czujnikiem temperatury"
  },
  4: { 
    name: "Przekroczenie prędkości", 
    severity: "warning",
    icon: "⚡",
    description: "Prędkość obrotowa przekroczyła wartość zadaną"
  },
  5: { 
    name: "Awaryjne zatrzymanie", 
    severity: "critical",
    icon: "🛑",
    description: "Naciśnięto przycisk EMERGENCY STOP"
  },
  6: { 
    name: "Przeciążenie silnika", 
    severity: "critical",
    icon: "⚡",
    description: "Prąd silnika przekroczył wartość maksymalną"
  },
  7: { 
    name: "Błąd komunikacji", 
    severity: "warning",
    icon: "📡",
    description: "Utrata komunikacji z urządzeniem peryferyjnym"
  },
  8: { 
    name: "Niski poziom paliwa", 
    severity: "info",
    icon: "⛽",
    description: "Poziom paliwa poniżej 20%"
  },
  9: { 
    name: "Wysoka wibracja", 
    severity: "warning",
    icon: "📳",
    description: "Wibracje przekroczyły dopuszczalny poziom"
  },
  10: { 
    name: "Błąd zasilania", 
    severity: "critical",
    icon: "🔌",
    description: "Niestabilne napięcie zasilania"
  }
};

export const getSeverityColor = (severity) => {
  switch (severity) {
    case 'critical': return '#dc2626'; // czerwony
    case 'warning': return '#f59e0b';  // pomarańczowy
    case 'info': return '#3b82f6';     // niebieski
    default: return '#6b7280';         // szary
  }
};
```

---

### 5. Komponenty React

**Utworzyć plik: `client/src/components/ConnectionStatus.js`**

```javascript
import React from 'react';

function ConnectionStatus({ connected, host, port }) {
  return (
    <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
      <span className="status-indicator">
        {connected ? '🟢' : '🔴'}
      </span>
      <span className="status-text">
        {connected 
          ? `Połączono z PLC ${host}:${port}` 
          : 'Brak połączenia z PLC'}
      </span>
    </div>
  );
}

export default ConnectionStatus;
```

**Utworzyć plik: `client/src/components/AlarmPanel.js`**

```javascript
import React, { useState } from 'react';
import { ALARM_DESCRIPTIONS, getSeverityColor } from '../config/alarmDescriptions';

function AlarmPanel({ alarms, onClearAlarm, onClearAll }) {
  const [filter, setFilter] = useState('all'); // all, active, inactive
  
  const activeAlarms = alarms.filter(a => a.active);
  const inactiveAlarms = alarms.filter(a => !a.active);
  
  const filteredAlarms = 
    filter === 'active' ? activeAlarms :
    filter === 'inactive' ? inactiveAlarms :
    alarms;
  
  const handleClear = async (alarmId) => {
    if (window.confirm(`Czy na pewno skasować alarm ${alarmId}?`)) {
      await onClearAlarm(alarmId);
    }
  };
  
  const handleClearAll = async () => {
    if (window.confirm('Czy na pewno skasować WSZYSTKIE alarmy?')) {
      await onClearAll();
    }
  };

  return (
    <div className="alarm-panel">
      <div className="panel-header">
        <h2>🚨 Alarmy ({activeAlarms.length} aktywne)</h2>
        
        <div className="alarm-filters">
          <button 
            className={filter === 'all' ? 'active' : ''} 
            onClick={() => setFilter('all')}
          >
            Wszystkie ({alarms.length})
          </button>
          <button 
            className={filter === 'active' ? 'active' : ''} 
            onClick={() => setFilter('active')}
          >
            Aktywne ({activeAlarms.length})
          </button>
          <button 
            className={filter === 'inactive' ? 'active' : ''} 
            onClick={() => setFilter('inactive')}
          >
            Nieaktywne ({inactiveAlarms.length})
          </button>
        </div>
        
        {activeAlarms.length > 0 && (
          <button className="btn btn-danger" onClick={handleClearAll}>
            🗑️ Skasuj wszystkie
          </button>
        )}
      </div>

      <div className="alarm-list">
        {filteredAlarms.length === 0 ? (
          <div className="empty-state">
            <p>Brak alarmów do wyświetlenia</p>
          </div>
        ) : (
          filteredAlarms.map(alarm => {
            const info = ALARM_DESCRIPTIONS[alarm.id] || {};
            const color = getSeverityColor(alarm.severity);
            
            return (
              <div 
                key={alarm.id} 
                className={`alarm-item ${alarm.active ? 'active' : 'inactive'}`}
                style={{ borderLeftColor: color }}
              >
                <div className="alarm-icon" style={{ color }}>
                  {info.icon || '⚠️'}
                </div>
                
                <div className="alarm-info">
                  <h4>{alarm.name}</h4>
                  <p className="alarm-description">{alarm.description}</p>
                  <div className="alarm-meta">
                    <span>ID: {alarm.id}</span>
                    <span>Adres: {alarm.address}</span>
                    {alarm.timestamp && (
                      <span>Czas: {new Date(alarm.timestamp).toLocaleString()}</span>
                    )}
                  </div>
                </div>
                
                <div className="alarm-status">
                  <span 
                    className={`status-badge ${alarm.active ? 'active' : 'cleared'}`}
                  >
                    {alarm.active ? 'AKTYWNY' : 'Nieaktywny'}
                  </span>
                </div>
                
                <button 
                  className="btn btn-clear"
                  onClick={() => handleClear(alarm.id)}
                  disabled={!alarm.active}
                >
                  🗑️ Skasuj
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AlarmPanel;
```

**Utworzyć plik: `client/src/components/DeviceStatus.js`**

```javascript
import React from 'react';

function DeviceStatus({ status }) {
  if (!status) return <div>Brak danych...</div>;
  
  const getStatusColor = () => {
    if (status.emergency) return '#dc2626'; // czerwony
    if (status.warning) return '#f59e0b';   // pomarańczowy
    if (status.running) return '#10b981';   // zielony
    return '#6b7280';                       // szary
  };
  
  const getStatusText = () => {
    if (status.emergency) return '🛑 EMERGENCY STOP';
    if (status.running) return '✅ PRACUJE';
    if (status.stopped) return '⏸️ ZATRZYMANY';
    return '❓ NIEZNANY';
  };
  
  const formatRuntime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  return (
    <div className="device-status">
      <h2>📊 Stan Urządzenia</h2>
      
      <div className="status-main" style={{ backgroundColor: getStatusColor() }}>
        <h3>{getStatusText()}</h3>
      </div>
      
      <div className="status-grid">
        <div className="status-item">
          <span className="label">🌡️ Temperatura</span>
          <span className="value">{status.temperature.toFixed(1)} °C</span>
          <div 
            className="progress-bar" 
            style={{ 
              width: `${Math.min((status.temperature / 100) * 100, 100)}%`,
              backgroundColor: status.temperature > 80 ? '#dc2626' : '#10b981'
            }}
          />
        </div>
        
        <div className="status-item">
          <span className="label">💨 Ciśnienie</span>
          <span className="value">{status.pressure.toFixed(2)} bar</span>
          <div 
            className="progress-bar" 
            style={{ width: `${Math.min((status.pressure / 5) * 100, 100)}%` }}
          />
        </div>
        
        <div className="status-item">
          <span className="label">⚡ Prędkość</span>
          <span className="value">{status.speed} RPM</span>
        </div>
        
        <div className="status-item">
          <span className="label">⏱️ Czas pracy</span>
          <span className="value">{formatRuntime(status.runtime)}</span>
        </div>
        
        <div className="status-item">
          <span className="label">🔢 Licznik cykli</span>
          <span className="value">{status.cycleCounter.toLocaleString()}</span>
        </div>
        
        <div className="status-item">
          <span className="label">📳 Wibracje</span>
          <span className="value">{status.vibration.toFixed(2)} mm/s</span>
          <div 
            className="progress-bar" 
            style={{ 
              width: `${Math.min((status.vibration / 10) * 100, 100)}%`,
              backgroundColor: status.vibration > 7 ? '#dc2626' : '#10b981'
            }}
          />
        </div>
        
        <div className="status-item">
          <span className="label">🔌 Prąd</span>
          <span className="value">{status.current.toFixed(2)} A</span>
        </div>
      </div>
    </div>
  );
}

export default DeviceStatus;
```

**Utworzyć plik: `client/src/components/ControlPanel.js`**

```javascript
import React, { useState } from 'react';

function ControlPanel({ deviceStatus, onStart, onStop, onReset }) {
  const [loading, setLoading] = useState(false);
  
  const handleStart = async () => {
    setLoading(true);
    try {
      await onStart();
    } finally {
      setLoading(false);
    }
  };
  
  const handleStop = async () => {
    if (!window.confirm('Czy na pewno zatrzymać urządzenie?')) return;
    
    setLoading(true);
    try {
      await onStop();
    } finally {
      setLoading(false);
    }
  };
  
  const handleReset = async () => {
    if (!window.confirm('Czy na pewno wykonać RESET?')) return;
    
    setLoading(true);
    try {
      await onReset();
    } finally {
      setLoading(false);
    }
  };
  
  const canStart = deviceStatus && !deviceStatus.running && !deviceStatus.emergency;
  const canStop = deviceStatus && deviceStatus.running;

  return (
    <div className="control-panel">
      <h2>🎮 Panel Sterowania</h2>
      
      <div className="control-buttons">
        <button 
          className="btn btn-start"
          onClick={handleStart}
          disabled={!canStart || loading}
        >
          ▶️ START
        </button>
        
        <button 
          className="btn btn-stop"
          onClick={handleStop}
          disabled={!canStop || loading}
        >
          ⏹️ STOP
        </button>
        
        <button 
          className="btn btn-reset"
          onClick={handleReset}
          disabled={loading}
        >
          🔄 RESET
        </button>
      </div>
      
      {loading && <div className="loading-spinner">⏳ Wykonywanie...</div>}
    </div>
  );
}

export default ControlPanel;
```

**Utworzyć plik: `client/src/components/Dashboard.js`**

```javascript
import React, { useState, useEffect } from 'react';
import ConnectionStatus from './ConnectionStatus';
import AlarmPanel from './AlarmPanel';
import DeviceStatus from './DeviceStatus';
import ControlPanel from './ControlPanel';
import plcAPI from '../services/plcApi';

function Dashboard() {
  const [connectionStatus, setConnectionStatus] = useState({ connected: false });
  const [alarms, setAlarms] = useState([]);
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [error, setError] = useState(null);
  const [refreshInterval, setRefreshInterval] = useState(2000);

  // Fetch initial data
  useEffect(() => {
    fetchConnectionStatus();
    fetchData();
  }, []);

  // Auto-refresh
  useEffect(() => {
    const interval = setInterval(() => {
      if (connectionStatus.connected) {
        fetchData();
      }
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [connectionStatus.connected, refreshInterval]);

  const fetchConnectionStatus = async () => {
    try {
      const response = await plcAPI.getConnectionStatus();
      setConnectionStatus(response.data);
    } catch (err) {
      console.error('Błąd statusu połączenia:', err);
    }
  };

  const fetchData = async () => {
    try {
      const [alarmsRes, statusRes] = await Promise.all([
        plcAPI.getAllAlarms(),
        plcAPI.getDeviceStatus()
      ]);
      
      setAlarms(alarmsRes.data);
      setDeviceStatus(statusRes.data);
      setError(null);
    } catch (err) {
      console.error('Błąd pobierania danych:', err);
      setError(err.message);
    }
  };

  const handleClearAlarm = async (alarmId) => {
    try {
      await plcAPI.clearAlarm(alarmId);
      await fetchData(); // Odśwież dane
    } catch (err) {
      alert('Błąd kasowania alarmu: ' + err.message);
    }
  };

  const handleClearAllAlarms = async () => {
    try {
      await plcAPI.clearAllAlarms();
      await fetchData();
    } catch (err) {
      alert('Błąd kasowania alarmów: ' + err.message);
    }
  };

  const handleStart = async () => {
    try {
      const result = await plcAPI.startDevice();
      alert(result.data.message);
      await fetchData();
    } catch (err) {
      alert('Błąd START: ' + err.message);
    }
  };

  const handleStop = async () => {
    try {
      const result = await plcAPI.stopDevice();
      alert(result.data.message);
      await fetchData();
    } catch (err) {
      alert('Błąd STOP: ' + err.message);
    }
  };

  const handleReset = async () => {
    try {
      const result = await plcAPI.resetDevice();
      alert(result.data.message);
      await fetchData();
    } catch (err) {
      alert('Błąd RESET: ' + err.message);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>🏭 Dashboard PLC Mitsubishi</h1>
        <p>System monitoringu i sterowania - Modbus TCP</p>
      </div>

      <ConnectionStatus 
        connected={connectionStatus.connected}
        host={connectionStatus.host}
        port={connectionStatus.port}
      />

      {error && (
        <div className="error-banner">
          ⚠️ Błąd: {error}
        </div>
      )}

      <div className="dashboard-grid">
        <div className="grid-item">
          <DeviceStatus status={deviceStatus} />
        </div>
        
        <div className="grid-item">
          <ControlPanel 
            deviceStatus={deviceStatus}
            onStart={handleStart}
            onStop={handleStop}
            onReset={handleReset}
          />
        </div>
      </div>

      <AlarmPanel 
        alarms={alarms}
        onClearAlarm={handleClearAlarm}
        onClearAll={handleClearAllAlarms}
      />
      
      <div className="dashboard-footer">
        <label>
          Odświeżanie co:
          <select value={refreshInterval} onChange={(e) => setRefreshInterval(Number(e.target.value))}>
            <option value={1000}>1s</option>
            <option value={2000}>2s</option>
            <option value={5000}>5s</option>
            <option value={10000}>10s</option>
          </select>
        </label>
      </div>
    </div>
  );
}

export default Dashboard;
```

---

### 6. Nowy App.js

**Zmodyfikować: `client/src/App.js`**

```javascript
import React from 'react';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  return (
    <div className="App">
      <Dashboard />
    </div>
  );
}

export default App;
```

---

### 7. Stylowanie - App.css

**Przykładowy: `client/src/App.css`**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #f3f4f6;
  color: #1f2937;
}

.App {
  min-height: 100vh;
}

/* Dashboard */
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 30px;
}

.dashboard-header h1 {
  font-size: 2.5rem;
  color: #1f2937;
  margin-bottom: 10px;
}

.dashboard-header p {
  color: #6b7280;
  font-size: 1.1rem;
}

/* Connection Status */
.connection-status {
  padding: 15px 25px;
  border-radius: 10px;
  margin-bottom: 30px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 1.1rem;
}

.connection-status.connected {
  background: #d1fae5;
  color: #065f46;
  border: 2px solid #10b981;
}

.connection-status.disconnected {
  background: #fee2e2;
  color: #991b1b;
  border: 2px solid #dc2626;
}

/* Dashboard Grid */
.dashboard-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

.grid-item {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

/* Device Status */
.device-status h2 {
  margin-bottom: 20px;
  color: #1f2937;
}

.status-main {
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  color: white;
  margin-bottom: 20px;
}

.status-main h3 {
  font-size: 1.5rem;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.status-item {
  padding: 15px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.status-item .label {
  display: block;
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 5px;
}

.status-item .value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
}

.progress-bar {
  height: 6px;
  background: #10b981;
  border-radius: 3px;
  margin-top: 8px;
  transition: width 0.3s ease;
}

/* Control Panel */
.control-panel h2 {
  margin-bottom: 20px;
  color: #1f2937;
}

.control-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.btn {
  padding: 15px 30px;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-start {
  background: #10b981;
  color: white;
}

.btn-start:hover:not(:disabled) {
  background: #059669;
}

.btn-stop {
  background: #dc2626;
  color: white;
}

.btn-stop:hover:not(:disabled) {
  background: #b91c1c;
}

.btn-reset {
  background: #f59e0b;
  color: white;
}

.btn-reset:hover:not(:disabled) {
  background: #d97706;
}

.btn-danger {
  background: #dc2626;
  color: white;
}

.btn-clear {
  background: #6b7280;
  color: white;
  padding: 8px 16px;
  font-size: 0.9rem;
}

.btn-clear:hover:not(:disabled) {
  background: #4b5563;
}

/* Alarm Panel */
.alarm-panel {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.panel-header h2 {
  color: #1f2937;
}

.alarm-filters {
  display: flex;
  gap: 10px;
}

.alarm-filters button {
  padding: 8px 16px;
  border: 2px solid #e5e7eb;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.alarm-filters button.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.alarm-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.alarm-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  border-left: 4px solid;
  background: #f9fafb;
  border-radius: 8px;
  transition: all 0.2s;
}

.alarm-item.active {
  background: #fef2f2;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.9; }
}

.alarm-icon {
  font-size: 2rem;
}

.alarm-info {
  flex: 1;
}

.alarm-info h4 {
  margin-bottom: 5px;
  color: #1f2937;
}

.alarm-description {
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 5px;
}

.alarm-meta {
  display: flex;
  gap: 15px;
  font-size: 0.8rem;
  color: #9ca3af;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.status-badge.active {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.cleared {
  background: #e5e7eb;
  color: #6b7280;
}

/* Error */
.error-banner {
  background: #fee2e2;
  border: 2px solid #dc2626;
  color: #991b1b;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-weight: 600;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #6b7280;
}

.loading-spinner {
  text-align: center;
  padding: 10px;
  color: #6b7280;
}

/* Footer */
.dashboard-footer {
  margin-top: 30px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  text-align: center;
}

.dashboard-footer label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-weight: 600;
}

.dashboard-footer select {
  padding: 8px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 6px;
  font-size: 1rem;
}
```

---

## 🚀 KOLEJNOŚĆ IMPLEMENTACJI

1. **Backend - Podstawy**
   - Instalacja `modbus-serial` i `dotenv`
   - Utworzenie plików konfiguracyjnych
   - Test połączenia z PLC

2. **Backend - Alarmy**
   - Implementacja odczytu alarmów
   - Implementacja kasowania alarmów

3. **Backend - Stan i sterowanie**
   - Odczyt stanu urządzenia
   - Implementacja START/STOP

4. **Frontend - Podstawy**
   - Instalacja `axios`
   - Utworzenie `plcApi.js`
   - Stworzenie komponentów

5. **Frontend - Integracja**
   - Połączenie komponentów z API
   - Testowanie

6. **Optymalizacja**
   - Auto-refresh
   - Obsługa błędów
   - UI/UX improvements

---

## 📝 NOTATKI

- **Adresy Modbus**: Musisz dostosować adresy w `plcRegisters.js` zgodnie z dokumentacją Twojego PLC
- **Symulator**: Przed podłączeniem do prawdziwego PLC, użyj symulatora Modbus do testów
- **Bezpieczeństwo**: Rozważ dodanie autentykacji (login/hasło)
- **Logowanie**: Wszystkie operacje sterowania są logowane w konsoli

---

## 🔧 TESTOWANIE

### Test z symulatorem Modbus:

```bash
# Instalacja symulatora
npm install -g modbus-server

# Uruchomienie
modbus-server --port 502
```

### Struktura testów:
1. Test połączenia
2. Test odczytu rejestrów
3. Test zapisu rejestrów
4. Test reakcji na błędy

---

## 📚 DOKUMENTACJA DO PRZECZYTANIA

- Dokumentacja sterownika Mitsubishi (mapa pamięci)
- Specyfikacja Modbus TCP
- modbus-serial npm package docs

---

**Data utworzenia**: 21 lutego 2026
**Wersja**: 1.0
