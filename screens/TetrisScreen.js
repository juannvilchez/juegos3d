import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

// Dimensiones del tablero
const ROWS = 6;
const COLS = 6;
const CELL = 80; // px
const EXIT_ROW = 2; // fila de salida

// Disposición inicial tipo "Rush Hour" con distintos vehículos y colores
const initialCars = [
  { id: 'm', type: 'car', length: 2, orientation: 'horizontal', x: 1, y: EXIT_ROW, isMain: true, color: '#E91E63' },
  { id: 'a', type: 'truck', length: 3, orientation: 'vertical',   x: 0, y: 0, color: '#4CAF50' },
  { id: 'b', type: 'motorcycle', length: 2, orientation: 'horizontal', x: 3, y: 0, color: '#2196F3' },
  { id: 'c', type: 'bus', length: 3, orientation: 'vertical',   x: 5, y: 0, color: '#FFC107' },
  { id: 'd', type: 'car', length: 2, orientation: 'horizontal', x: 0, y: 3, color: '#9C27B0' },
  { id: 'e', type: 'truck', length: 2, orientation: 'vertical',   x: 2, y: 2, color: '#FF5722' },
  { id: 'f', type: 'motorcycle', length: 2, orientation: 'horizontal', x: 4, y: 4, color: '#3F51B5' }
];

export default function RushHourScreen() {
  const [cars, setCars] = useState(initialCars);
  const [selected, setSelected] = useState(null);
  const [won, setWon] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  // Construye la cuadrícula de ocupación
  const getGrid = () => {
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    cars.forEach(c => {
      for (let i = 0; i < c.length; i++) {
        const cx = c.orientation === 'horizontal' ? c.x + i : c.x;
        const cy = c.orientation === 'vertical'   ? c.y + i : c.y;
        if (cy >= 0 && cy < ROWS && cx >= 0 && cx < COLS) {
          grid[cy][cx] = c.id;
        }
      }
    });
    return grid;
  };

  // Comprueba si un vehículo puede moverse
  const canMove = (car, dx, dy) => {
    const grid = getGrid();
    if (car.orientation === 'horizontal' && dy !== 0) return false;
    if (car.orientation === 'vertical'   && dx !== 0) return false;

    const nx = car.x + dx;
    const ny = car.y + dy;

    // Límites y excepción de salida
    if (car.orientation === 'horizontal') {
      if (
        nx < 0 ||
        (nx + car.length > COLS + 1) ||
        (nx + car.length === COLS + 1 && !car.isMain)
      ) return false;
    } else {
      if (ny < 0 || ny + car.length > ROWS) return false;
    }

    // Colisiones y permiso de salida
    for (let i = 0; i < car.length; i++) {
      const cx = car.orientation === 'horizontal' ? nx + i : nx;
      const cy = car.orientation === 'vertical'   ? ny + i : ny;

      if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) {
        if (!(car.isMain && car.orientation === 'horizontal' && cy === EXIT_ROW && cx === COLS)) {
          return false;
        }
      } else if (grid[cy][cx] && grid[cy][cx] !== car.id) {
        return false;
      }
    }
    return true;
  };

  // Mueve el vehículo seleccionado
  const moveSelected = (dx, dy) => {
    setCars(cs => cs.map(c => {
      if (c.id !== selected) return c;
      if (canMove(c, dx, dy)) {
        return { ...c, x: c.x + dx, y: c.y + dy };
      }
      return c;
    }));
  };

  // Detectar victoria
  useEffect(() => {
    const main = cars.find(c => c.isMain);
    if (main && main.orientation === 'horizontal' && main.x + main.length === COLS + 1) {
      setWon(true);
    }
  }, [cars]);

  // Reiniciar juego
  const resetGame = () => {
    setCars(initialCars);
    setSelected(null);
    setWon(false);
  };

  return (
    <View style={styles.container}>
      {/* Botón de guía */}
      <TouchableOpacity style={styles.helpButton} onPress={() => setShowGuide(true)}>
        <Text style={styles.helpText}>?</Text>
      </TouchableOpacity>

      {/* Modal de guía */}
      <Modal
        visible={showGuide}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowGuide(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cómo Jugar</Text>
            <Text style={styles.modalText}>
              1. Toca un vehículo para seleccionarlo.{"\n"}
              2. Usa las flechas para moverlo en la dirección permitida.{"\n"}
              3. El objetivo es sacar el vehículo principal (rosa) por la salida a la derecha en la fila 2.{"\n"}
              4. Puedes reiniciar el juego en cualquier momento con "Reiniciar Juego".
            </Text>
            <TouchableOpacity style={styles.closeButton} onPress={() => setShowGuide(false)}>
              <Text style={styles.closeText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.board}>
        <View style={[styles.exit, { top: EXIT_ROW * CELL, left: COLS * CELL }]}>  
          <Text style={styles.exitText}>SALIDA</Text>
        </View>

        {cars.map(c => {
          const width  = c.orientation === 'horizontal' ? c.length * CELL : CELL;
          const height = c.orientation === 'vertical'   ? c.length * CELL : CELL;
          const rotation = c.orientation === 'vertical' ? '90deg' : '0deg';
          return (
            <TouchableOpacity
              key={c.id}
              style={[
                styles.vehicle,
                selected === c.id && styles.selected,
                { width: width - 6, height: height - 6, left: c.x * CELL + 3, top: c.y * CELL + 3, backgroundColor: c.color }
              ]}
              onPress={() => setSelected(c.id)}
            >
              <Icon name={c.type} size={CELL / 2} style={{ transform: [{ rotate: rotation }] }} />
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={() => moveSelected(0, -1)}>
          <Icon name="arrow-up" size={30} />
        </TouchableOpacity>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => moveSelected(-1, 0)}>
            <Icon name="arrow-left" size={30} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => moveSelected(1, 0)}>
            <Icon name="arrow-right" size={30} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => moveSelected(0, 1)}>
          <Icon name="arrow-down" size={30} />
        </TouchableOpacity>
      </View>

      {won && (
        <View style={styles.winContainer}>
          <Text style={styles.winText}>¡Ganaste!</Text>
          <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
            <Text style={styles.resetText}>Reiniciar Juego</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  board: { width: COLS * CELL, height: ROWS * CELL, backgroundColor: '#222', borderWidth: 4, borderColor: '#333', position: 'relative' },
  exit: { position: 'absolute', width: CELL, height: CELL, backgroundColor: '#444', alignItems: 'center', justifyContent: 'center' },
  exitText: { color: '#FFF', fontWeight: 'bold' },
  vehicle: { position: 'absolute', borderWidth: 2, borderColor: '#333', alignItems: 'center', justifyContent: 'center' },
  selected: { borderWidth: 4, borderColor: '#FF5722' },
  controls: { marginTop: 20, alignItems: 'center' },
  row: { flexDirection: 'row', width: 100, justifyContent: 'space-between' },
  winContainer: { position: 'absolute', top: '40%', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)', padding: 20, borderRadius: 10 },
  winText: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginBottom: 10 },
  resetButton: { backgroundColor: '#2196F3', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 5 },
  resetText: { color: '#FFF', fontWeight: 'bold' },
  helpButton: { position: 'absolute', top: 40, right: 20, backgroundColor: '#2196F3', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  helpText: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  modalContent: { width: '80%', backgroundColor: '#FFF', padding: 20, borderRadius: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  modalText: { fontSize: 16, marginBottom: 20, lineHeight: 22 },
  closeButton: { backgroundColor: '#E91E63', paddingVertical: 10, borderRadius: 5, alignItems: 'center' },
  closeText: { color: '#FFF', fontWeight: 'bold' }
});
