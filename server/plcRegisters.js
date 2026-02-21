module.exports = {
  // ========================================
  // ALARMY
  // ========================================
  alarms: {
    startAddress: 1000,    // Początkowy adres rejestrów alarmów
    count: 32,             // Liczba bitów alarmowych (32 alarmy)
    type: 'coil'           // Typ: 'coil' lub 'input' 
    // Coil (cewka) to rejestr binarny z możliwością zapisu i odczytu.
    //W kontekście PLC, to tutaj wysyłamy komendy sterujące.


    // Input (wejście dyskretne) to rejestr binarny tylko do odczytu.
     // na przykład stan czujnika ruchu, pozycję krańcówki czy stan przycisku
  },
  
  // Reset alarmów
  alarmReset: {
    startAddress: 1100,    // Adres do kasowania alarmów
    type: 'coil'
  },
  
  // ========================================
  // STAN URZĄDZENIA
  // ========================================
  deviceStatus: {
    // Bity statusowe
    running: { address: 2000, type: 'coil' },
    stopped: { address: 2001, type: 'coil' },
    emergency: { address: 2002, type: 'coil' },
    warning: { address: 2003, type: 'coil' },
    
    // Parametry analogowe (holding registers)
    temperature: { address: 3000, type: 'holding', scale: 10 },      // °C * 10
    pressure: { address: 3001, type: 'holding', scale: 100 },        // bar * 100
    speed: { address: 3002, type: 'holding', scale: 1 },             // RPM
    runtime: { address: 3010, type: 'holding', length: 2 },          // sekundy (32-bit)
    cycleCounter: { address: 3020, type: 'holding', length: 2 },     // licznik (32-bit)
    vibration: { address: 3030, type: 'holding', scale: 100 },       // mm/s * 100
    current: { address: 3031, type: 'holding', scale: 100 }          // A * 100
  },
  
  // ========================================
  // STEROWANIE
  // ========================================
  control: {
    start: { address: 4000, type: 'coil' },
    stop: { address: 4001, type: 'coil' },
    reset: { address: 4002, type: 'coil' },
    emergencyStop: { address: 4003, type: 'coil' }
  },
  
  // ========================================
  // SETPOINTY (opcjonalne)
  // ========================================
  setpoints: {
    targetSpeed: { address: 5000, type: 'holding', scale: 1 },      // RPM
    targetTemp: { address: 5001, type: 'holding', scale: 10 }       // °C * 10
  }
};