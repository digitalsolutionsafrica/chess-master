import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Difficulty, PlayerColor } from '../hooks/useGame';

type Props = { navigation: NativeStackNavigationProp<any> };

const DIFFICULTIES: Array<{ value: Difficulty; label: string; desc: string; icon: string }> = [
  { value: 'beginner', label: 'Beginner', desc: 'Great for learning', icon: '🌱' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Real challenge', icon: '⚔️' },
  { value: 'advanced', label: 'Advanced', desc: 'Master level', icon: '👑' },
];

const TIME_CONTROLS = [
  { label: '5 min', value: 300 },
  { label: '10 min', value: 600 },
  { label: '15 min', value: 900 },
  { label: '30 min', value: 1800 },
];

export function HomeScreen({ navigation }: Props) {
  const [difficulty, setDifficulty] = useState<Difficulty>('intermediate');
  const [color, setColor] = useState<PlayerColor>('w');
  const [time, setTime] = useState(600);

  const start = () => navigation.navigate('Game', { difficulty, playerColor: color, timeLimit: time });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
      <LinearGradient colors={['#0d0d1a', '#161629', '#0f1535']} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Header ── */}
          <View style={styles.header}>
            <LinearGradient
              colors={[THEME.colors.primary, THEME.colors.primaryDark]}
              style={styles.crownBadge}
            >
              <Text style={styles.crownText}>♔</Text>
            </LinearGradient>
            <Text style={styles.title}>Chess Master</Text>
            <Text style={styles.subtitle}>Play · Learn · Improve</Text>
          </View>

          {/* ── Mini board decoration ── */}
          <View style={styles.miniBoard}>
            {[0, 1, 2, 3].map(row => (
              <View key={row} style={styles.miniRow}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map(col => (
                  <View
                    key={col}
                    style={[
                      styles.miniSquare,
                      (row + col) % 2 === 0
                        ? { backgroundColor: 'rgba(240,217,181,0.12)' }
                        : { backgroundColor: 'rgba(181,136,99,0.12)' },
                    ]}
                  />
                ))}
              </View>
            ))}
            <View style={styles.miniBoardOverlay}>
              <Text style={styles.miniBoardPieces}>♟ ♞ ♝ ♜ ♛ ♚</Text>
              <Text style={styles.miniBoardPieces}>♙ ♘ ♗ ♖ ♕ ♔</Text>
            </View>
          </View>

          {/* ── Difficulty ── */}
          <Text style={styles.sectionLabel}>Difficulty</Text>
          <View style={styles.diffRow}>
            {DIFFICULTIES.map(d => {
              const active = difficulty === d.value;
              return (
                <TouchableOpacity
                  key={d.value}
                  style={[styles.diffCard, active && styles.diffCardActive]}
                  onPress={() => setDifficulty(d.value)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.diffIcon}>{d.icon}</Text>
                  <Text style={[styles.diffLabel, active && styles.diffLabelActive]}>
                    {d.label}
                  </Text>
                  <Text style={styles.diffDesc}>{d.desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── Color ── */}
          <Text style={styles.sectionLabel}>Play as</Text>
          <View style={styles.colorRow}>
            {(['w', 'b'] as const).map(c => {
              const active = color === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[styles.colorCard, active && styles.colorCardActive]}
                  onPress={() => setColor(c)}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.colorPiece,
                      { color: c === 'w' ? '#fffef8' : '#cccccc' },
                    ]}
                  >
                    {c === 'w' ? '♔' : '♚'}
                  </Text>
                  <Text style={[styles.colorLabel, active && styles.colorLabelActive]}>
                    {c === 'w' ? 'White' : 'Black'}
                  </Text>
                  <Text style={styles.colorSub}>
                    {c === 'w' ? 'Move first' : 'Move second'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── Time control ── */}
          <Text style={styles.sectionLabel}>Time Control</Text>
          <View style={styles.timeRow}>
            {TIME_CONTROLS.map(tc => {
              const active = time === tc.value;
              return (
                <TouchableOpacity
                  key={tc.value}
                  style={[styles.timeChip, active && styles.timeChipActive]}
                  onPress={() => setTime(tc.value)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.timeLabel, active && styles.timeLabelActive]}>
                    {tc.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── Start ── */}
          <TouchableOpacity style={styles.startBtn} onPress={start} activeOpacity={0.85}>
            <LinearGradient
              colors={[THEME.colors.primaryLight, THEME.colors.primary, THEME.colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.startGrad}
            >
              <Text style={styles.startText}>Start Game  ♟</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.footer}>Powered by Chess Master AI</Text>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.colors.background },
  gradient: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },

  header: { alignItems: 'center', paddingTop: 36, paddingBottom: 20 },
  crownBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
  },
  crownText: { fontSize: 36 },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: THEME.colors.text,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    marginTop: 4,
    letterSpacing: 2,
  },

  miniBoard: {
    height: 52,
    borderRadius: THEME.radii.sm,
    overflow: 'hidden',
    marginBottom: 28,
    position: 'relative',
  },
  miniRow: { flexDirection: 'row', flex: 1 },
  miniSquare: { flex: 1 },
  miniBoardOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniBoardPieces: {
    fontSize: 18,
    color: THEME.colors.primary,
    letterSpacing: 4,
    opacity: 0.9,
  },

  sectionLabel: {
    color: THEME.colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },

  diffRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  diffCard: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.md,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
  },
  diffCardActive: {
    borderColor: THEME.colors.primary,
    backgroundColor: THEME.colors.surfaceLight,
  },
  diffIcon: { fontSize: 22, marginBottom: 4 },
  diffLabel: { color: THEME.colors.textMuted, fontSize: 13, fontWeight: '700' },
  diffLabelActive: { color: THEME.colors.primary },
  diffDesc: { color: THEME.colors.textDim, fontSize: 10, marginTop: 2, textAlign: 'center' },

  colorRow: { flexDirection: 'row', gap: 12, marginBottom: 22 },
  colorCard: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.md,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
  },
  colorCardActive: {
    borderColor: THEME.colors.primary,
    backgroundColor: THEME.colors.surfaceLight,
  },
  colorPiece: { fontSize: 36, marginBottom: 4 },
  colorLabel: { color: THEME.colors.textMuted, fontSize: 15, fontWeight: '700' },
  colorLabelActive: { color: THEME.colors.primary },
  colorSub: { color: THEME.colors.textDim, fontSize: 11, marginTop: 2 },

  timeRow: { flexDirection: 'row', gap: 8, marginBottom: 28 },
  timeChip: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.lg,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
  },
  timeChipActive: {
    borderColor: THEME.colors.primary,
    backgroundColor: THEME.colors.surfaceLight,
  },
  timeLabel: { color: THEME.colors.textMuted, fontSize: 13, fontWeight: '600' },
  timeLabelActive: { color: THEME.colors.primary },

  startBtn: {
    borderRadius: THEME.radii.xl,
    overflow: 'hidden',
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 16,
  },
  startGrad: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  startText: {
    color: '#1a0e00',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  footer: {
    textAlign: 'center',
    color: THEME.colors.textDim,
    fontSize: 11,
    marginTop: 4,
  },
});
