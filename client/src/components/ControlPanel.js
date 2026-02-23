import React, { useState } from 'react';
import ConfirmModal from './ConfirmModal';

function ControlPanel({ deviceStatus, onStart, onStop, onReset }) {
  const [loading, setLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: null });
  
  const handleStart = async () => {
    setLoading(true);
    try {
      await onStart();
    } finally {
      setLoading(false);
    }
  };
  
  const handleStop = () => {
    setConfirmModal({
      isOpen: true,
      type: 'stop',
      title: 'Zatrzymanie urządzenia',
      message: 'Czy na pewno chcesz zatrzymać urządzenie?'
    });
  };
  
  const handleReset = () => {
    setConfirmModal({
      isOpen: true,
      type: 'reset',
      title: 'Reset urządzenia',
      message: 'Czy na pewno chcesz wykonać RESET urządzenia?'
    });
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      if (confirmModal.type === 'stop') {
        await onStop();
      } else if (confirmModal.type === 'reset') {
        await onReset();
      }
    } finally {
      setLoading(false);
      setConfirmModal({ isOpen: false, type: null });
    }
  };

  const handleCancel = () => {
    setConfirmModal({ isOpen: false, type: null });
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
      
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        confirmText="Potwierdź"
        cancelText="Anuluj"
        danger={confirmModal.type === 'stop'}
      />
    </div>
  );
}

export default ControlPanel;