// ./screens/TorresScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');
const NUM_COLUMNS = 4;
const INITIAL_TIME = 60;
const CHIP_SIZE = 36;
const PADDING = 12;
const CARD_MARGIN = 16;
const CONTENT_WIDTH = width - CARD_MARGIN * 2;
const COLUMN_WIDTH = (CONTENT_WIDTH / NUM_COLUMNS) - PADDING;

const SHAPES = [
  { key: 'circle', label: '○', name: 'Círculo' },
  { key: 'square', label: '□', name: 'Cuadrado' },
  { key: 'pentagon', label: '⬟', name: 'Pentágono' },
  { key: 'triangle', label: '△', name: 'Triángulo' },
];
const COLORS = [
  { code: '#D32F2F', name: 'Rojo' },
  { code: '#1976D2', name: 'Azul' },
  { code: '#FBC02D', name: 'Amarillo' },
  { code: '#388E3C', name: 'Verde' },
];

const generateChips = () =>
  SHAPES.flatMap(shape =>
    COLORS.map(color => ({
      id: `${shape.key}-${color.code}`,
      shape: shape.key,
      shapeName: shape.name,
      label: shape.label,
      color: color.code,
      colorName: color.name,
    }))
  ).sort(() => Math.random() - 0.5);

export default function TorresScreen() {
  const [phase, setPhase] = useState('select');
  const [classification, setClassification] = useState(null);
  const [pool, setPool] = useState([]);
  const [columns, setColumns] = useState(
    Array.from({ length: NUM_COLUMNS }, () => [])
  );
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [hasError, setHasError] = useState(false);
  const timerAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (phase === 'play') {
      setPool(generateChips());
      setColumns(Array.from({ length: NUM_COLUMNS }, () => []));
      setSelected(null);
      setScore(0);
      setHasError(false);
      setTimeLeft(INITIAL_TIME);
      timerAnim.setValue(1);
      Animated.timing(timerAnim, {
        toValue: 0,
        duration: INITIAL_TIME * 1000,
        useNativeDriver: false,
      }).start();
      const interval = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(interval);
            setPhase('result');
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [phase]);

  const instruction = classification === 'color' ? 'Agrúpalo por color' : 'Agrúpalo por forma';

  const handleChip = chip => phase === 'play' && setSelected(chip);
  const handleColumn = idx => {
    if (phase !== 'play' || !selected) return;
    const chip = selected;
    // Determinar si la posición es correcta
    const correct =
      classification === 'color'
        ? COLORS[idx].code === chip.color
        : SHAPES[idx].key === chip.shape;
    // Registrar error si hubo equivocación
    const prevError = hasError;
    const newError = prevError || !correct;
    setHasError(newError);

    // Mover ficha
    setColumns(cols =>
      cols.map((col, i) => (i === idx ? [...col, chip] : col))
    );
    setPool(p => p.filter(x => x.id !== chip.id));
    setSelected(null);

    // Solo sumar puntos si nunca hubo error y es correcta
    if (correct && !prevError) {
      setScore(s => s + 1);
    }

    // Al completar todas las fichas, pasar a resultados
    if (pool.length - 1 <= 0) {
      setPhase('result');
    }
  };

  const start = type => setPhase('play') || setClassification(type);
  const reset = () => setPhase('select');

  // Selection Screen
  if (phase === 'select') {
    return (
      <LinearGradient
        colors={['#283c86', '#45a247']}
        style={styles.fullscreen}
      >
        <SafeAreaView style={styles.centered}>
          <Text style={styles.titleBig}>¡Desafío de Clasificación!</Text>
          <View style={styles.selectionRow}>
            <Pressable style={styles.powerBtn} onPress={() => start('color')}>
              <Ionicons name="color-palette" size={28} color="#FFF" />
              <Text style={styles.btnText}>Por Color</Text>
            </Pressable>
            <Pressable style={styles.powerBtn} onPress={() => start('shape')}>
              <Ionicons name="shape" size={28} color="#FFF" />
              <Text style={styles.btnText}>Por Forma</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Result Screen
  if (phase === 'result') {
    const complete = !hasError && pool.length === 0;
    return (
      <LinearGradient
        colors={['#8e2de2', '#4a00e0']}
        style={styles.fullscreen}
      >
        <SafeAreaView style={styles.centered}>
          <Ionicons
            name={complete ? 'trophy' : 'sad'}
            size={64}
            color="#FFD700"
          />
          <Text style={[styles.titleBig, { marginTop: 20 }]}>          
            {complete
              ? `¡Éxito! Puntos: ${score}`
              : 'No has completado el reto.'}
          </Text>
          <Pressable style={styles.powerBtn} onPress={reset}>
            <Ionicons name="refresh-circle" size={32} color="#FFF" />
            <Text style={styles.btnText}>Reiniciar</Text>
          </Pressable>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  // Play Screen
  const barWidth = timerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width - PADDING * 2],
  });
  return (
    <LinearGradient
      colors={['#ff7e5f', '#feb47b']}
      style={styles.fullscreen}
    >
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>{instruction}</Text>
        <Text style={styles.scoreSmall}>Pts: {score}</Text>
        <View style={styles.timerRow}>
          <Animated.View
            style={[styles.timerBar, { width: barWidth }]} />
          <Text style={styles.timerText}>{timeLeft}s</Text>
        </View>
        <View style={styles.poolContainer}>
          {pool.map(chip => (
            <Pressable
              key={chip.id}
              onPress={() => handleChip(chip)}
              style={[
                styles.chip,
                { backgroundColor: chip.color },
                selected?.id === chip.id && styles.chipSel,
              ]}
            >
              <Text style={styles.chipLabel}>{chip.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.board}>
          {(classification === 'color'
            ? COLORS.map(c => c.code)
            : SHAPES.map(s => s.label)
          ).map((hdr, idx) => (
            <Pressable
              key={idx}
              onPress={() => handleColumn(idx)}
              style={styles.column}
            >
              {classification === 'color' ? (
                <View
                  style={[styles.colClr, { backgroundColor: hdr }]} />
              ) : (
                <Text style={styles.colLbl}>{hdr}</Text>
              )}
              {columns[idx].map(ch => (
                <View
                  key={ch.id}
                  style={[styles.chip, { backgroundColor: ch.color }]}>
                  <Text style={styles.chipLabel}>{ch.label}</Text>
                </View>
              ))}
            </Pressable>
          ))}
        </View>
        <View style={styles.footer}>
          <Pressable style={styles.powerBtnSmall} onPress={reset}>
            <Ionicons name="refresh" size={24} color="#FFF" />
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fullscreen: { flex:1 },
  centered: { flex:1, justifyContent:'center', alignItems:'center' },
  container: { flex:1, padding:PADDING },
  header: { padding:PADDING, alignItems:'center' },
  titleBig: { fontSize:24, fontWeight:'bold', color:'#FFF' },
  selectionRow: { flexDirection:'row', justifyContent:'space-around', width:'100%', marginTop:20 },
  selectBtn: { backgroundColor:'#333', padding:12, borderRadius:8, alignItems:'center', width:'40%' },
  selectText: { color:'#FFF', fontSize:14, marginTop:4 },
  title: { fontSize:20, fontWeight:'bold', color:'#FFF', textAlign:'center' },
  scoreSmall: { fontSize:14, color:'#FFF', textAlign:'center', marginBottom:8 },
  timerRow: { height:20, backgroundColor:'#DDD', borderRadius:10, overflow:'hidden', justifyContent:'center', marginVertical:8 },
  timerBar: { height:'100%', backgroundColor:'#333' },
  timerText: { position:'absolute', alignSelf:'center', fontSize:12, color:'#FFF', fontWeight:'bold' },
  poolContainer: { flexDirection:'row', flexWrap:'wrap', justifyContent:'center', marginVertical:8 },
  chip: { width:CHIP_SIZE, height:CHIP_SIZE, borderRadius:CHIP_SIZE/2, justifyContent:'center', alignItems:'center', margin:4 },
  chipLabel: { fontSize:16, color:'#FFF', fontWeight:'bold' },
  chipSel: { borderWidth:2, borderColor:'#000' },
  board: { flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between', marginTop:8 },
  column: { flexBasis:'48%', backgroundColor:'#FFF', borderRadius:6, padding:4, alignItems:'center', marginBottom:8 },
  colLbl: { fontSize:16, fontWeight:'bold' },
  colClr: { width:24, height:24, borderRadius:4, marginBottom:4 },
  footer: { position:'absolute', bottom:8, right:8 },
  resetBtn: { backgroundColor:'#333', padding:8, borderRadius:8, marginTop:8 },
  resetText: { color:'#FFF', fontSize:14 },
  powerBtn: { backgroundColor:'#333', padding:12, borderRadius:8, alignItems:'center', width:'40%' },
  btnText: { color:'#FFF', fontSize:14, marginTop:4 },
  powerBtnSmall: { backgroundColor:'#333', padding:8, borderRadius:16 },
});
