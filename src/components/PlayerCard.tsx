import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { THEME, PIECE_CHARS } from '../constants/theme';

interface Props {
  name: string;
  isHuman: boolean;
  color: 'w' | 'b';
  timeSeconds: number;
  isActive: boolean;
  capturedByMe: string[]; // pieces this player captured
  isThinking?: boolean;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const PIECE_ORDER = ['q', 'r', 'b', 'n', 'p'];

export function PlayerCard({
  name,
  isHuman,
  color,
  timeSeconds,
  isActive,
  capturedByMe,
  isThinking,
}: Props) {
  const opponentColor = color === 'w' ? 'b' : 'w';

  // Group and sort captured pieces
  const grouped: Record<string, number> = {};
  for (const p of capturedByMe) {
    grouped[p] = (grouped[p] ?? 0) + 1;
  }

  const isLow = timeSeconds <= 30;

  return (
    <View style={[styles.card, isActive && styles.cardActive]}>
      <View style={styles.left}>
        <View style={[styles.colorDot, { backgroundColor: color === 'w' ? '#fffef8' : '#2a2a2a' }]} />
        <View>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{name}</Text>
            {isThinking && (
              <View style={styles.thinkingBadge}>
                <Text style={styles.thinkingText}>thinking…</Text>
              </View>
            )}
          </View>
          {capturedByMe.length > 0 && (
            <View style={styles.captured}>
              {PIECE_ORDER.flatMap(type =>
                grouped[type]
                  ? Array.from({ length: grouped[type] }, (_, i) => (
                      <Text key={type + i} style={styles.capturedPiece}>
                        {PIECE_CHARS[opponentColor + type.toUpperCase()]}
                      </Text>
                    ))
                  : [],
              )}
            </View>
          )}
        </View>
      </View>

      <View style={[styles.timer, isActive && styles.timerActive, isLow && styles.timerLow]}>
        <Text style={[styles.timerText, isLow && styles.timerTextLow]}>
          {formatTime(timeSeconds)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.md,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.sm,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginVertical: 4,
  },
  cardActive: {
    borderColor: THEME.colors.primary,
    backgroundColor: THEME.colors.surfaceLight,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#555',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    color: THEME.colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  thinkingBadge: {
    backgroundColor: THEME.colors.surfaceLight,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  thinkingText: {
    color: THEME.colors.primary,
    fontSize: 11,
    fontStyle: 'italic',
  },
  captured: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 2,
  },
  capturedPiece: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    lineHeight: 16,
  },
  timer: {
    backgroundColor: THEME.colors.background,
    borderRadius: THEME.radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 70,
    alignItems: 'center',
  },
  timerActive: {
    backgroundColor: THEME.colors.primary + '22',
    borderWidth: 1,
    borderColor: THEME.colors.primary,
  },
  timerLow: {
    backgroundColor: THEME.colors.danger + '22',
    borderWidth: 1,
    borderColor: THEME.colors.danger,
  },
  timerText: {
    color: THEME.colors.text,
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },
  timerTextLow: {
    color: THEME.colors.danger,
  },
});
