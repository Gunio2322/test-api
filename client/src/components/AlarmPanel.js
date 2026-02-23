import React, { useState } from 'react';
import { ALARM_DESCRIPTIONS, getSeverityColor } from '../config/alarmDescriptions';
import ConfirmModal from './ConfirmModal';

function AlarmPanel({ alarms, onClearAlarm, onClearAll }) {
  const [filter, setFilter] = useState('all'); // all, active, inactive
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: null, alarmId: null });
  
  const activeAlarms = alarms.filter(a => a.active);
  const inactiveAlarms = alarms.filter(a => !a.active);
  
  const filteredAlarms = 
    filter === 'active' ? activeAlarms :
    filter === 'inactive' ? inactiveAlarms :
    alarms;
  
  const handleClear = (alarmId) => {
    setConfirmModal({
      isOpen: true,
      type: 'single',
      alarmId,
      title: 'Kasowanie alarmu',
      message: `Czy na pewno chcesz skasować alarm ${alarmId}?`
    });
  };
  
  const handleClearAll = () => {
    setConfirmModal({
      isOpen: true,
      type: 'all',
      alarmId: null,
      title: 'Kasowanie wszystkich alarmów',
      message: `Czy na pewno chcesz skasować WSZYSTKIE alarmy (${activeAlarms.length})?`
    });
  };

  const handleConfirm = async () => {
    if (confirmModal.type === 'single') {
      await onClearAlarm(confirmModal.alarmId);
    } else if (confirmModal.type === 'all') {
      await onClearAll();
    }
    setConfirmModal({ isOpen: false, type: null, alarmId: null });
  };

  const handleCancel = () => {
    setConfirmModal({ isOpen: false, type: null, alarmId: null });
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
      
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        confirmText="Skasuj"
        cancelText="Anuluj"
        danger={true}
      />
    </div>
  );
}

export default AlarmPanel;