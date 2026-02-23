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