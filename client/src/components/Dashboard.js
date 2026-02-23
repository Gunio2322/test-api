import React, { useState, useEffect } from 'react';
import ConnectionStatus from './ConnectionStatus';
import AlarmPanel from './AlarmPanel';
import DeviceStatus from './DeviceStatus';
import ControlPanel from './ControlPanel';
import plcAPI from '../services/plcApi';
import { toast } from 'react-toastify';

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
      toast.success(`Alarm ${alarmId} skasowany`);
      await fetchData(); // Odśwież dane
    } catch (err) {
      toast.error('Błąd kasowania alarmu: ' + err.message);
    }
  };

  const handleClearAllAlarms = async () => {
    try {
      await plcAPI.clearAllAlarms();
      toast.success('Wszystkie alarmy skasowane');
      await fetchData();
    } catch (err) {
      toast.error('Błąd kasowania alarmów: ' + err.message);
    }
  };

  const handleStart = async () => {
    try {
      const result = await plcAPI.startDevice();
      toast.success(result.data.message);
      await fetchData();
    } catch (err) {
      toast.error('Błąd START: ' + err.message);
    }
  };

  const handleStop = async () => {
    try {
      const result = await plcAPI.stopDevice();
      toast.info(result.data.message);
      await fetchData();
    } catch (err) {
      toast.error('Błąd STOP: ' + err.message);
    }
  };

  const handleReset = async () => {
    try {
      const result = await plcAPI.resetDevice();
      toast.info(result.data.message);
      await fetchData();
    } catch (err) {
      toast.error('Błąd RESET: ' + err.message);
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