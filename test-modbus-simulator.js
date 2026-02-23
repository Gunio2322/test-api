const ModbusRTU = require('modbus-serial');

// Symulowane dane
const holdingRegisters = new Array(10000).fill(0);
const coils = new Array(10000).fill(false);

// Vector dla ServerTCP (wymaga get/set funkcji)
const vector = {
  getInputRegister: (addr) => holdingRegisters[addr] || 0,
  getHoldingRegister: (addr) => holdingRegisters[addr] || 0,
  getCoil: (addr) => coils[addr] || false,
  setRegister: (addr, value) => {
    console.log(`✍️  Write Register: addr=${addr}, value=${value}`);
    holdingRegisters[addr] = value;
  },
  setCoil: (addr, value) => {
    console.log(`✍️  Write Coil: addr=${addr}, value=${value}`);
    coils[addr] = value;
    
    // Symulacja reakcji na komendy START/STOP/RESET (adresy 4000-4002)
    if (addr === 4000 && value) {
      console.log('▶️  START - Urządzenie wystartowane');
      coils[2000] = true;  // running
      coils[2001] = false; // stopped
    } else if (addr === 4001 && value) {
      console.log('⏹️  STOP - Urządzenie zatrzymane');
      coils[2000] = false; // running
      coils[2001] = true;  // stopped
    } else if (addr === 4002 && value) {
      console.log('🔄 RESET wykonany');
      // Wyczyść alarmy (1000-1031)
      for (let i = 1000; i < 1032; i++) {
        coils[i] = false;
      }
    } else if (addr >= 1100 && addr < 1132 && value) {
      // Kasowanie alarmów (reset na 1100-1131)
      const alarmId = addr - 1100 + 1;
      console.log(`🗑️  Kasowanie alarmu ${alarmId}`);
      coils[1000 + (alarmId - 1)] = false;
    }
  }
};

// Stwórz serwer Modbus TCP
const serverTCP = new ModbusRTU.ServerTCP(vector, {
  host: '0.0.0.0',
  port: 5502,
  debug: true,
  unitID: 1
});

// Ustaw początkowe wartości (symulacja PLC) - zgodne z plcRegisters.js
// Holding registers - wartości analogowe
holdingRegisters[3000] = 1000;  // Temperatura * 10 = 76.0°C
holdingRegisters[3001] = 250;  // Ciśnienie * 100 = 2.50 bar
holdingRegisters[3002] = 1500; // Prędkość = 1500 RPM
holdingRegisters[3010] = 0;    // Runtime MSB
holdingRegisters[3011] = 3600; // Runtime LSB (1h)
holdingRegisters[3020] = 0;    // Cycle counter MSB
holdingRegisters[3021] = 1234; // Cycle counter LSB
holdingRegisters[3030] = 520;  // Wibracje * 100 = 5.20 mm/s
holdingRegisters[3031] = 1540; // Prąd * 100 = 15.40 A

// Coils - statusy bitowe
coils[2000] = true;  // running
coils[2001] = false; // stopped
coils[2002] = false; // emergency
coils[2003] = false; // warning

// Alarmy wyłączone na starcie - będą włączane automatycznie przy przekroczeniu progów
// (wszystkie coils 1000-1031 są już false z fill(false) powyżej)

console.log('╔═══════════════════════════════════════╗');
console.log('║  Modbus TCP Simulator - Running 🚀    ║');
console.log('╠═══════════════════════════════════════╣');
console.log('║  Host: 0.0.0.0                        ║');
console.log('║  Port: 5502 (bez sudo)                ║');
console.log('║  Unit ID: 1                           ║');
console.log('╚═══════════════════════════════════════╝');
console.log('\n📊 Symulowane dane (zgodne z plcRegisters.js):');
console.log('   - Temperatura: 100.0°C (reg 3000) - DYNAMICZNA ±5°C');
console.log('   - Ciśnienie: 2.50 bar (reg 3001) - DYNAMICZNA ±0.1 bar');
console.log('   - Prędkość: 1500 RPM (reg 3002) - DYNAMICZNA ±50 RPM');
console.log('   - Status: RUNNING (coil 2000)');
console.log('   - Sterowanie: START=4000, STOP=4001, RESET=4002');
console.log('   - Aktualizacja wartości: co 2 sekundy');
console.log('\n⚠️  AUTOMATYCZNE ALARMY:');
console.log('   - Alarm #1: Temperatura > 80°C (aktualnie będzie aktywny!)');
console.log('   - Alarm #4: Prędkość > 1600 RPM');
console.log('   - Alarm #6: Prąd > 16A');
console.log('   - Alarm #9: Wibracje > 5.5 mm/s\n');

// ========================================
// DYNAMICZNA SYMULACJA WARTOŚCI
// ========================================
// Automatyczna zmiana wartości co 2 sekundy
setInterval(() => {
  if (coils[2000]) { // Jeśli urządzenie działa (running)
    // Temperatura: oscyluje ±5°C wokół 76°C
    const baseTemp = 1000; // 76.0°C
    const tempVariation = Math.floor(Math.random() * 100) - 50; // ±5°C
    holdingRegisters[3000] = baseTemp + tempVariation;
    
    // Ciśnienie: oscyluje ±0.1 bar wokół 2.5 bar
    const basePressure = 250; // 2.50 bar
    const pressVariation = Math.floor(Math.random() * 20) - 10; // ±0.1 bar
    holdingRegisters[3001] = basePressure + pressVariation;
    
    // Prędkość: oscyluje ±50 RPM wokół 1500 RPM
    const baseSpeed = 1500;
    const speedVariation = Math.floor(Math.random() * 100) - 50;
    holdingRegisters[3002] = baseSpeed + speedVariation;
    
    // Runtime: zwiększ o 2 sekundy
    holdingRegisters[3011] += 2;
    
    // Cycle counter: losowy wzrost
    if (Math.random() > 0.9) { // 10% szans na nowy cykl
      holdingRegisters[3021]++;
    }
    
    // Wibracje: losowe wartości 4.0-6.0 mm/s
    holdingRegisters[3030] = 400 + Math.floor(Math.random() * 200);
    
    // Prąd: losowe wartości 14.0-17.0 A
    holdingRegisters[3031] = 1400 + Math.floor(Math.random() * 300);
    
    // ========================================
    // MONITOROWANIE ALARMÓW
    // ========================================
    
    // ALARM #1: Przegrzanie silnika (temperatura > 80°C)
    const currentTemp = holdingRegisters[3000] / 10; // Przelicz na °C
    if (currentTemp > 95) {  // Zmień próg aktywacji
      if (!coils[950]) { // Jeśli alarm nie był aktywny
        coils[950] = true;
        console.log(`🚨 ALARM #1 AKTYWNY: Przegrzanie silnika! (${currentTemp.toFixed(1)}°C > 80°C)`);
      }
    } else if (currentTemp < 75) {
      if (coils[950]) { // Jeśli alarm był aktywny
        coils[950] = false;
        console.log(`✅ ALARM #1 SKASOWANY: Temperatura spadła (${currentTemp.toFixed(1)}°C < 75°C)`);
      }
    }
    
    // ALARM #6: Przeciążenie silnika (prąd > 16A)
    const currentCurrent = holdingRegisters[3031] / 100;
    if (currentCurrent > 16) {
      if (!coils[1005]) { // Alarm #6 (1000 + 5)
        coils[1005] = true;
        console.log(`🚨 ALARM #6 AKTYWNY: Przeciążenie silnika! (${currentCurrent.toFixed(2)}A > 16A)`);
      }
    } else if (currentCurrent < 15) {
      if (coils[1005]) {
        coils[1005] = false;
        console.log(`✅ ALARM #6 SKASOWANY: Prąd w normie (${currentCurrent.toFixed(2)}A < 15A)`);
      }
    }
    
    // ALARM #9: Wysoka wibracja (> 5.5 mm/s)
    const currentVibration = holdingRegisters[3030] / 100;
    if (currentVibration > 5.5) {
      if (!coils[1008]) { // Alarm #9 (1000 + 8)
        coils[1008] = true;
        console.log(`🚨 ALARM #9 AKTYWNY: Wysoka wibracja! (${currentVibration.toFixed(2)} mm/s > 5.5)`);
      }
    } else if (currentVibration < 5.0) {
      if (coils[1008]) {
        coils[1008] = false;
        console.log(`✅ ALARM #9 SKASOWANY: Wibracje w normie (${currentVibration.toFixed(2)} mm/s)`);
      }
    }
    
    // ALARM #4: Przekroczenie prędkości (> 1600 RPM)
    const currentSpeed = holdingRegisters[3002];
    if (currentSpeed > 1600) {
      if (!coils[1003]) { // Alarm #4 (1000 + 3)
        coils[1003] = true;
        console.log(`🚨 ALARM #4 AKTYWNY: Przekroczenie prędkości! (${currentSpeed} RPM > 1600)`);
      }
    } else if (currentSpeed < 1550) {
      if (coils[1003]) {
        coils[1003] = false;
        console.log(`✅ ALARM #4 SKASOWANY: Prędkość w normie (${currentSpeed} RPM)`);
      }
    }
    
    // Loguj co 10s (5 cykli po 2s)
    if (holdingRegisters[3011] % 10 === 0) {
      console.log(`📡 [${new Date().toLocaleTimeString()}] T=${(holdingRegisters[3000]/10).toFixed(1)}°C, P=${(holdingRegisters[3001]/100).toFixed(2)}bar, RPM=${holdingRegisters[3002]}`);
    }
  }
}, 2000); // Co 2 sekundy