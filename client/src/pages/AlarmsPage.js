import React, { useState, useEffect } from 'react';
import AlarmPanel from '../components/AlarmPanel';
import plcAPI from '../services/plcApi';
import { toast } from 'react-toastify';

function AlarmsPage() {
  const [alarms, setAlarms] = useState([]);

  useEffect(() => {
    fetchAlarms();
    const interval = setInterval(fetchAlarms, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlarms = async () => {
    try {
      const response = await plcAPI.getAllAlarms();
      setAlarms(response.data);
    } catch (err) {
      console.error('Błąd pobierania alarmów:', err);
    }
  };

  const handleClearAlarm = async (alarmId) => {
    try {
      await plcAPI.clearAlarm(alarmId);
      toast.success(`Alarm ${alarmId} skasowany`);
      await fetchAlarms();
    } catch (err) {
      toast.error('Błąd kasowania alarmu: ' + err.message);
    }
  };

  const handleClearAll = async () => {
    try {
      await plcAPI.clearAllAlarms();
      toast.success('Wszystkie alarmy skasowane');
      await fetchAlarms();
    } catch (err) {
      toast.error('Błąd kasowania alarmów: ' + err.message);
    }
  };

  const activeAlarms = alarms.filter(a => a.active);
  const criticalCount = activeAlarms.filter(a => a.severity === 'critical').length;
  const warningCount = activeAlarms.filter(a => a.severity === 'warning').length;
  const infoCount = activeAlarms.filter(a => a.severity === 'info').length;

  return (
    <div className="page-container">
      <header className="header">
        <h1>Alarmy systemu</h1>
      </header>

      {/* Statystyki */}
      <div className="alarms-stats">
        <div className="stat-card critical">
          <div className="stat-value">{criticalCount}</div>
          <div className="stat-label">Alarmy krytyczne</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-value">{warningCount}</div>
          <div className="stat-label">Ostrzeżenia</div>
        </div>
        <div className="stat-card info">
          <div className="stat-value">{infoCount}</div>
          <div className="stat-label">Informacje</div>
        </div>
      </div>

      {/* Panel alarmów */}
      <AlarmPanel 
        alarms={alarms}
        onClearAlarm={handleClearAlarm}
        onClearAll={handleClearAll}
      />
    </div>
  );
}

export default AlarmsPage;
