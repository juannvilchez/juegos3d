import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Audio } from 'expo-av';

export default function PuzzleScreen({ navigation }) {
  const solvedBoard = [1, 2, 3, 4, 5, 6, 7, 8, null];
  const [board, setBoard] = useState(solvedBoard);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);

  const showHelp = () => setShowHelpModal(true);
  const showWin = () => setShowWinModal(true);

  async function playSound(soundFile) {
    try {
      const { sound } = await Audio.Sound.createAsync(soundFile);
      await sound.playAsync();

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.log("Error al reproducir sonido:", error);
    }
  }

  const moveTile = (index) => {
    const emptyIndex = board.indexOf(null);
    if (isAdjacent(index, emptyIndex)) {
      const newBoard = [...board];
      newBoard[emptyIndex] = board[index];
      newBoard[index] = null;
      setBoard(newBoard);
      playSound(require('../assets/popsonido.mp3'));

      if (isSolved(newBoard)) {
        setShowWinModal(true);
        playSound(require('../assets/victoriasonido.mp3'))
      }
    }
  };



  const isAdjacent = (index1, index2) => {
    const row1 = Math.floor(index1 / 3);
    const col1 = index1 % 3;
    const row2 = Math.floor(index2 / 3);
    const col2 = index2 % 3;
    return Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
  };

  const isSolved = (currentBoard) => {
    for (let i = 0; i < currentBoard.length; i++) {
      if (currentBoard[i] !== solvedBoard[i]) return false;
    }
    return true;
  };

  const shuffleBoard = () => {
    let newBoard = solvedBoard.slice();
    const moves = 50;
    for (let i = 0; i < moves; i++) {
      const emptyIndex = newBoard.indexOf(null);
      let adjacentIndices = [];
      for (let j = 0; j < 9; j++) {
        if (j !== emptyIndex && isAdjacent(j, emptyIndex)) {
          adjacentIndices.push(j);
        }
      }
      if (adjacentIndices.length > 0) {
        const randomIndex =
          adjacentIndices[Math.floor(Math.random() * adjacentIndices.length)];
        const temp = newBoard[randomIndex];
        newBoard[randomIndex] = null;
        newBoard[emptyIndex] = temp;
      }
    }
    return newBoard;
  };

  useEffect(() => {
    showHelp()
    // showWin()
    setBoard(shuffleBoard());
  }, []);

  return (
    <View style={styles.container}>
      {/* NAVBAR */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-outline" size={24} color="#000000ff" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Puzzle 9</Text>
        <TouchableOpacity onPress={showHelp}>
          <Icon name="question-circle" size={22} color="#366b25" />
        </TouchableOpacity>
      </View>

      {/* TABLERO */}
      <View style={styles.board}>
        {board.map((tile, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.tile, tile === null && styles.emptyTile]}
            onPress={() => moveTile(index)}
            disabled={tile === null}
          >
            {tile !== null && <Text style={styles.tileText}>{tile}</Text>}
          </TouchableOpacity>
        ))}
      </View>

      {/* MODAL AYUDA */}
      <Modal
        visible={showHelpModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowHelpModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.helpModal}>
            <View style={styles.modalHeader}>
              <Icon name="question-circle" size={24} color="#366b25" />
              <TouchableOpacity onPress={() => setShowHelpModal(false)}>
                <Ionicons name="close-outline" size={30} color="#000000ff" />
              </TouchableOpacity>
            </View>

            <Text style={styles.helpTitle}>¿Cómo jugar?</Text>
            <Text style={styles.helpText}>
              En este reto te enfrentarás a un tablero con 9 números desordenados,
              y tu misión será colocarlos en orden consecutivo lo más rápido posible.
            </Text>

            <TouchableOpacity
              style={styles.startButton}
              onPress={() => setShowHelpModal(false)}
            >
              <Text style={styles.startButtonText}>Comenzar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL GANASTE */}
      <Modal
        visible={showWinModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowWinModal(false)}
      >
      <View style={[styles.modalOverlay, { justifyContent: 'center' }]}>
          <View style={styles.winModal}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setShowWinModal(false)}
            >
            <Ionicons name="close-outline" size={30} style={{padding: 25}} color="#000000ff" />
            </TouchableOpacity>
            <Text style={styles.winTitle}>🥳 ¡Lo lograste! 🎉</Text>
            <Text style={styles.winText}>
              Cada desafio que resuelvas fortalece tu mente y te acerca a una
              versión más agil y enfocada de ti mismo/a.
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  navbar: {
    width: '100%',
    height: 110,
    backgroundColor: '#F5F6FA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 35,
    marginBottom: '40%',
    shadowColor: '#181717ff',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  navTitle: { color: '#000000ff', fontSize: 20, fontWeight: '400' },
  board: {
    width: 320,
    height: 320,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 2,
    borderColor: '#000',
  },
  tile: {
    width: '33.33%',
    height: '33.33%',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#000',
    backgroundColor: '#3498db',
  },
  emptyTile: {
    backgroundColor: '#ecf0f1',
  },
  tileText: {
    fontSize: 32,
    color: '#fff',
  },

  // MODAL AYUDA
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
    backgroundColor: '#366b25',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
  },
  
  // MODAL GANASTE
  winModal: {
    width: '85%',
    height: '32%',
    backgroundColor: '#fff',
    borderRadius: 15,
    alignItems: 'flex-start',
  },
  modalClose: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end'
  },
  winTitle: {
    fontSize: 23,
    fontWeight: '600',
    marginBottom: 20,
    marginLeft: 35,
  },
  winText: {
    fontSize: 15,
    marginLeft: 35,
    paddingRight: 35,
    color: '#696363ff',
    fontWeight: '300',
    lineHeight: 22,
  },
});
