import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  PanResponder,
  Modal,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Svg, { Rect } from 'react-native-svg';

// Configuración de tamaños
const squareSize = 100;
const spacing = 10;
const gridUnit = squareSize + spacing;
const totalSize = 3 * squareSize + 2 * spacing;

// Estado resuelto de la cara
const solvedFace = [
  ['red', 'red', 'red'],
  ['blue', 'blue', 'blue'],
  ['green', 'green', 'green'],
];

// Función para desordenar la cara
function scramble(face, moves = 10) {
  let newFace = face.map(row => [...row]);
  for (let i = 0; i < moves; i++) {
    const moveType = Math.random() < 0.5 ? 'row' : 'col';
    if (moveType === 'row') {
      const rowIndex = Math.floor(Math.random() * 3);
      const direction = Math.random() < 0.5 ? 'left' : 'right';
      if (direction === 'right') {
        const last = newFace[rowIndex].pop();
        newFace[rowIndex].unshift(last);
      } else {
        const first = newFace[rowIndex].shift();
        newFace[rowIndex].push(first);
      }
    } else {
      const colIndex = Math.floor(Math.random() * 3);
      const direction = Math.random() < 0.5 ? 'up' : 'down';
      if (direction === 'down') {
        const bottom = newFace[2][colIndex];
        newFace[2][colIndex] = newFace[1][colIndex];
        newFace[1][colIndex] = newFace[0][colIndex];
        newFace[0][colIndex] = bottom;
      } else {
        const top = newFace[0][colIndex];
        newFace[0][colIndex] = newFace[1][colIndex];
        newFace[1][colIndex] = newFace[2][colIndex];
        newFace[2][colIndex] = top;
      }
    }
  }
  return newFace;
}

// Verifica si está resuelto
function isSolved(face) {
  return face.every((row, i) => row.every(color => color === solvedFace[i][0]));
}

export default function RubikCubeFace() {
  const [face, setFace] = useState(() => scramble(solvedFace, 10));
  const [modalVisible, setModalVisible] = useState(false);
  const startTouch = useRef({ x: 0, y: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        startTouch.current = {
          x: evt.nativeEvent.locationX,
          y: evt.nativeEvent.locationY,
        };
      },
      onPanResponderRelease: (evt, gestureState) => {
        const { dx, dy } = gestureState;
        let newFace = face.map(row => [...row]);

        if (Math.abs(dx) > Math.abs(dy)) {
          const rowIndex = Math.floor(startTouch.current.y / gridUnit);
          if (rowIndex < 0 || rowIndex > 2) return;
          if (dx > 0) {
            const last = newFace[rowIndex].pop();
            newFace[rowIndex].unshift(last);
          } else {
            const first = newFace[rowIndex].shift();
            newFace[rowIndex].push(first);
          }
        } else {
          const colIndex = Math.floor(startTouch.current.x / gridUnit);
          if (colIndex < 0 || colIndex > 2) return;
          if (dy > 0) {
            const bottom = newFace[2][colIndex];
            newFace[2][colIndex] = newFace[1][colIndex];
            newFace[1][colIndex] = newFace[0][colIndex];
            newFace[0][colIndex] = bottom;
          } else {
            const top = newFace[0][colIndex];
            newFace[0][colIndex] = newFace[1][colIndex];
            newFace[1][colIndex] = newFace[2][colIndex];
            newFace[2][colIndex] = top;
          }
        }

        setFace(newFace);
        if (isSolved(newFace)) {
          setTimeout(() => setModalVisible(true), 300);
        }
      },
    })
  ).current;

  const resetGame = () => {
    setFace(scramble(solvedFace, 10));
    setModalVisible(false);
  };

  const showHelp = () => {
    Alert.alert(
      "¿Cómo se juega?",
      "Este es un juego inspirado en una cara del cubo Rubik. Deslizá filas hacia la izquierda o derecha, y columnas hacia arriba o abajo. El objetivo es que cada fila tenga el mismo color. ¡Buena suerte!"
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.centerContainer} {...panResponder.panHandlers}>
        <Svg width={totalSize} height={totalSize}>
          {face.map((row, rowIndex) =>
            row.map((color, colIndex) => (
              <Rect
                key={`${rowIndex}-${colIndex}`}
                x={colIndex * gridUnit}
                y={rowIndex * gridUnit}
                width={squareSize}
                height={squareSize}
                fill={color}
                stroke="black"
                strokeWidth="2"
              />
            ))
          )}
        </Svg>
      </View>

      {/* Modal de felicitaciones */}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>¡Felicitaciones! Completaste el cubo.</Text>
            <TouchableOpacity onPress={resetGame} style={styles.button}>
              <Text style={styles.buttonText}>Jugar de nuevo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Botón de ayuda */}
      <TouchableOpacity style={styles.helpButton} onPress={showHelp}>
        <Text style={styles.helpText}>?</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    width: totalSize,
    height: totalSize,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 18,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  helpButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f39c12',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  helpText: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
  },
});

