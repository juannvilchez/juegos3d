import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  Animated,
  TouchableOpacity,
  Modal,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const NUM_COLUMNS = 4;
const INITIAL_TIME = 60;
const CHIP_SIZE = 36;
const PADDING = 12;
const CARD_MARGIN = 16;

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

export default function TorresScreen({ navigation }) {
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
  const [showGuide, setShowGuide] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [firstTime, setFirstTime] = useState(true);

  const [timerColor, setTimerColor] = useState('#fff'); 
  const [barColor, setBarColor] = useState('#366b25'); 

  const timerAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (phase === 'select' && firstTime) {
      setShowGuide(true);
      setFirstTime(false);
    }
  }, [phase, firstTime]);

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
            setShowResult(true);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [phase]);

  useEffect(() => {
    if (timeLeft <= 20) {
      setBarColor('#D32F2F'); 
    } else {
      setBarColor('#366b25'); 
    }

    if (timeLeft <= 29) {
      setTimerColor('#000');
    } else {
      setTimerColor('#fff'); 
    }
  }, [timeLeft]);

  const instruction =
    classification === 'color' ? 'Agrúpalo por color' : 'Agrúpalo por forma';

  const handleChip = chip => phase === 'play' && setSelected(chip);

  const handleColumn = idx => {
    if (phase !== 'play' || !selected) return;
    const chip = selected;
    const correct =
      classification === 'color'
        ? COLORS[idx].code === chip.color
        : SHAPES[idx].key === chip.shape;

    const prevError = hasError;
    setHasError(prevError || !correct);

    setColumns(cols =>
      cols.map((col, i) => (i === idx ? [...col, chip] : col))
    );
    setPool(p => p.filter(x => x.id !== chip.id));
    setSelected(null);

    if (correct && !prevError) {
      setScore(s => s + 1);
    }

    if (pool.length - 1 <= 0) {
      setPhase('result');
      setShowResult(true);
    }
  };

const handleRemoveChip = (chipId, colIdx) => {
  if (selected) return; 

  const removedChip = columns[colIdx].find(ch => ch.id === chipId);

  if (removedChip) {
    const wasCorrect =
      classification === 'color'
        ? COLORS[colIdx].code === removedChip.color
        : SHAPES[colIdx].key === removedChip.shape;

    if (wasCorrect) {
      setScore(s => Math.max(0, s - 1)); 
    }

    setColumns(cols =>
      cols.map((col, i) =>
        i === colIdx ? col.filter(ch => ch.id !== chipId) : col
      )
    );
    setPool(p => [...p, removedChip]);
  }
};

  const start = type => {
    setClassification(type);
    setPhase('play');
  };

  const reset = () => {
    setPhase('select');
    setShowResult(false);
  };

  const barWidth = timerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width - PADDING * 2],
  });

  return (
    <View style={styles.container}>
      {/* NAVBAR */}
      <View style={styles.navbar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back-outline" size={24} color="#000000ff" />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Torres</Text>
        <TouchableOpacity onPress={() => setShowGuide(true)}>
          <Ionicons name="help-circle-outline" size={24} color="#366b25" />
        </TouchableOpacity>
      </View>

      {/* MODAL AYUDA */}
      <Modal visible={showGuide} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.helpModal}>
            <View style={styles.modalHeader}>
              <Ionicons name="help-circle-outline" size={24} color="#366b25" />
              <TouchableOpacity onPress={() => setShowGuide(false)}>
                <Ionicons name="close-outline" size={28} color="#000000ff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.helpTitle}>¿Cómo jugar?</Text>
            <Text style={styles.helpText}>
              Selecciona si quieres agrupar por color o forma.{"\n"}
              Luego toca las fichas y colócalas en la columna correcta.{"\n"}
              ¡Acierta todas antes de que se acabe el tiempo!
            </Text>
            <TouchableOpacity
              style={styles.startButton}
              onPress={() => setShowGuide(false)}
            >
              <Text style={styles.startButtonText}>Comenzar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL RESULTADO */}
      <Modal visible={showResult} animationType="fade" transparent>
        <View style={[styles.modalOverlay, { justifyContent: 'center' }]}>
          <View style={styles.winModal}>
            <Text style={styles.winTitle}>
              {(!hasError && pool.length === 0)
                ? "🥳 ¡Lo lograste!"
                : "😕 Intenta de nuevo"}
            </Text>
            <Text style={styles.winText}>
              {!hasError && pool.length === 0
                ? `Puntos: ${score}. Excelente trabajo clasificando todas las fichas.`
                : "Se acabó el tiempo o cometiste un error. ¡Puedes volver a intentarlo!"}
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={reset}>
              <Text style={styles.startButtonText}>Volver a jugar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* PANTALLA SELECCIÓN */}
      {phase === 'select' && (
        <SafeAreaView style={styles.selectionContainer}>
          <Text style={styles.selectionTitle}>¡Desafío de Clasificación!</Text>
          <Text style={styles.selectionSubtitle}>Elegí el modo de juego</Text>
          <View style={styles.selectionRow}>
            <Pressable style={styles.optionBtn} onPress={() => start('color')}>
              <Ionicons
                name="color-palette-outline"
                size={28}
                color="#366b25"
              />
              <Text style={styles.optionText}>Por Color</Text>
            </Pressable>
            <Pressable style={styles.optionBtn} onPress={() => start('shape')}>
              <Ionicons name="shapes-outline" size={28} color="#366b25" />
              <Text style={styles.optionText}>Por Forma</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      )}

      {/* PANTALLA JUEGO */}
      {phase === 'play' && (
        <SafeAreaView style={styles.playContainer}>
          <Text style={styles.title}>{instruction}</Text>
          <Text style={styles.scoreSmall}>Puntos: {score}</Text>
          <View style={styles.timerRow}>
            <Animated.View style={[styles.timerBar, { width: barWidth, backgroundColor: barColor }]} />
            <Text style={[styles.timerText, { color: timerColor }]}>
              {timeLeft}s
            </Text>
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
                  <View style={[styles.colClr, { backgroundColor: hdr }]} />
                ) : (
                  <Text style={styles.colLbl}>{hdr}</Text>
                )}
                {columns[idx].map(ch => (
                  <Pressable
                    key={ch.id}
                    onPress={() => handleRemoveChip(ch.id, idx)}
                    style={[styles.chip, { backgroundColor: ch.color }]}
                  >
                    <Text style={styles.chipLabel}>{ch.label}</Text>
                  </Pressable>
                ))}
              </Pressable>
            ))}
          </View>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },

  // NAVBAR
  navbar: {
    width: '100%',
    height: 110,
    backgroundColor: '#F5F6FA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 35,
    marginBottom: 10,
    shadowColor: '#181717ff',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  navTitle: { color: '#000000ff', fontSize: 20, fontWeight: '400' },

  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  helpModal: {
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
  helpTitle: { fontSize: 21, fontWeight: '600', marginBottom: 20 },
  helpText: { fontSize: 16, color: '#696363', lineHeight: 22, marginBottom: 30 },
  startButton: {
    backgroundColor: '#366b25',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 5,
  },
  startButtonText: { color: '#fff', fontWeight: '500', fontSize: 16 },

  // MODAL RESULTADO
  winModal: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    alignItems: 'flex-start',
  },
  modalClose: { width: '100%', alignItems: 'flex-end' },
  winTitle: { fontSize: 23, fontWeight: '600', marginBottom: 20, marginTop: 10 },
  winText: { fontSize: 15, color: '#696363ff', lineHeight: 22, marginBottom: 20 },

  // SELECCIÓN
  selectionContainer: { flex: 1, alignItems: 'center' },
  selectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginBottom: 20,
    marginTop: 200,
  },
  selectionSubtitle: {
    fontSize: 18,
    fontWeight: '400',
    color: '#000',
    marginBottom: 40,
  },
  selectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 20,
  },
  optionBtn: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  optionText: { marginTop: 10, fontSize: 14, color: '#333', fontWeight: '500' },

  // JUEGO
  playContainer: { flex: 1, padding: PADDING },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },
  scoreSmall: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
    marginTop: 8,
  },
  timerRow: {
    height: 30,
    backgroundColor: '#DDD',
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'center',
    marginVertical: 8,
  },
  timerBar: { height: '100%', backgroundColor: '#366b25' },
  timerText: {
    position: 'absolute',
    alignSelf: 'center',
    fontSize: 14,
    fontWeight: 'bold',
  },
  poolContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: 8,
    marginTop: 20,
    marginBottom: 20,
  },
  chip: {
    width: CHIP_SIZE,
    height: CHIP_SIZE,
    borderRadius: CHIP_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
  },
  chipLabel: { fontSize: 16, color: '#fff', fontWeight: 'bold' },
  chipSel: { borderWidth: 2, borderColor: '#000' },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  column: {
    flexBasis: '48%',
    backgroundColor: '#fff',
    borderRadius: 6,
    padding: 4,
    alignItems: 'center',
    marginBottom: 8,
  },
  colLbl: { fontSize: 22, fontWeight: 'bold' },
  colClr: { width: 24, height: 24, borderRadius: 4, marginBottom: 4 },
});
