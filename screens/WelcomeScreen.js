import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ImageBackground, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  return (
    <ImageBackground
      source={require('../assets/fondo.png')}
      resizeMode="cover"
      style={styles.background}
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => navigation.navigate('Games')}  // Navega a GamesScreen
          >
            <Icon name="play-arrow" size={30} color="#0288d1" style={styles.icon} />
            <Text style={styles.menuTextBlue}>JUGAR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => {
              // Aquí puedes implementar la navegación a una pantalla de configuración
              // Por ejemplo: navigation.navigate('Configuracion')
            }}
          >
            <Icon name="settings" size={30} color="#d32f2f" style={styles.icon} />
            <Text style={styles.menuTextRed}>CONFIGURACIÓN</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '120%',
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 60,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 15,
  },
  logo: {
    width: 220,
    height: 80,
  },
  menuContainer: {
    position: 'absolute',
    top: '50%',
    width: width * 0.9,
    alignSelf: 'center',
    transform: [{ translateY: -50 }],
  },
  menuButton: {
    backgroundColor: '#fff',
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
  icon: {
    marginRight: 15,
  },
  menuTextBlue: {
    fontSize: 20,
    color: '#0288d1',
    fontWeight: 'bold',
  },
  menuTextRed: {
    fontSize: 20,
    color: '#d32f2f',
    fontWeight: 'bold',
  },
});
