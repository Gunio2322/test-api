import React, { useState, useEffect } from 'react';
import ProcessVisualization from '../components/ProcessVisualization';
import plcAPI from '../services/plcApi';
import { toast } from 'react-toastify';

function VisualizationPage() {
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [statusRes, connRes] = await Promise.all([
        plcAPI.getDeviceStatus(),
        plcAPI.getConnectionStatus()
      ]);
      setDeviceStatus(statusRes.data);
      setIsConnected(connRes.data.connected);
    } catch (err) {
      console.error('Błąd pobierania danych:', err);
      setIsConnected(false);
    }
  };

  const handleStart = async () => {
    try {
      await plcAPI.startDevice();
      toast.success('Urządzenie wystartowane');
    } catch (error) {
      toast.error('Błąd START: ' + error.message);
    }
  };

  const handleStop = async () => {
    try {
      await plcAPI.stopDevice();
      toast.info('Urządzenie zatrzymane');
    } catch (error) {
      toast.error('Błąd STOP: ' + error.message);
    }
  };

  const handleReset = async () => {
    try {
      await plcAPI.resetDevice();
      toast.info('Reset wykonany');
    } catch (error) {
      toast.error('Błąd RESET: ' + error.message);
    }
  };

  // Mapowanie danych PLC do stanu wizualizacji
  const plcData = deviceStatus ? {
    pump1: deviceStatus.running,
    pump2: false,
    pump1RPM: deviceStatus.speed || 0,
    pump2RPM: 0,
    valve1: deviceStatus.running,
    valve2: !deviceStatus.stopped,
    valve3: deviceStatus.running,
    tank1Temp: deviceStatus.temperature || 20,
    tank2Temp: (deviceStatus.temperature || 20) + 10,
    tank1Level: Math.min(95, Math.max(20, (deviceStatus.pressure || 2) * 30)),
    tank2Level: Math.min(85, Math.max(30, (deviceStatus.pressure || 2) * 28))
  } : null;

  return (
    <div className="page-container">
      {/* Nagłówek */}
      <header className="header">
        <h1>Wizualizacja procesu</h1>
        <div className="status">
          <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></span>
          <span>{isConnected ? 'Połączono z PLC' : 'Brak połączenia'}</span>
        </div>
        <div className="controls">
          <button className="btn btn-start" onClick={handleStart}>START</button>
          <button className="btn btn-stop" onClick={handleStop}>STOP</button>
          <button className="btn btn-reset" onClick={handleReset}>RESET</button>
        </div>
      </header>

      {/* Wizualizacja */}
      <section className="visualization-container">
        <div className="viz-header">
          <h3 className="viz-title">System chłodzenia</h3>
        </div>
        
        <div className="visualization-root">
          <ProcessVisualization plcData={plcData} />
        </div>

        <div className="legend">
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#00ff88'}}></div>
            <span>Aktywne / Działa</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#666'}}></div>
            <span>Nieaktywne / Stop</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#ffaa00'}}></div>
            <span>Ostrzeżenie</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#ff3838'}}></div>
            <span>Alarm / Błąd</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{backgroundColor: '#4488ff'}}></div>
            <span>Przepływ wody</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default VisualizationPage;
