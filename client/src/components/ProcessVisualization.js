import React, { useState, useEffect } from 'react';
import { Stage, Layer, Rect, Circle, Line, Text, Group, Arrow } from 'react-konva';

// Komponent zaworu
function Valve({ x, y, isOpen, label }) {
    const color = isOpen ? '#00ff88' : '#666';
    return (
        <Group x={x} y={y}>
            <Rect
                width={40}
                height={40}
                fill={color}
                stroke="#222"
                strokeWidth={2}
                cornerRadius={4}
                shadowBlur={isOpen ? 10 : 0}
                shadowColor={color}
            />
            <Line
                points={[10, 10, 30, 30]}
                stroke="#000"
                strokeWidth={3}
            />
            <Line
                points={[30, 10, 10, 30]}
                stroke="#000"
                strokeWidth={3}
            />
            <Text
                y={45}
                width={40}
                text={label}
                fontSize={11}
                fill="#888"
                align="center"
            />
        </Group>
    );
}

// Komponent pompy
function Pump({ x, y, isRunning, label, rpm }) {
    const color = isRunning ? '#00ff88' : '#666';
    const [rotation, setRotation] = useState(0);

    useEffect(() => {
        if (!isRunning) return;
        const interval = setInterval(() => {
            setRotation(prev => (prev + 10) % 360);
        }, 50);
        return () => clearInterval(interval);
    }, [isRunning]);

    return (
        <Group x={x} y={y}>
            <Circle
                radius={25}
                fill={color}
                stroke="#222"
                strokeWidth={2}
                shadowBlur={isRunning ? 15 : 0}
                shadowColor={color}
            />
            <Circle
                radius={20}
                stroke="#000"
                strokeWidth={2}
                rotation={rotation}
            />
            <Line
                points={[0, -15, 0, 15]}
                stroke="#000"
                strokeWidth={3}
                rotation={rotation}
            />
            <Line
                points={[-15, 0, 15, 0]}
                stroke="#000"
                strokeWidth={3}
                rotation={rotation}
            />
            <Text
                y={32}
                width={100}
                x={-50}
                text={label}
                fontSize={11}
                fill="#888"
                align="center"
            />
            {isRunning && (
                <Text
                    y={47}
                    width={100}
                    x={-50}
                    text={`${rpm} RPM`}
                    fontSize={10}
                    fill="#00ff88"
                    align="center"
                />
            )}
        </Group>
    );
}

// Komponent rury z przepływem
function Pipe({ points, isActive, animated }) {
    const color = isActive ? '#4488ff' : '#333';
    const [offset, setOffset] = useState(0);

    useEffect(() => {
        if (!animated || !isActive) return;
        const interval = setInterval(() => {
            setOffset(prev => (prev + 2) % 20);
        }, 50);
        return () => clearInterval(interval);
    }, [animated, isActive]);

    return (
        <>
            <Line
                points={points}
                stroke={color}
                strokeWidth={8}
                lineJoin="round"
                shadowBlur={isActive ? 8 : 0}
                shadowColor={color}
            />
            {isActive && animated && (
                <Line
                    points={points}
                    stroke="rgba(255, 255, 255, 0.5)"
                    strokeWidth={4}
                    dash={[10, 10]}
                    dashOffset={offset}
                    lineJoin="round"
                />
            )}
        </>
    );
}

// Komponent zbiornika
function Tank({ x, y, level, label, temp }) {
    const maxHeight = 100;
    const fillHeight = (level / 100) * maxHeight;
    const tempColor = temp > 80 ? '#ff3838' : temp > 70 ? '#ffaa00' : '#00ff88';

    return (
        <Group x={x} y={y}>
            <Rect
                y={100 - fillHeight}
                width={60}
                height={fillHeight}
                fill="#4488ff"
                opacity={0.6}
            />
            <Rect
                width={60}
                height={100}
                stroke="#00ff88"
                strokeWidth={2}
            />
            <Text
                y={110}
                width={60}
                text={label}
                fontSize={11}
                fill="#888"
                align="center"
            />
            <Text
                y={125}
                width={60}
                text={`${level}%`}
                fontSize={10}
                fill="#4488ff"
                align="center"
            />
            <Text
                y={138}
                width={60}
                text={`${temp}°C`}
                fontSize={10}
                fill={tempColor}
                align="center"
            />
        </Group>
    );
}

// Główny komponent wizualizacji
export default function ProcessVisualization({ plcData }) {
    const [systemState, setSystemState] = useState({
        valve1: true,
        valve2: false,
        valve3: true,
        pump1: true,
        pump2: false,
        tank1Level: 75,
        tank2Level: 45,
        tank1Temp: 52,
        tank2Temp: 68,
        pump1RPM: 1450,
        pump2RPM: 0
    });

    // Aktualizacja stanu z danych PLC
    useEffect(() => {
        if (plcData) {
            setSystemState(prevState => ({
                ...prevState,
                ...plcData
            }));
        }
    }, [plcData]);

    // Symulacja zmian stanu (tylko jeśli brak danych z PLC)
    useEffect(() => {
        if (plcData) return;
        
        const interval = setInterval(() => {
            setSystemState(prev => ({
                ...prev,
                tank1Level: Math.max(20, Math.min(95, prev.tank1Level + (Math.random() - 0.5) * 3)),
                tank2Level: Math.max(20, Math.min(95, prev.tank2Level + (Math.random() - 0.5) * 3)),
                tank1Temp: Math.max(45, Math.min(75, prev.tank1Temp + (Math.random() - 0.5) * 2)),
                tank2Temp: Math.max(60, Math.min(85, prev.tank2Temp + (Math.random() - 0.5) * 2)),
            }));
        }, 2000);
        return () => clearInterval(interval);
    }, [plcData]);

    const width = Math.min(800, window.innerWidth - 100);
    const height = 500;

    return (
        <Stage width={width} height={height}>
            <Layer>
                {/* Tło */}
                <Rect width={width} height={height} fill="#0a0a0a" />

                {/* Zbiornik 1 */}
                <Tank 
                    x={50} 
                    y={50} 
                    level={Math.round(systemState.tank1Level)} 
                    label="Zbiornik 1" 
                    temp={Math.round(systemState.tank1Temp)} 
                />

                {/* Rurociąg 1 */}
                <Pipe 
                    points={[110, 100, 180, 100]} 
                    isActive={systemState.valve1} 
                    animated={true} 
                />

                {/* Zawór 1 */}
                <Valve x={180} y={80} isOpen={systemState.valve1} label="V1" />

                {/* Rurociąg 2 */}
                <Pipe 
                    points={[220, 100, 290, 100]} 
                    isActive={systemState.valve1} 
                    animated={true} 
                />

                {/* Pompa 1 */}
                <Pump 
                    x={340} 
                    y={100} 
                    isRunning={systemState.pump1} 
                    label="Pompa główna" 
                    rpm={systemState.pump1RPM} 
                />

                {/* Rurociąg 3 */}
                <Pipe 
                    points={[365, 100, 450, 100]} 
                    isActive={systemState.pump1} 
                    animated={true} 
                />

                {/* Zawór 3 */}
                <Valve x={450} y={80} isOpen={systemState.valve3} label="V3" />

                {/* Rurociąg 4 */}
                <Pipe 
                    points={[490, 100, 560, 100]} 
                    isActive={systemState.valve3 && systemState.pump1} 
                    animated={true} 
                />

                {/* Zbiornik 2 */}
                <Tank 
                    x={560} 
                    y={50} 
                    level={Math.round(systemState.tank2Level)} 
                    label="Zbiornik 2" 
                    temp={Math.round(systemState.tank2Temp)} 
                />

                {/* Rurociąg powrotny */}
                <Pipe 
                    points={[590, 150, 590, 250, 80, 250, 80, 150]} 
                    isActive={systemState.valve2} 
                    animated={false} 
                />

                {/* Zawór 2 (powrót) */}
                <Valve x={60} y={170} isOpen={systemState.valve2} label="V2" />

                {/* Pompa rezerwowa */}
                <Pump 
                    x={340} 
                    y={250} 
                    isRunning={systemState.pump2} 
                    label="Pompa rezerwowa" 
                    rpm={systemState.pump2RPM} 
                />

                {/* Strzałki przepływu */}
                {systemState.pump1 && (
                    <>
                        <Arrow
                            points={[250, 85, 270, 85]}
                            stroke="#00ff88"
                            fill="#00ff88"
                            strokeWidth={2}
                        />
                        <Arrow
                            points={[410, 85, 430, 85]}
                            stroke="#00ff88"
                            fill="#00ff88"
                            strokeWidth={2}
                        />
                    </>
                )}
            </Layer>
        </Stage>
    );
}
