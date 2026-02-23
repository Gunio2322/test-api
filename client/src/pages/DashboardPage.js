import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ConnectionStatus from '../components/ConnectionStatus';
import DeviceStatus from '../components/DeviceStatus';
import ControlPanel from '../components/ControlPanel';
import plcAPI from '../services/plcApi';
import { toast } from 'react-toastify';

function DashboardPage() {
  const navigate = useNavigate();
  const [connectionStatus, setConnectionStatus] = useState({ connected: false });
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [alarms, setAlarms] = useState([]);
  const [refreshInterval, setRefreshInterval] = useState(2000);

  useEffect(() => {
    fetchConnectionStatus();
    fetchData();
  }, []);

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
    } catch (err) {
      console.error('Błąd pobierania danych:', err);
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

  const activeAlarms = alarms.filter(a => a.active);

  return (
    <div className="page-container">
      {/* Nagłówek */}
      <header className="header">
        <h1>Dashboard Przemysłowy</h1>
        <div className="controls">
          <button className="btn btn-start" onClick={handleStart}>START</button>
          <button className="btn btn-stop" onClick={handleStop}>STOP</button>
          <button className="btn btn-reset" onClick={handleReset}>RESET</button>
        </div>
      </header>

      {/* Status połączenia */}
      <ConnectionStatus 
        connected={connectionStatus.connected}
        host={connectionStatus.host}
        port={connectionStatus.port}
      />

      {/* Alert alarmów */}
      {activeAlarms.length > 0 && (
        <div className="alarm-alert" onClick={() => navigate('/alarms')}>
          <div className="alarm-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 20h20L12 2z" fill="#ff3838"/>
              <text x="12" y="16" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">!</text>
            </svg>
          </div>
          <div className="alarm-text">
            <strong>Aktywne alarmy</strong>
            <span>{activeAlarms.length} {activeAlarms.length === 1 ? 'alarm wymaga' : 'alarmy wymagają'} uwagi</span>
          </div>
        </div>
      )}

      {/* Grid z danymi */}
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

      {/* Stopka z opcjami */}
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

export default DashboardPage;
