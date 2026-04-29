import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Modal,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { THEME } from '../constants/theme';
import { Board } from '../components/Board';
import { PlayerCard } from '../components/PlayerCard';
import { AdBanner, showInterstitial } from '../components/AdBanner';
import { useGame } from '../hooks/useGame';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { Difficulty, PlayerColor } from '../hooks/useGame';

type RouteParams = {
  difficulty: Difficulty;
  playerColor: PlayerColor;
  timeLimit: number;
};

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<{ Game: RouteParams }, 'Game'>;
};

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const AI_NAMES: Record<Difficulty, string> = {
  beginner: 'Caspy Jr.',
  intermediate: 'Caspy',
  advanced: 'Deep Caspy',
};

export function GameScreen({ navigation, route }: Props) {
  const { difficulty, playerColor, timeLimit } = route.params;
  const { state, onSquarePress, reset, undo } = useGame(difficulty, playerColor, timeLimit);
  const [flipped, setFlipped] = useState(playerColor === 'b');
  const [showModal, setShowModal] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const isOver =
    state.status === 'checkmate' ||
    state.status === 'draw' ||
    state.status === 'stalemate' ||
    state.status === 'timeout';

  // Haptic feedback on moves
  const prevHistory = useRef<string[]>([]);
  useEffect(() => {
    if (state.history.length > prevHistory.current.length) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      prevHistory.current = state.history;
    }
  }, [state.history]);

  // Show end-game modal + interstitial
  useEffect(() => {
    if (!isOver) {
      setShowModal(false);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    setShowModal(true);
    showInterstitial();
  }, [isOver]);

  const aiColor = playerColor === 'w' ? 'b' : 'w';

  // Cards: top = opponent (AI), bottom = player
  const topColor = flipped ? playerColor : aiColor;
  const bottomColor = flipped ? aiColor : playerColor;

  function resultText() {
    if (state.status === 'draw') return "It's a Draw!";
    if (state.status === 'stalemate') return 'Stalemate!';
    if (state.status === 'timeout') {
      return state.turn === playerColor ? 'Time Out — You Lose' : 'Time Out — You Win!';
    }
    if (state.status === 'checkmate') {
      // The side that ran out of moves lost — that's the current turn
      return state.turn === playerColor ? 'Checkmate — You Lose' : 'Checkmate — You Win! 🎉';
    }
    return '';
  }

  function statusBanner() {
    if (state.status === 'check') return { text: '⚠️  Check!', bg: THEME.colors.danger };
    if (state.isThinking) return { text: '🤔  AI is thinking…', bg: THEME.colors.info };
    if (state.turn === playerColor) return { text: '♟  Your turn', bg: THEME.colors.success };
    return null;
  }

  const banner = statusBanner();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />

      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Text style={styles.iconBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>{DIFFICULTY_LABELS[difficulty]}</Text>
        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => setFlipped(f => !f)}
          >
            <Text style={styles.iconBtnText}>⇅</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={undo}>
            <Text style={styles.iconBtnText}>↩</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Status banner ── */}
      {banner && (
        <View style={[styles.statusBanner, { backgroundColor: banner.bg + '22', borderColor: banner.bg }]}>
          <Text style={[styles.statusBannerText, { color: banner.bg }]}>{banner.text}</Text>
        </View>
      )}

      {/* ── AI player card ── */}
      <View style={styles.playerArea}>
        <PlayerCard
          name={AI_NAMES[difficulty]}
          isHuman={false}
          color={aiColor}
          timeSeconds={aiColor === 'w' ? state.whiteTime : state.blackTime}
          isActive={state.turn === aiColor && !isOver}
          capturedByMe={state.captured[aiColor]}
          isThinking={state.isThinking && state.turn === aiColor}
        />
      </View>

      {/* ── Board ── */}
      <View style={styles.boardArea}>
        <Board gameState={state} onSquarePress={onSquarePress} flipped={flipped} />
      </View>

      {/* ── Human player card ── */}
      <View style={styles.playerArea}>
        <PlayerCard
          name="You"
          isHuman
          color={playerColor}
          timeSeconds={playerColor === 'w' ? state.whiteTime : state.blackTime}
          isActive={state.turn === playerColor && !isOver}
          capturedByMe={state.captured[playerColor]}
        />
      </View>

      {/* ── Move history ── */}
      <View style={styles.historyContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.historyScroll}
        >
          {state.history.map((move, i) => (
            <View key={i} style={[styles.moveChip, i % 2 === 0 && styles.moveChipWhite]}>
              {i % 2 === 0 && (
                <Text style={styles.moveNum}>{Math.floor(i / 2) + 1}.</Text>
              )}
              <Text style={styles.moveText}>{move}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ── Ad banner ── */}
      <AdBanner />

      {/* ── End game modal ── */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalCard, { opacity: fadeAnim }]}>
            <LinearGradient
              colors={['#1e1e38', '#161629']}
              style={styles.modalGrad}
            >
              <Text style={styles.modalResultText}>{resultText()}</Text>
              <Text style={styles.modalMoves}>{state.history.length} moves played</Text>

              <TouchableOpacity
                style={styles.modalBtn}
                onPress={() => {
                  setShowModal(false);
                  reset();
                }}
              >
                <LinearGradient
                  colors={[THEME.colors.primaryLight, THEME.colors.primary]}
                  style={styles.modalBtnGrad}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalBtnText}>Play Again</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSecBtn}
                onPress={() => {
                  setShowModal(false);
                  navigation.goBack();
                }}
              >
                <Text style={styles.modalSecBtnText}>Change Settings</Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.colors.background },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  topTitle: {
    color: THEME.colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  topActions: { flexDirection: 'row', gap: 4 },
  iconBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: THEME.radii.sm,
    backgroundColor: THEME.colors.surface,
  },
  iconBtnText: { color: THEME.colors.text, fontSize: 13, fontWeight: '600' },

  statusBanner: {
    marginHorizontal: 16,
    marginTop: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: THEME.radii.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  statusBannerText: { fontSize: 13, fontWeight: '700' },

  playerArea: { paddingHorizontal: 16, paddingVertical: 4 },

  boardArea: {
    alignItems: 'center',
    paddingVertical: 8,
  },

  historyContainer: {
    height: 36,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
  },
  historyScroll: {
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 4,
  },
  moveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.surface,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 3,
  },
  moveChipWhite: { backgroundColor: THEME.colors.surfaceLight },
  moveNum: { color: THEME.colors.textDim, fontSize: 11 },
  moveText: { color: THEME.colors.text, fontSize: 12, fontWeight: '600' },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: THEME.radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.primary + '66',
  },
  modalGrad: { padding: 28, alignItems: 'center' },
  modalResultText: {
    color: THEME.colors.text,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalMoves: {
    color: THEME.colors.textMuted,
    fontSize: 14,
    marginBottom: 24,
  },
  modalBtn: {
    width: '100%',
    borderRadius: THEME.radii.xl,
    overflow: 'hidden',
    marginBottom: 12,
  },
  modalBtnGrad: { paddingVertical: 15, alignItems: 'center' },
  modalBtnText: { color: '#1a0e00', fontSize: 16, fontWeight: '800' },
  modalSecBtn: { paddingVertical: 10 },
  modalSecBtnText: {
    color: THEME.colors.textMuted,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});
