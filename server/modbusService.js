const ModbusRTU = require('modbus-serial');
const config = require('./modbusConfig');
const registers = require('./plcRegisters');
const alarmDefs = require('./alarmDefinitions');

// Factory function - paradygmat funkcyjny
const createModbusService = () => {
  // Stan prywatny (zamknięcie/closure)
  const client = new ModbusRTU();  // const zamiast let - referencja nie zmienia się
  let isConnected = false;
  let reconnectTimer = null;

  // ========================================
  // FUNKCJE POMOCNICZE
  // ========================================
  
  const startReconnect = (connectFn) => {
    if (!reconnectTimer) {
      reconnectTimer = setInterval(async () => {
        console.log('🔄 Próba ponownego połączenia...');
        try {
          await connectFn();
        } catch (err) {
          // Ignoruj błędy - będzie próbować dalej
        }
      }, config.reconnectInterval);
    }
  };

  // ========================================
  // RETRY LOGIC - Automatyczne ponowne próby
  // ========================================
  
  /**
   * Wrapper dodający automatyczne ponowne próby dla operacji Modbus
   * @param {Function} operation - Funkcja asynchroniczna do wykonania
   * @param {number} maxRetries - Maksymalna liczba ponownych prób (domyślnie 3)
   * @param {number} retryDelay - Opóźnienie między próbami w ms (domyślnie 1000)
   * @returns {Promise} - Wynik operacji lub błąd po wyczerpaniu prób
   */
  const withRetry = async (operation, maxRetries = 3, retryDelay = 1000) => {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt < maxRetries) {
          console.log(`⚠️ Próba ${attempt}/${maxRetries} nie powiodła się: ${error.message}`);
          console.log(`🔄 Ponowna próba za ${retryDelay}ms...`);
          
          // Exponential backoff - zwiększ opóźnienie z każdą próbą
          await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
        }
      }
    }
    
    console.error(`❌ Wszystkie ${maxRetries} próby nie powiodły się`);
    throw lastError;
  };

  // ========================================
  // TIMEOUT HANDLING - Limity czasu
  // ========================================
  
  /**
   * Wrapper dodający timeout do operacji asynchronicznej
   * @param {Function} operation - Funkcja asynchroniczna do wykonania
   * @param {number} timeoutMs - Limit czasu w milisekundach (domyślnie 5000)
   * @returns {Promise} - Wynik operacji lub błąd timeout
   */
  const withTimeout = async (operation, timeoutMs = 5000) => {
    return Promise.race([
      operation(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error(`Timeout: operacja przekroczyła ${timeoutMs}ms`)), timeoutMs)
      )
    ]);
  };

  /**
   * Kombinacja retry + timeout dla krytycznych operacji
   * @param {Function} operation - Funkcja asynchroniczna
   * @param {Object} options - Opcje konfiguracyjne
   * @returns {Promise}
   */
  const withRetryAndTimeout = async (operation, options = {}) => {
    const { 
      maxRetries = 3, 
      retryDelay = 1000, 
      timeout = 5000 
    } = options;
    
    return withRetry(
      () => withTimeout(operation, timeout),
      maxRetries,
      retryDelay
    );
  };

  // ========================================
  // POŁĄCZENIE
  // ========================================
  
  const connectToPLC = async () => {
    try {
      await client.connectTCP(config.host, { port: config.port });
      client.setID(config.unitId);
      client.setTimeout(config.timeout);
      
      isConnected = true;
      console.log(`✅ Połączono z PLC: ${config.host}:${config.port}`);
      
      // Zatrzymaj próby reconnect jeśli istnieją
      if (reconnectTimer) {
        clearInterval(reconnectTimer);
        reconnectTimer = null;
      }
      
      return { success: true, message: 'Połączono z PLC' };
    } catch (error) {
      isConnected = false;
      console.error('❌ Błąd połączenia z PLC:', error.message);
      
      // Automatyczny reconnect
      startReconnect(connectToPLC);
      
      throw new Error(`Nie można połączyć z PLC: ${error.message}`);
    }
  };

  const disconnectFromPLC = async () => {
    try {
      if (reconnectTimer) {
        clearInterval(reconnectTimer);
        reconnectTimer = null;
      }
      
      if (client.isOpen) {
        await client.close();
      }
      
      isConnected = false;
      console.log('✅ Rozłączono z PLC');
      return { success: true, message: 'Rozłączono' };
    } catch (error) {
      console.error('❌ Błąd rozłączania:', error.message);
      throw error;
    }
  };

  const getConnectionStatus = () => ({
    connected: isConnected,
    host: config.host,
    port: config.port,
    unitId: config.unitId
  });


  // ========================================
  // ALARMY
  // ========================================

  // Funkcja readAlarms() odczytuje wszystkie alarmy z PLC poprzez odczyt coili (bitów binarnych) z określonego zakresu adresów. Dla każdego bitu tworzy obiekt alarmu wzbogacony o metadane z definicji alarmów (alarmDefs). Zwrócona tablica zawiera pełne informacje o alarmach: identyfikator, adres, stan aktywności, nazwę, poziom ważności, opis oraz timestamp dla aktywnych alarmów. Jeśli odczyt się nie powiedzie, funkcja oznacza połączenie jako nieaktywne i propaguje błąd.

// Funkcja getActiveAlarms() jest wygodną nakładką filtrującą tylko aktywne alarmy. Funkcja clearAlarm() kasuje pojedynczy alarm wysyłając impuls resetujący na odpowiedni adres w obszarze alarmReset. Ważne jest że używa funkcji writeCoilPulse() która zapewnia że sygnał zostanie zarówno wysłany jak i zresetowany.

// Istotną kwestią w clearAllAlarms() jest sekwencyjne kasowanie alarmów (pętla z await) zamiast równoległego. To celowy wybór aby nie przeciążyć PLC dużą liczbą jednoczesnych żądań, co mogłoby spowodować problemy komunikacyjne lub przeciążenie kontrolera.
  
  const readAlarms = async () => {
    try {
      const { startAddress, count } = registers.alarms;
      
      // Odczyt bitów alarmowych z retry i timeout
      const data = await withRetryAndTimeout(
        () => client.readCoils(startAddress, count),
        { maxRetries: 2, retryDelay: 500, timeout: 3000 }
      );
      
      const alarms = data.data.map((value, index) => {
        const alarmId = index + 1;
        const alarmInfo = alarmDefs[alarmId] || {
          name: `Alarm ${alarmId}`,
          severity: 'info',
          description: 'Brak opisu'
        };
        
        return {
          id: alarmId,
          address: startAddress + index,
          active: value,
          name: alarmInfo.name,
          severity: alarmInfo.severity,
          description: alarmInfo.description,
          timestamp: value ? new Date().toISOString() : null
        };
      });
      
      return alarms;
    } catch (error) {
      console.error('❌ Błąd odczytu alarmów:', error.message);
      isConnected = false;
      throw error;
    }
  };

  const getActiveAlarms = async () => {
    const allAlarms = await readAlarms();
    return allAlarms.filter(alarm => alarm.active);
  };

  const clearAlarm = async (alarmId) => {
    try {
      const address = registers.alarmReset.startAddress + (alarmId - 1);
      
      // Wyślij impuls resetujący
      await writeCoilPulse(address);
      
      console.log(`✅ Skasowano alarm ${alarmId}`);
      return { success: true, message: `Alarm ${alarmId} skasowany` };
    } catch (error) {
      console.error('❌ Błąd kasowania alarmu:', error.message);
      throw error;
    }
  };

  const clearAllAlarms = async () => {
    try {
      const { count } = registers.alarms;
      
      // Kasuj wszystkie alarmy (funkcyjnie) - sekwencyjnie aby nie przeciążyć PLC
      for (let i = 1; i <= count; i++) {
        await clearAlarm(i);
      }
      
      console.log('✅ Skasowano wszystkie alarmy');
      return { success: true, message: 'Wszystkie alarmy skasowane' };
    } catch (error) {
      console.error('❌ Błąd kasowania alarmów:', error.message);
      throw error;
    }
  };

  // ========================================
  // STAN URZĄDZENIA
  // ========================================
  
  
  const readDeviceStatus = async () => {
    try {
      const ds = registers.deviceStatus;
      
      // Funkcja pomocnicza do odczytu pojedynczego coila z timeout
      const readCoil = async (address) => 
        (await withTimeout(
          () => client.readCoils(address, 1),
          2000
        )).data[0];


      
      // Funkcja pomocnicza do odczytu holding register z timeout
      const readHolding = async (address, length = 1) => 
        (await withTimeout(
          () => client.readHoldingRegisters(address, length),
          2000
        )).data;
      
      // Odczyt bitów statusowych (równolegle)
      const [running, stopped, emergency, warning] = await Promise.all([
        readCoil(ds.running.address),
        readCoil(ds.stopped.address),
        readCoil(ds.emergency.address),
        readCoil(ds.warning.address)
      ]);
      
      // Odczyt rejestrów analogowych (równolegle)
      const [tempData, pressData, speedData, runtimeData, cycleData, vibData, currData] = 
        await Promise.all([
          readHolding(ds.temperature.address),
          readHolding(ds.pressure.address),
          readHolding(ds.speed.address),
          readHolding(ds.runtime.address, 2),
          readHolding(ds.cycleCounter.address, 2),
          readHolding(ds.vibration.address),
          readHolding(ds.current.address)
        ]);
      
      // Budowanie obiektu statusu (niezmiennie)
      return {
        running,
        stopped,
        emergency,
        warning,
        temperature: tempData[0] / ds.temperature.scale,
        pressure: pressData[0] / ds.pressure.scale,
        speed: speedData[0],
        runtime: (runtimeData[0] << 16) | runtimeData[1],
        cycleCounter: (cycleData[0] << 16) | cycleData[1],
        vibration: vibData[0] / ds.vibration.scale,
        current: currData[0] / ds.current.scale
      };
    } catch (error) {
      console.error('❌ Błąd odczytu stanu urządzenia:', error.message);
      isConnected = false;
      throw error;
    }
  };



  // ========================================
  // STEROWANIE
  // ========================================
  
  /**
   * Wysyła impuls (pulse) na coil - ustawia na true, czeka, resetuje na false
   * POPRAWIONA IMPLEMENTACJA z Promise i obsługą błędów
   * @param {number} address - Adres coil do którego wysłać impuls
   * @param {number} duration - Czas trwania impulsu w ms (domyślnie 500)
   * @returns {Promise<void>}
   */
  const writeCoilPulse = async (address, duration = 500) => {
    try {
      // Ustaw coil na TRUE
      await withTimeout(
        () => client.writeCoil(address, true),
        2000
      );
      
      console.log(`✅ Impuls wysłany na adres ${address}`);
      
      // Poczekaj określony czas, potem zresetuj
      return new Promise((resolve, reject) => {
        setTimeout(async () => {
          try {
            // Resetuj coil na FALSE
            await withTimeout(
              () => client.writeCoil(address, false),
              2000
            );
            console.log(`✅ Impuls zresetowany na adresie ${address}`);
            resolve();
          } catch (error) {
            console.error(`❌ Błąd resetowania impulsu na ${address}:`, error.message);
            // Rozwiązujemy nawet przy błędzie resetu, aby nie blokować
            resolve();
          }
        }, duration);
      });
    } catch (error) {
      console.error(`❌ Błąd wysyłania impulsu na ${address}:`, error.message);
      throw error;
    }
  };

  const startDevice = async () => {
    try {
      // Sprawdź czy można wystartować
      const status = await readDeviceStatus();
      
      if (status.emergency) {
        throw new Error('Nie można wystartować - aktywny EMERGENCY STOP');
      }
      
      if (status.running) {
        return { success: true, message: 'Urządzenie już pracuje' };
      }
      
      // Wyślij impuls START
      await writeCoilPulse(registers.control.start.address);
      
      console.log('✅ Wysłano komendę START');
      return { success: true, message: 'Urządzenie wystartowane' };
    } catch (error) {
      console.error('❌ Błąd START:', error.message);
      throw error;
    }
  };

  const stopDevice = async () => {
    try {
      // Wyślij impuls STOP
      await writeCoilPulse(registers.control.stop.address);
      
      console.log('✅ Wysłano komendę STOP');
      return { success: true, message: 'Urządzenie zatrzymane' };
    } catch (error) {
      console.error('❌ Błąd STOP:', error.message);
      throw error;
    }
  };

  const resetDevice = async () => {
    try {
      // Wyślij impuls RESET
      await writeCoilPulse(registers.control.reset.address);
      
      console.log('✅ Wysłano komendę RESET');
      return { success: true, message: 'Reset wykonany' };
    } catch (error) {
      console.error('❌ Błąd RESET:', error.message);
      throw error;
    }
  };

  // ========================================
  // HEALTHCHECK
  // ========================================
    
  const healthCheck = async () => {
    try {
      // Spróbuj odczytać jeden rejestr z krótkim timeoutem
      await withTimeout(
        () => client.readHoldingRegisters(0, 1),
        2000
      );
      return { connected: true };
    } catch (error) {
      isConnected = false;
      return { connected: false, error: error.message };
    }
  };

  // Zwróć API (publiczne funkcje)
  return {
    connectToPLC,
    disconnectFromPLC,
    getConnectionStatus,
    readAlarms,
    getActiveAlarms,
    clearAlarm,
    clearAllAlarms,
    readDeviceStatus,
    startDevice,
    stopDevice,
    resetDevice,
    healthCheck
  };
};

// Eksportuj singleton
module.exports = createModbusService();