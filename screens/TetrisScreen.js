import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Dimensions, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';

/**
 * Rush Hour — UI alineada con el estilo de PuzzleScreen
 * Cambios clave:
 * - Header alto (110), con paddingTop 40, paddingHorizontal 35, y marginBottom '40%'
 * - Colores y pesos de texto del header y botón de ayuda como PuzzleScreen (#366b25)
 * - Modal de guía como bottom sheet (mismo look & feel que PuzzleScreen)
 * - Se "empuja" el contenido hacia abajo replicando el marginBottom del header
 */

// Parámetros del puzzle
const ROWS = 6;
const COLS = 6;
const EXIT_ROW = 2; // fila de salida (0-index)

// Disposición inicial
const initialCars = [
  { id: 'm', type: 'car', length: 2, orientation: 'horizontal', x: 1, y: EXIT_ROW, isMain: true, color: '#E91E63' },
  { id: 'a', type: 'truck', length: 3, orientation: 'vertical',   x: 0, y: 0, color: '#4CAF50' },
  { id: 'b', type: 'motorcycle', length: 2, orientation: 'horizontal', x: 3, y: 0, color: '#2196F3' },
  { id: 'c', type: 'bus', length: 3, orientation: 'vertical',   x: 5, y: 0, color: '#FFC107' },
  { id: 'd', type: 'car', length: 2, orientation: 'horizontal', x: 0, y: 3, color: '#9C27B0' },
  { id: 'e', type: 'truck', length: 2, orientation: 'vertical',   x: 2, y: 2, color: '#FF5722' },
  { id: 'f', type: 'motorcycle', length: 2, orientation: 'horizontal', x: 4, y: 4, color: '#3F51B5' },
];

const THEME = {
  bg: '#F5F6FA',
  card: '#ffffff',
  text: '#000000ff',
  subtext: '#696363',
  primary: '#1f7aec',
  accent: '#366b25', // como PuzzleScreen
  boardBg: '#111',
  boardBorder: '#e5e7eb',
  selected: '#ff6b00',
};

export default function RushHourScreen({ navigation }) {
  // Tamaño responsivo del tablero
  const winW = Dimensions.get('window').width;
  const BOARD_SIZE = Math.min(winW - 32, 480);
  const CELL = Math.floor(BOARD_SIZE / COLS);

  const [cars, setCars] = useState(initialCars);
  const [selected, setSelected] = useState(null);
  const [won, setWon] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  // Construye la cuadrícula de ocupación
  const getGrid = () => {
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    cars.forEach((c) => {
      for (let i = 0; i < c.length; i++) {
        const cx = c.orientation === 'horizontal' ? c.x + i : c.x;
        const cy = c.orientation === 'vertical' ? c.y + i : c.y;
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
    if (car.orientation === 'vertical' && dx !== 0) return false;

    const nx = car.x + dx;
    const ny = car.y + dy;

    // Límites y excepción de salida (solo coche principal puede "salirse" por la derecha)
    if (car.orientation === 'horizontal') {
      if (nx < 0 || nx + car.length > COLS + 1 || (nx + car.length === COLS + 1 && !car.isMain)) {
        return false;
      }
    } else {
      if (ny < 0 || ny + car.length > ROWS) return false;
    }

    // Colisiones y permiso de salida
    for (let i = 0; i < car.length; i++) {
      const cx = car.orientation === 'horizontal' ? nx + i : nx;
      const cy = car.orientation === 'vertical' ? ny + i : ny;

      if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) {
        // Fuera del tablero solo permitido si es el principal saliendo por la derecha en la fila de salida
        if (!(car.isMain && car.orientation === 'horizontal' && cy === EXIT_ROW && cx === COLS)) {
          return false;
        }
      } else if (grid[cy][cx] && grid[cy][cx] !== car.id) {
        return false;
      }
    }

    return true;
  };

  // Mueve el vehículo seleccionado por una celda
  const moveSelected = (dx, dy) => {
    if (!selected) return;
    setCars((cs) =>
      cs.map((c) => {
        if (c.id !== selected) return c;
        if (canMove(c, dx, dy)) {
          return { ...c, x: c.x + dx, y: c.y + dy };
        }
        return c;
      })
    );
  };

  // Detectar victoria
  useEffect(() => {
    const main = cars.find((c) => c.isMain);
    if (main && main.orientation === 'horizontal' && main.x + main.length === COLS + 1) {
      setWon(true);
    }
  }, [cars]);

  // Reiniciar
  const resetGame = () => {
    setCars(initialCars);
    setSelected(null);
    setWon(false);
  };

  // Render del tablero y vehículos
  const renderBoard = () => (
    <View style={[styles.boardCard, { width: BOARD_SIZE, height: BOARD_SIZE }]}> 
      {/* grid "ligero" */}
      <View style={styles.gridLines} pointerEvents="none">
        {Array.from({ length: ROWS + 1 }).map((_, i) => (
          <View key={`h-${i}`} style={[styles.gridLineH, { top: i * CELL }]} />
        ))}
        {Array.from({ length: COLS + 1 }).map((_, i) => (
          <View key={`v-${i}`} style={[styles.gridLineV, { left: i * CELL }]} />
        ))}
      </View>

      {/* Puerta de salida */}
      <View
        style={[
          styles.doorGap,
          {
            top: EXIT_ROW * CELL + 2,
            left: COLS * CELL - 4,
            height: CELL - 4,
          },
        ]}
      />

      {/* Rótulo SALIDA */}
      <View style={[styles.exit, { top: EXIT_ROW * CELL, left: COLS * CELL }]}>
        <Text style={styles.exitText}>SALIDA</Text>
      </View>

      {cars.map((c) => {
        const width = c.orientation === 'horizontal' ? c.length * CELL : CELL;
        const height = c.orientation === 'vertical' ? c.length * CELL : CELL;
        const rotation = c.orientation === 'vertical' ? '90deg' : '0deg';
        return (
          <TouchableOpacity
            key={c.id}
            style={[
              styles.vehicle,
              selected === c.id && { borderColor: THEME.selected, borderWidth: 3 },
              {
                width: width - 8,
                height: height - 8,
                left: c.x * CELL + 4,
                top: c.y * CELL + 4,
                backgroundColor: c.color,
              },
            ]}
            activeOpacity={0.85}
            onPress={() => setSelected(c.id)}
          >
            <Icon name={c.type} size={Math.floor(CELL / 2)} color="#222" style={{ transform: [{ rotate: rotation }] }} />
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: THEME.bg }]}> 
      {/* NAVBAR (estilo PuzzleScreen) */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => navigation && navigation.goBack()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="arrow-back-outline" size={24} color="#000000ff" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Rush Hour</Text>
        <TouchableOpacity onPress={() => setShowGuide(true)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Icon name="question-circle" size={22} color={THEME.accent} />
        </TouchableOpacity>
      </View>

      {renderBoard()}

      {/* Controles (FAB row) */}
      <View style={styles.controlsWrap}>
        <View style={styles.dpad}>
          <TouchableOpacity style={styles.fab} onPress={() => moveSelected(0, -1)}>
            <Icon name="arrow-up" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={styles.dpadRow}>
            <TouchableOpacity style={styles.fab} onPress={() => moveSelected(-1, 0)}>
              <Icon name="arrow-left" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.fab} onPress={() => moveSelected(1, 0)}>
              <Icon name="arrow-right" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.fab} onPress={() => moveSelected(0, 1)}>
            <Icon name="arrow-down" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.btn, { backgroundColor: THEME.primary }]} onPress={resetGame}>
          <Text style={styles.btnText}>Reiniciar</Text>
        </TouchableOpacity>
      </View>

      {/* MODAL AYUDA (bottom sheet estilo PuzzleScreen) */}
      <Modal visible={showGuide} animationType="fade" transparent onRequestClose={() => setShowGuide(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.helpModal}>
            <View style={styles.modalHeader}>
              <Icon name="question-circle" size={24} color={THEME.accent} />
              <TouchableOpacity onPress={() => setShowGuide(false)}>
                <Ionicons name="close-outline" size={30} color={THEME.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.helpTitle}>¿Cómo jugar?</Text>
            <Text style={styles.helpText}>
              1. Tocá un vehículo para seleccionarlo.{"\n"}
              2. Usá las flechas para moverlo —solo en su orientación.{"\n"}
              3. Sacá el vehículo rosa por la salida a la derecha (fila {EXIT_ROW}).{"\n"}
              4. Podés tocar "Reiniciar" en cualquier momento.
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={() => setShowGuide(false)}>
              <Text style={styles.startButtonText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL VICTORIA (se mantiene el estilo de card centrada) */}
      <Modal visible={won} animationType="fade" transparent onRequestClose={() => setWon(false)}>
        <View style={styles.modalBackdropCenter}>
          <View style={styles.winModal}>
            <TouchableOpacity style={{ alignSelf: 'flex-end' }} onPress={() => setWon(false)}>
              <Ionicons name="close-outline" size={26} color={THEME.text} />
            </TouchableOpacity>
            <Text style={styles.winTitle}>🚗 ¡Ganaste! 🎉</Text>
            <Text style={styles.winText}>Lograste sacar el vehículo principal. ¡Bien ahí!</Text>
            <TouchableOpacity style={[styles.btn, { backgroundColor: THEME.primary, alignSelf: 'flex-end' }]} onPress={() => { setWon(false); resetGame(); }}>
              <Text style={styles.btnText}>Volver a jugar</Text>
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
    justifyContent: 'flex-start',
  },

  // === NAVBAR estilo PuzzleScreen ===
  navbar: {
    width: '100%',
    height: 110,
    backgroundColor: '#F5F6FA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 35,
    marginBottom: '18%', // empuja el contenido hacia abajo
    shadowColor: '#181717ff',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  navTitle: { color: '#000000ff', fontSize: 20, fontWeight: '400' },

  // === Tablero ===
  boardCard: {
    backgroundColor: '#111',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#333',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    position: 'relative',
  },
  gridLines: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  doorGap: {
    position: 'absolute',
    width: 10,
    backgroundColor: '#F5F6FA',
    borderRadius: 3,
    zIndex: 2,
  },
  exit: {
    position: 'absolute',
    width: 80,
    height: 24,
    backgroundColor: '#444',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
  },
  exitText: { color: '#fff', fontWeight: '700', fontSize: 12, letterSpacing: 1 },

  vehicle: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },

  // === Controles ===
  controlsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '90%',
    maxWidth: 520,
    marginTop: 16,
  },
  dpad: {
    alignItems: 'center',
    gap: 10,
  },
  dpadRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1f7aec',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1f7aec',
    borderRadius: 12,
    minWidth: 120,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700' },

  // === MODAL AYUDA (bottom sheet) ===
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  helpModal: {
    width: '100%',
    backgroundColor: '#fff',
    marginBottom: 0,
    padding: 30,
    paddingTop: 30,
    paddingBottom: 40,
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
    textAlign: 'flex-start',
    marginBottom: 26,
  },
  helpText: {
    fontSize: 16,
    textAlign: 'flex-start',
    color: '#696363',
    lineHeight: 22,
    marginBottom: 30,
    fontWeight: '300',
  },
  startButton: {
    backgroundColor: THEME.accent,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
  },

  // === MODAL VICTORIA (centrado, similar al original) ===
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  winModal: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  winTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8, color: '#111' },
  winText: { fontSize: 16, color: '#696363', lineHeight: 22, marginBottom: 16 },
});
