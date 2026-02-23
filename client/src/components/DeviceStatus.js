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