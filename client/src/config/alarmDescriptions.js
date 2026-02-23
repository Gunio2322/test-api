export const ALARM_DESCRIPTIONS = {
  1: { 
    name: "Przegrzanie silnika głównego", 
    severity: "critical",
    icon: "🔥",
    description: "Temperatura silnika przekroczyła wartość maksymalną"
  },
  2: { 
    name: "Niskie ciśnienie oleju", 
    severity: "critical",
    icon: "💧",
    description: "Ciśnienie oleju poniżej wartości minimalnej"
  },
  3: { 
    name: "Błąd czujnika temperatury", 
    severity: "warning",
    icon: "⚠️",
    description: "Brak komunikacji z czujnikiem temperatury"
  },
  4: { 
    name: "Przekroczenie prędkości", 
    severity: "warning",
    icon: "⚡",
    description: "Prędkość obrotowa przekroczyła wartość zadaną"
  },
  5: { 
    name: "Awaryjne zatrzymanie", 
    severity: "critical",
    icon: "🛑",
    description: "Naciśnięto przycisk EMERGENCY STOP"
  },
  6: { 
    name: "Przeciążenie silnika", 
    severity: "critical",
    icon: "⚡",
    description: "Prąd silnika przekroczył wartość maksymalną"
  },
  7: { 
    name: "Błąd komunikacji", 
    severity: "warning",
    icon: "📡",
    description: "Utrata komunikacji z urządzeniem peryferyjnym"
  },
  8: { 
    name: "Niski poziom paliwa", 
    severity: "info",
    icon: "⛽",
    description: "Poziom paliwa poniżej 20%"
  },
  9: { 
    name: "Wysoka wibracja", 
    severity: "warning",
    icon: "📳",
    description: "Wibracje przekroczyły dopuszczalny poziom"
  },
  10: { 
    name: "Błąd zasilania", 
    severity: "critical",
    icon: "🔌",
    description: "Niestabilne napięcie zasilania"
  }
};

export const getSeverityColor = (severity) => {
  switch (severity) {
    case 'critical': return '#dc2626'; // czerwony
    case 'warning': return '#f59e0b';  // pomarańczowy
    case 'info': return '#3b82f6';     // niebieski
    default: return '#6b7280';         // szary
  }
};