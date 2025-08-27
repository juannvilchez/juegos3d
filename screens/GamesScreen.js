// GamesScreen.js
import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

const games = [
  { name: 'NinePuzzle', icon: 'puzzle-piece', label: '9 Piezas', color: '#6C5CE7' },
  { name: 'Tangram',    icon: 'th-large',     label: 'Rubik',   color: '#00B894' },
  { name: 'Tetris',     icon: 'car',          label: 'Cars',    color: '#0984E3' },
  { name: 'Torres',     icon: 'sort-amount-asc', label: 'Juego de Clasificación', color: '#FDCB6E' },
];

export default function GamesScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Juegos de memoria</Text>
      <View style={styles.grid}>
        {games.map(game => (
          <TouchableOpacity
            key={game.name}
            style={styles.button}
            onPress={() => navigation.navigate(game.name)}
          >
            <Icon name={game.icon} size={72} color={game.color} />
            <Text style={styles.label} numberOfLines={2}>{game.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2d3436',
    textAlign: 'center',
    marginBottom: 24,
    fontFamily: 'Poppins-Bold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  button: {
    width: '48%',
    aspectRatio: 1,
    marginVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  label: {
    marginTop: 10,
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: '#000000',
    letterSpacing: 0.5,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});