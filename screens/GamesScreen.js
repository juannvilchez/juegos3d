import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, Modal, ImageBackground } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import FA5 from 'react-native-vector-icons/FontAwesome5'; // <- para usar "shapes"
import { ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const filters = ["Todos", "Memoria", "Atención", "Razonamiento"];

const games = [
  { name: 'NinePuzzle', icon: 'puzzle-piece', label: '9 Piezas', category: 'Memoria', color: '#6C5CE7', library: 'fa' },
  { name: 'Tangram', icon: 'shapes', label: 'Tangram', category: 'Razonamiento', color: '#00B894', library: 'fa5' },
  { name: 'Tetris', icon: 'car', label: 'Cars', category: 'Atención', color: '#0984E3', library: 'fa' },
  { name: 'Torres', icon: 'sort-amount-asc', label: 'Juego de Clasificación', category: 'Memoria', color: '#FDCB6E', library: 'fa' },
];

export default function GamesScreen({ navigation }) {
  const [selectedFilter, setSelectedFilter] = useState("Todos");
  const [showWelcomeMenu, setShowWelcomeMenu] = useState(false);
  const [userName, setUserName] = useState("");

  const today = new Date().toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });

  const filteredGames = selectedFilter === "Todos"
    ? games
    : games.filter(game => game.category === selectedFilter);

  useEffect(() => {
    const initData = async () => {
      try {
        const storedName = await AsyncStorage.getItem("userName");
        if (storedName) setUserName(storedName);

        const hasSeenWelcome = await AsyncStorage.getItem("hasSeenWelcome");
        if (!hasSeenWelcome) {
          setShowWelcomeMenu(true);
          await AsyncStorage.setItem("hasSeenWelcome", "true");
        }
      } catch (error) {
        console.error("Error leyendo AsyncStorage:", error);
      }
    };

    initData();
  }, []);

  return (
    <View style={styles.container}>
      <ImageBackground 
        source={require('../assets/backgroundMain.png')} 
        style={styles.header}
      >
        <View style={styles.headerText}>
          <Text style={styles.date}>{today}</Text>
          <Text style={styles.greeting}>Hola, {userName || "Jugador"}</Text>
        </View>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
      </ImageBackground>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={styles.filtersScroll}
      >
        {filters.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, selectedFilter === f && styles.filterBtnActive]}
            onPress={() => setSelectedFilter(f)}
          >
            <Text style={[styles.filterText, selectedFilter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredGames}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate(item.name)}
          >
            <View style={[styles.iconWrapper, { backgroundColor: item.color + '20' }]}>
              {item.library === 'fa5' ? (
                <FA5 name={item.icon} size={36} color={item.color} />
              ) : (
                <Icon name={item.icon} size={36} color={item.color} />
              )}
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.label}</Text>
            </View>
            <Icon name="angle-right" size={25} color="#cebfbfff" />
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      <Modal
        visible={showWelcomeMenu}
        animationType="fade"
        transparent
        onRequestClose={() => setShowWelcomeMenu(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.helpModal}>
            <Image source={require('../assets/cabezamodalimagen.png')} style={styles.logoModal} />
            <Text style={styles.helpTitle}>Bienvenido a</Text>
            <Text style={styles.helpTitle}>Accesibilidad 3D</Text>

            <Text style={styles.helpText}>
              Tu bienestar mental es importante, y estamos aquí para ayudarte a fortalecer tu mente de una manera divertida y efectiva. 
              Nuestra colección de juegos cognitivos ha sido diseñada para mejorar tu memoria, concentración y agilidad mental 
              mientras te brindamos un momento de relajación y disfrute.
            </Text>

            <Text style={styles.helpText2}>
              Comienza tu primera sesión y descubre todo lo que puedes lograr.
            </Text>

            <TouchableOpacity
              style={styles.startButton}
              onPress={() => setShowWelcomeMenu(false)}
            >
              <Text style={styles.startButtonText}>Comenzar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#F5F6FA" },

  // HEADER
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: "#366b25",
    padding: 30,
    height: 150
  },
  headerText: { flex: 1, marginTop: 40 },
  greeting: { fontSize: 22, fontWeight: "bold", color: "#ffffffff" },
  date: { fontSize: 13, color: "#dfe6e9", marginTop: 4 },
  logo: { width: 50, height: 50, resizeMode: "contain", marginTop: 40 },

  // FILTROS
  filterBtn: {
    paddingVertical: 6,    
    paddingHorizontal: 14,
    backgroundColor: "#ffffffff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    marginRight: 10,
  },
  filterBtnActive: {
    backgroundColor: "#366b25",
    borderColor: "#244619ff",
  },
  filterText: { fontSize: 14, color: "#333" },
  filterTextActive: { color: "#fff", fontWeight: "bold" },
  filtersScroll: {
    paddingHorizontal: 16,
    alignItems: 'center',
    paddingVertical: 25
  },

  // TARJETAS DE JUEGOS
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 14,
    borderRadius: 12,
    shadowColor: "#d8c9c9ff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "400", color: "#000000ff" },

  // MODAL BIENVENIDA
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  logoModal: { width: 80, height: 80, resizeMode: "contain", marginTop: 10, marginBottom: 25 },
  helpModal: {
    width: '100%',
    height: '82%',
    backgroundColor: '#fff',
    marginBottom: 0,
    padding: 30,
    paddingTop: 30,
    paddingBottom: 40,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  helpTitle: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'flex-start',
  },
  helpText: {
    fontSize: 16,
    textAlign: 'flex-start',
    color: '#696363',
    lineHeight: 22,
    marginBottom: 25,
    marginTop: 25,
    fontWeight: '300',
  },
  helpText2: {
    fontSize: 16,
    textAlign: 'flex-start',
    color: '#696363',
    lineHeight: 22,
    fontWeight: '300',
  },
  startButton: {
    backgroundColor: '#366b25',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 30
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
  },
});
