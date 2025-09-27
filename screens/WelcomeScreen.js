import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ImageBackground,
  Image,
} from 'react-native';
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
        {/* LOGO */}
        <View style={styles.header}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Accesibilidad 3D</Text>
          <Text style={styles.subtitle}>Entrena tu mente de manera divertida</Text>
        </View>

        {/* MENÚ */}
        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={[styles.menuButton, { borderLeftColor: '#366b25' }]}
            onPress={() => navigation.navigate('Games')}
          >
            <View style={styles.iconWrapper}>
              <Icon name="play-arrow" size={26} color="#366b25" />
            </View>
            <Text style={styles.menuText}>JUGAR</Text>
            <Icon name="chevron-right" size={24} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuButton, { borderLeftColor: '#000000ff' }]}
            onPress={() => navigation.navigate('Configuration')}
          >
            <View style={styles.iconWrapper}>
              <Icon name="settings" size={26} color="#000000ff" />
            </View>
            <Text style={styles.menuText}>CONFIGURACIÓN</Text>
            <Icon name="chevron-right" size={24} color="#999" />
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
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 0,
  },

  // HEADER
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logo: {
    width: 180,
    height: 70,
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '300',
    color: '#eaeaea',
  },

  // MENÚ
  menuContainer: {
    width: width * 0.9,
  },
  menuButton: {
    backgroundColor: '#fff',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    borderLeftWidth: 6,
  },
  iconWrapper: {
    width: 40,
    alignItems: 'center',
    marginRight: 12,
  },
  menuText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
});
