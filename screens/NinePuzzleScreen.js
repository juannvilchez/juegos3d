import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';

export default function PuzzleScreen() {
  const solvedBoard = [1, 2, 3, 4, 5, 6, 7, 8, null];
  const [board, setBoard] = useState(solvedBoard);

  const moveTile = (index) => {
    const emptyIndex = board.indexOf(null);
    if (isAdjacent(index, emptyIndex)) {
      const newBoard = [...board];
      newBoard[emptyIndex] = board[index];
      newBoard[index] = null;
      setBoard(newBoard);

      if (isSolved(newBoard)) {
        Alert.alert("¡Ganaste!", "Has resuelto el rompecabezas");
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
    setBoard(shuffleBoard());
  }, []);

  const showHelp = () => {
    Alert.alert(
      "¿Cómo jugar?",
      "Este es un rompecabezas deslizante de 8 fichas. Debés mover las fichas tocándolas para que se deslicen a la casilla vacía adyacente, con el objetivo de ordenarlas del 1 al 8. ¡Buena suerte!"
    );
  };

  return (
    <View style={styles.container}>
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

      <TouchableOpacity style={styles.helpButton} onPress={showHelp}>
        <Text style={styles.helpText}>?</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  board: {
    width: 300,
    height: 300,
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
