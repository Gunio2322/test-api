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