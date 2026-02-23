import React, { useState, useEffect } from 'react';
import plcAPI from '../services/plcApi';

function DevicesPage() {
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeviceStatus();
    const interval = setInterval(fetchDeviceStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchDeviceStatus = async () => {
    try {
      const response = await plcAPI.getDeviceStatus();
      setDeviceStatus(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Błąd pobierania statusu urządzeń:', err);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="page-container"><p>Ładowanie...</p></div>;
  }

  if (!deviceStatus) {
    return <div className="page-container"><p>Brak danych z PLC</p></div>;
  }

  const devices = [
    {
      name: 'Silnik główny',
      status: deviceStatus.running ? 'DZIAŁA' : 'ZATRZYMANY',
      indicator: deviceStatus.running ? 'on' : 'off',
      info: `${deviceStatus.speed || 0} RPM`
    },
    {
      name: 'Czujnik temperatury',
      status: deviceStatus.temperature > 0 ? 'OK' : 'BŁĄD',
      indicator: deviceStatus.temperature > 0 ? 'on' : 'off',
      info: `${deviceStatus.temperature?.toFixed(1) || '---'}°C`
    },
    {
      name: 'Czujnik ciśnienia',
      status: deviceStatus.pressure > 0 ? 'OK' : 'BŁĄD',
      indicator: deviceStatus.pressure > 0 ? 'on' : 'off',
      info: `${deviceStatus.pressure?.toFixed(2) || '---'} bar`
    },
    {
      name: 'Czujnik prądu',
      status: deviceStatus.current > 0 ? 'AKTYWNY' : 'NIEAKTYWNY',
      indicator: deviceStatus.current > 0 ? 'on' : 'off',
      info: `${deviceStatus.current?.toFixed(2) || '---'} A`
    },
    {
      name: 'Czujnik wibracji',
      status: deviceStatus.vibration > 0 ? 'AKTYWNY' : 'NIEAKTYWNY',
      indicator: deviceStatus.vibration > 5 ? 'warning' : 'on',
      info: `${deviceStatus.vibration?.toFixed(2) || '---'} mm/s`
    },
    {
      name: 'System awaryjny',
      status: deviceStatus.emergency ? 'AKTYWNY' : 'GOTOWY',
      indicator: deviceStatus.emergency ? 'warning' : 'on',
      info: deviceStatus.emergency ? 'STOP' : 'Standby'
    },
    {
      name: 'Status ostrzegawczy',
      status: deviceStatus.warning ? 'OSTRZEŻENIE' : 'OK',
      indicator: deviceStatus.warning ? 'warning' : 'on',
      info: deviceStatus.warning ? 'Uwaga!' : 'Normalny'
    },
    {
      name: 'Licznik cykli',
      status: 'AKTYWNY',
      indicator: 'on',
      info: `${deviceStatus.cycleCounter || 0} cykli`
    },
    {
      name: 'Czas pracy',
      status: 'AKTYWNY',
      indicator: 'on',
      info: `${Math.floor((deviceStatus.runtime || 0) / 3600)}h ${Math.floor(((deviceStatus.runtime || 0) % 3600) / 60)}m`
    },
    {
      name: 'System chłodzenia',
      status: deviceStatus.temperature < 85 ? 'OK' : 'PRZEGRZANIE',
      indicator: deviceStatus.temperature < 85 ? 'on' : 'warning',
      info: `T: ${deviceStatus.temperature?.toFixed(1) || '---'}°C`
    }
  ];

  return (
    <div className="page-container">
      <header className="header">
        <h1>Status urządzeń</h1>
      </header>

      <section className="devices-section">
        <h2>Wszystkie urządzenia</h2>
        <div className="devices-grid">
          {devices.map((device, index) => (
            <div className="device-card" key={index}>
              <div className="device-header">
                <span className="device-name">{device.name}</span>
                <span className={`status-indicator status-${device.indicator}`}></span>
              </div>
              <div className="device-value">{device.status}</div>
              <div className="device-info">{device.info}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DevicesPage;
