import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';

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

export default function RushHourScreen({navigation}) {
  const [cars, setCars] = useState(initialCars);
  const [selected, setSelected] = useState(null);
  const [won, setWon] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const showHelp = () => setShowGuide(true);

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
      {/* NAVBAR */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-outline" size={24} color="#000000ff" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Cars</Text>
        <TouchableOpacity onPress={showHelp}>
          <Icon name="question-circle" size={22} color="#366b25" />
        </TouchableOpacity>
      </View>

      {/* MODAL AYUDA */}
      <Modal
        visible={showGuide}
        animationType="fade"
        transparent
        onRequestClose={() => setShowGuide(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.helpModal}>
            <View style={styles.modalHeader}>
              <Icon name="question-circle" size={24} color="#366b25" />
              <TouchableOpacity onPress={() => setShowGuide(false)}>
                <Ionicons name="close-outline" size={30} color="#000000ff" />
              </TouchableOpacity>
            </View>

            <Text style={styles.helpTitle}>¿Cómo jugar?</Text>
            <Text style={styles.helpText}>
              1. Toca un vehículo para seleccionarlo. {'\n'}
              2. Usa las flechas para moverlo en la dirección correspondiente. {'\n'}
              3. El objetivo es sacar al vehículo principal (rosa) por la salida de la derecha en la fila 2. {'\n'}
              4. Puedes reiniciar el juego en cualquier momento con "Reiniciar juego". 
            </Text>

            <TouchableOpacity
              style={styles.startButton}
              onPress={() => setShowGuide(false)}
            >
              <Text style={styles.startButtonText}>Comenzar</Text>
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

      <View style={styles.containerControls}>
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
        
            <TouchableOpacity
              style={[styles.startButton, {backgroundColor: '#b91616ff'}]}
              onPress={() => {
                setWon(false);
                resetGame();
              }}
            >
              <Text style={styles.startButtonText}>Reiniciar Juego</Text>
            </TouchableOpacity>
      </View>

      <Modal
        visible={won}
        animationType="fade"
        transparent
        onRequestClose={() => setWon(false)}
      >
        <View style={styles.modalOverlayCentered}>
          <View style={styles.winModal}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setWon(false)}
            >
              <Ionicons name="close-outline" size={28} color="#000000ff" />
            </TouchableOpacity>

            <Text style={styles.winTitle}>🚗 ¡Ganaste! 🎉</Text>
            <Text style={styles.winText}>
              Lograste sacar el vehículo principal.  
              Cada desafío resuelto fortalece tu mente 🚀
            </Text>

            <TouchableOpacity
              style={styles.startButton}
              onPress={() => {
                setWon(false);
                resetGame();
              }}
            >
              <Text style={styles.startButtonText}>Volver a jugar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'flex-start' 
  },

  // NAVBAR
  navbar: {
    width: '100%',
    height: 110,
    backgroundColor: '#F5F6FA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 35,
    marginBottom: '10%', 
    shadowColor: '#181717ff',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  navTitle: { 
    color: '#000000ff', 
    fontSize: 20, 
    fontWeight: '400' 
  },

  // TABLERO
  board: { 
    width: COLS * CELL, 
    height: ROWS * CELL, 
    backgroundColor: '#222', 
    borderWidth: 4, 
    borderColor: '#333', 
    position: 'relative' 
  },
  exit: { 
    position: 'absolute', 
    width: CELL, 
    height: CELL, 
    backgroundColor: '#444', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  exitText: { 
    color: '#FFF', 
    fontWeight: 'bold' 
  },

  // VEHÍCULOS
  vehicle: { 
    position: 'absolute', 
    borderWidth: 2, 
    borderColor: '#333', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  selected: { 
    borderWidth: 4, 
    borderColor: '#FF5722' 
  },

  // CONTROLES
  controls: { 
    alignItems: 'center', 
    marginRight: 40
  },
  row: { 
    flexDirection: 'row', 
    width: 100, 
    justifyContent: 'space-between' 
  },

  containerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30
  },

  // MODAL AYUDA
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.4)', 
    justifyContent: 'flex-end', 
    alignItems: 'center' 
  },
  helpModal: {
    width: '100%',
    backgroundColor: '#fff',
    marginBottom: 0,
    padding: 30,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  helpTitle: {
    fontSize: 21,
    fontWeight: '600',
    marginBottom: 26,
  },
  helpText: {
    fontSize: 16,
    color: '#696363',
    lineHeight: 24,
    marginBottom: 30,
    fontWeight: '300',
  },
  startButton: {
    backgroundColor: '#366b25',
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'center',
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },

  // MODAL VICTORIA
  modalOverlayCentered: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  winModal: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 25,
    alignItems: 'flex-start',
  },
  modalClose: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  winTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    marginLeft: 8,
  },
  winText: {
    fontSize: 16,
    color: '#696363ff',
    fontWeight: '300',
    lineHeight: 22,
    marginBottom: 25,
    marginLeft: 8,
    marginRight: 8,
  },
});
