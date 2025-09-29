import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
  PanResponder,
} from 'react-native';
import Svg, { G, Polygon, Rect } from 'react-native-svg';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';

/**
 * Tangram “real”
 * - Header y diseño alineados con PuzzleScreen/RushHour
 * - 7 piezas clásicas
 * - Seleccionar con tap
 * - Arrastrar con el dedo (drag)
 * - Rotar (↺/↻) y Flip (paralelogramo)
 * - Reset al layout inicial
 * Sin metas/objetivos ni lógica de victoria.
 */

const THEME = {
  bg: '#F5F6FA',
  text: '#000000ff',
  subtext: '#696363',
  primary: '#1f7aec',
  accent: '#366b25',
  boardBg: '#111',
  boardBorder: '#333',
  selected: '#ff6b00',
};

// Helpers base para formas
const tri = (L) => [{ x: 0, y: 0 }, { x: L, y: 0 }, { x: 0, y: L }];
const square = (S) => [{ x: 0, y: 0 }, { x: S, y: 0 }, { x: S, y: S }, { x: 0, y: S }];
const para = (W, H) => [{ x: 0, y: 0 }, { x: W - 20, y: 0 }, { x: W, y: H }, { x: 20, y: H }];

export default function TangramScreen({ navigation }) {
  // Tablero responsivo
  const winW = Dimensions.get('window').width;
  const BOARD_SIZE = Math.min(winW - 32, 480);

  // Sistema lógico 400x400 (SCALE lo lleva a pantalla)
  const BASE = 400;
  const SCALE = BOARD_SIZE / BASE;

  // Tamaños “clásicos” aproximados (proporciones válidas para jugar)
  const LG = 200;      // 2 triángulos grandes
  const MD = 140;      // 1 mediano
  const SM = 100;      // 2 pequeños
  const SQ = 100;      // cuadrado
  const PW = 160, PH = 80; // paralelogramo

  // Layout inicial “libre”
  const INITIAL = useMemo(() => ([
    { id: 'L1', label: 'Triángulo grande 1', color: '#FF6B6B', base: tri(LG), pos: { x: 20,  y: 220 }, rot: 0,   flip: false },
    { id: 'L2', label: 'Triángulo grande 2', color: '#4D96FF', base: tri(LG), pos: { x: 220, y: 220 }, rot: 0,   flip: false },
    { id: 'M',  label: 'Triángulo mediano',   color: '#FFD93D', base: tri(MD), pos: { x: 280, y: 20  }, rot: 0,   flip: false },
    { id: 'S1', label: 'Triángulo chico 1',   color: '#6BCB77', base: tri(SM), pos: { x: 20,  y: 20  }, rot: 0,   flip: false },
    { id: 'S2', label: 'Triángulo chico 2',   color: '#FF8FAB', base: tri(SM), pos: { x: 120, y: 20  }, rot: 0,   flip: false },
    { id: 'SQ', label: 'Cuadrado',            color: '#AFBBF2', base: square(SQ), pos: { x: 320, y: 160 }, rot: 0, flip: false },
    { id: 'P',  label: 'Paralelogramo',       color: '#FFA552', base: para(PW, PH), pos: { x: 120, y: 300 }, rot: 0, flip: false },
  ]), []);

  const [pieces, setPieces] = useState(INITIAL);
  const [selected, setSelected] = useState(null);
  const [showGuide, setShowGuide] = useState(false);

  // ===== Geometría =====
  const polygonStr = (pts) => pts.map(p => `${p.x},${p.y}`).join(' ');
  const centroid = (pts) => {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
      const cross = p0.x * p1.y - p1.x * p0.y;
      a += cross;
      cx += (p0.x + p1.x) * cross;
      cy += (p0.y + p1.y) * cross;
    }
    a /= 2;
    if (Math.abs(a) < 1e-6) return { x: 0, y: 0 };
    return { x: cx / (6 * a), y: cy / (6 * a) };
  };
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const normAngle = (a) => { let x = a % 360; if (x < 0) x += 360; return x; };

  const buildTransforms = (p) => {
    const c = centroid(p.base);
    return {
      outerTranslate: `translate(${p.pos.x * SCALE}, ${p.pos.y * SCALE})`,
      innerFlip: p.flip
        ? `translate(${c.x * SCALE}, ${c.y * SCALE}) scale(-1,1) translate(${-c.x * SCALE}, ${-c.y * SCALE})`
        : undefined,
      rotate: `rotate(${p.rot}, ${c.x * SCALE}, ${c.y * SCALE})`,
    };
  };

  // ===== Drag por PanResponder a nivel tablero (después de seleccionar) =====
  const dragState = useRef({ id: null, startX: 0, startY: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !!selected, // arrastre solo si ya hay selección
      onMoveShouldSetPanResponder: () => !!selected,
      onPanResponderGrant: (_, gesture) => {
        if (!selected) return;
        const p = pieces.find(pp => pp.id === selected);
        if (!p) return;
        dragState.current = { id: selected, startX: p.pos.x, startY: p.pos.y };
      },
      onPanResponderMove: (_, gesture) => {
        const { id, startX, startY } = dragState.current;
        if (!id) return;
        const dxBase = gesture.dx / SCALE;
        const dyBase = gesture.dy / SCALE;
        setPieces(ps => ps.map(p => {
          if (p.id !== id) return p;
          return {
            ...p,
            pos: {
              x: clamp(startX + dxBase, -40, BASE - 20),
              y: clamp(startY + dyBase, -40, BASE - 20),
            }
          };
        }));
      },
      onPanResponderRelease: () => {
        dragState.current = { id: null, startX: 0, startY: 0 };
      },
    })
  ).current;

  // ===== Acciones =====
  const rotateSelected = (deg) => {
    if (!selected) return;
    setPieces(ps => ps.map(p => p.id === selected ? { ...p, rot: normAngle(p.rot + deg) } : p));
  };
  const flipSelected = () => {
    if (!selected) return;
    setPieces(ps => ps.map(p => p.id === selected ? { ...p, flip: !p.flip } : p));
  };
  const reset = () => {
    setPieces(INITIAL);
    setSelected(null);
  };

  // ===== Render tablero y piezas =====
  const renderBoard = () => (
    <View style={[styles.boardCard, { width: BOARD_SIZE, height: BOARD_SIZE }]}>
      <Svg width={BOARD_SIZE} height={BOARD_SIZE}>
        {/* Grid sutil */}
        {Array.from({ length: 9 }).map((_, i) => (
          <Rect key={`h-${i}`} x={0} y={(i * BOARD_SIZE) / 8} width={BOARD_SIZE} height={1} fill="rgba(255,255,255,0.06)"/>
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <Rect key={`v-${i}`} x={(i * BOARD_SIZE) / 8} y={0} width={1} height={BOARD_SIZE} fill="rgba(255,255,255,0.06)"/>
        ))}

        {/* Piezas */}
        {pieces.map(p => {
          const pts = polygonStr(p.base.map(pt => ({ x: pt.x * SCALE, y: pt.y * SCALE })));
          const t = buildTransforms(p);
          const isSel = selected === p.id;
          return (
            <G
              key={p.id}
              transform={t.outerTranslate}
              onPress={() => setSelected(p.id)}
            >
              {t.innerFlip ? (
                <G transform={t.innerFlip}>
                  <G transform={t.rotate}>
                    <Polygon
                      points={pts}
                      fill={p.color}
                      stroke={isSel ? THEME.selected : '#222'}
                      strokeWidth={isSel ? 4 : 2}
                    />
                  </G>
                </G>
              ) : (
                <G transform={t.rotate}>
                  <Polygon
                    points={pts}
                    fill={p.color}
                    stroke={isSel ? THEME.selected : '#222'}
                    strokeWidth={isSel ? 4 : 2}
                  />
                </G>
              )}
            </G>
          );
        })}
      </Svg>

      {/* Superponemos el PanResponder al tablero para arrastrar la pieza seleccionada */}
      <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: THEME.bg }]}>
      {/* NAVBAR estilo PuzzleScreen/RushHour */}
      <View style={styles.navbar}>
        <TouchableOpacity
          onPress={() => navigation && navigation.goBack && navigation.goBack()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back-outline" size={24} color={THEME.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Tangram</Text>
        <TouchableOpacity
          onPress={() => setShowGuide(true)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Icon name="question-circle" size={22} color={THEME.accent} />
        </TouchableOpacity>
      </View>

      {renderBoard()}

      {/* Controles mínimos (rotar/flip/reset) */}
      <View style={styles.controlsWrap}>
        <View style={styles.leftInfo}>
          <Text style={styles.hint}>
            {selected ? `Seleccionado: ${pieces.find(p => p.id === selected)?.label}` : 'Tocá una pieza para seleccionarla'}
          </Text>
        </View>

        <View style={styles.row}>
          <TouchableOpacity style={[styles.btnMini, { backgroundColor: THEME.primary }]} onPress={() => rotateSelected(-15)}>
            <Icon name="undo" size={16} color="#fff" />
            <Text style={styles.btnMiniText}> Rotar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnMini, { backgroundColor: THEME.primary }]} onPress={() => rotateSelected(15)}>
            <Icon name="repeat" size={16} color="#fff" />
            <Text style={styles.btnMiniText}> Rotar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnMini, { backgroundColor: THEME.accent }]} onPress={flipSelected}>
            <Icon name="exchange" size={16} color="#fff" />
            <Text style={styles.btnMiniText}> Flip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, { backgroundColor: THEME.primary }]} onPress={reset}>
            <Text style={styles.btnText}>Reiniciar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* AYUDA (bottom sheet) */}
      <Modal visible={showGuide} animationType="fade" transparent onRequestClose={() => setShowGuide(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.helpModal}>
            <View style={styles.modalHeader}>
              <Icon name="question-circle" size={24} color={THEME.accent} />
              <TouchableOpacity onPress={() => setShowGuide(false)}>
                <Ionicons name="close-outline" size={30} color={THEME.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.helpTitle}>¿Cómo jugar?</Text>
            <Text style={styles.helpText}>
              • Tocá una pieza para seleccionarla.{"\n"}
              • Arrastrá con el dedo para moverla.{"\n"}
              • Usá Rotar ↺/↻ y Flip (paralelogramo) si lo necesitás.{"\n"}
              • “Reiniciar” vuelve al layout inicial.
            </Text>
            <TouchableOpacity style={styles.startButton} onPress={() => setShowGuide(false)}>
              <Text style={styles.startButtonText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ====== Estilos ====== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  // NAVBAR
  navbar: {
    width: '100%',
    height: 110,
    backgroundColor: THEME.bg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 35,
    shadowColor: '#181717ff',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
    marginBottom: 10,
  },
  navTitle: { color: THEME.text, fontSize: 20, fontWeight: '400' },

  // Tablero
  boardCard: {
    backgroundColor: THEME.boardBg,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: THEME.boardBorder,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    position: 'relative',
  },

  // Controles
  controlsWrap: {
    width: '92%',
    maxWidth: 560,
    marginTop: 16,
    alignItems: 'flex-end',
  },
  leftInfo: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
  },
  hint: {
    fontSize: 12,
    color: THEME.subtext,
  },
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: THEME.primary,
    borderRadius: 12,
    minWidth: 120,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700' },
  btnMini: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: THEME.primary,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnMiniText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  // AYUDA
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
    color: THEME.subtext,
    lineHeight: 22,
    marginBottom: 30,
    fontWeight: '300',
  },
  startButton: {
    backgroundColor: THEME.accent,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
  },
});
