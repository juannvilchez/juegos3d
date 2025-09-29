import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ImageBackground,
  Image,
  Modal,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  const [showNameModal, setShowNameModal] = useState(false);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const checkName = async () => {
      const storedName = await AsyncStorage.getItem("userName");
      if (!storedName) {
        setShowNameModal(true); // pedir nombre si no existe
      } else {
        setUserName(storedName);
      }
    };
    checkName();
  }, []);

  const saveName = async () => {
    if (userName.trim() !== "") {
      await AsyncStorage.setItem("userName", userName);
      setShowNameModal(false);
    }
  };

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
          <Text style={styles.subtitle}>
            Entrena tu mente de manera divertida
          </Text>
        </View>

        {/* MENÚ */}
        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={[styles.menuButton, { borderLeftColor: '#366b25' }]}
            onPress={() => navigation.navigate('Games')}
            disabled={!userName} // bloquear si no puso nombre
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

      {/* MODAL NOMBRE */}
      <Modal visible={showNameModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>¿Cómo te llamas?</Text>
            <TextInput
              style={styles.input}
              placeholder="Escribe tu nombre"
              value={userName}
              onChangeText={setUserName}
            />
            <TouchableOpacity style={styles.saveButton} onPress={saveName}>
              <Text style={styles.saveText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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

  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
  },
  modalTitle: { fontSize: 20, fontWeight: '600', marginBottom: 20 },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: '#366b25',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  saveText: { color: '#fff', fontWeight: '500', fontSize: 16 },
});
