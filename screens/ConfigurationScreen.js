// SettingsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  FlatList,
  Modal,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const options = [
  { key: 'notifications', label: 'Notificaciones', icon: 'bell', color: '#6C5CE7' },
  { key: 'sound', label: 'Sonido', icon: 'volume-up', color: '#00B894' },
  { key: 'appearance', label: 'Apariencia', icon: 'paint-brush', color: '#0984E3' },
  { key: 'name', label: 'Cambiar nombre', icon: 'user', color: '#E17055' }, // 🔹 nueva opción
  { key: 'about', label: 'Acerca de', icon: 'info-circle', color: '#FDCB6E' },
];

export default function ConfigurationScreen({ navigation }) {
  const today = new Date().toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const [showModal, setShowModal] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false); // 🔹 modal nombre
  const [name, setName] = useState("");

  useEffect(() => {
    const loadName = async () => {
      const storedName = await AsyncStorage.getItem("userName");
      if (storedName) setName(storedName);
    };
    loadName();
  }, []);

  const saveName = async () => {
    if (name.trim() !== "") {
      await AsyncStorage.setItem("userName", name);
      setShowNameModal(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <ImageBackground
        source={require('../assets/backgroundMain.png')}
        style={styles.header}
      >
        <View style={styles.headerText}>
          <Text style={styles.date}>{today}</Text>
          <Text style={styles.greeting}>Configuración</Text>
        </View>
        <Image
          source={require('../assets/logo.png')}
          style={styles.logo}
        />
      </ImageBackground>

      {/* LISTA DE OPCIONES */}
      <FlatList
        data={options}
        keyExtractor={(item) => item.key}
        style={{ marginTop: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => {
              if (item.key === 'about') {
                setShowModal(true);
              } else if (item.key === 'name') {
                setShowNameModal(true);
              }
            }}
          >
            <View style={[styles.iconWrapper, { backgroundColor: item.color + '20' }]}>
              <Icon name={item.icon} size={28} color={item.color} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.label}</Text>
            </View>
            <Icon name="angle-right" size={22} color="#cebfbf" />
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {/* MODAL DE INFO */}
      <Modal
        visible={showModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.infoModal}>
            <View style={styles.modalHeader}>
              <Ionicons name="information-circle-outline" size={24} color="#366b25" />
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close-outline" size={28} color="#000" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalTitle}>Acerca de esta app</Text>
            <Text style={styles.modalText}>
              Esta aplicación fue creada para ayudarte a entrenar tu memoria,
              atención y razonamiento con juegos cognitivos diseñados para tu bienestar mental.
            </Text>
            <TouchableOpacity
              style={styles.startButton}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.startButtonText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL CAMBIAR NOMBRE */}
      <Modal
        visible={showNameModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowNameModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.infoModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cambiar nombre</Text>
              <TouchableOpacity onPress={() => setShowNameModal(false)}>
                <Ionicons name="close-outline" size={28} color="#000" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Escribe tu nombre"
              value={name}
              onChangeText={setName}
            />

            <TouchableOpacity style={styles.startButton} onPress={saveName}>
              <Text style={styles.startButtonText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#F5F6FA', flex: 1 },

  // HEADER
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#366b25',
    padding: 30,
    height: 150,
  },
  headerText: { flex: 1, marginTop: 40 },
  greeting: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  date: { fontSize: 13, color: '#dfe6e9', marginTop: 4 },
  logo: { width: 50, height: 50, resizeMode: 'contain', marginTop: 40 },

  // TARJETAS
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 14,
    borderRadius: 12,
    shadowColor: '#d8c9c9ff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  iconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '400', color: '#000' },

  // MODAL INFO
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  infoModal: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 30,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 21, fontWeight: '600', marginBottom: 10 },
  modalText: { fontSize: 16, color: '#696363', lineHeight: 22, marginBottom: 30 },
  startButton: {
    backgroundColor: '#366b25',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: { color: '#fff', fontWeight: '500', fontSize: 16 },

  // INPUT
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    marginBottom: 20,
  },
});
