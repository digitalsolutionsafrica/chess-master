import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { THEME, PIECE_CHARS, BOARD_SIZE, SQUARE_SIZE } from '../constants/theme';
import type { GameState } from '../hooks/useGame';

interface Props {
  gameState: GameState;
  onSquarePress: (sq: string) => void;
  flipped: boolean;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];

export function Board({ gameState, onSquarePress, flipped }: Props) {
  const { board, selectedSquare, legalMoves, lastMove, status, turn } = gameState;

  const files = flipped ? [...FILES].reverse() : FILES;
  const ranks = flipped ? [...RANKS].reverse() : RANKS;

  const checkSquare = useMemo(() => {
    if (status !== 'check' && status !== 'checkmate') return null;
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = board[r][f];
        if (sq?.type === 'k' && sq.color === turn) {
          return FILES[f] + (8 - r);
        }
      }
    }
    return null;
  }, [board, status, turn]);

  return (
    <View style={styles.shadow}>
      <View style={styles.board}>
        {ranks.map((rank, ri) => (
          <View key={rank} style={styles.row}>
            {files.map((file, fi) => {
              const square = file + rank;
              const isLight = (fi + ri) % 2 === 0;

              const boardRank = 8 - rank;
              const boardFile = file.charCodeAt(0) - 97;
              const piece = board[boardRank]?.[boardFile] ?? null;

              const isSelected = selectedSquare === square;
              const isLegal = legalMoves.includes(square);
              const isLastFrom = lastMove?.from === square;
              const isLastTo = lastMove?.to === square;
              const isCheck = checkSquare === square;

              let bg = isLight ? THEME.colors.lightSquare : THEME.colors.darkSquare;
              if (isLastFrom || isLastTo) bg = isLight ? THEME.colors.legalMoveLight : THEME.colors.legalMoveDark;
              if (isSelected) bg = isLight ? THEME.colors.selectedLight : THEME.colors.selectedDark;
              if (isCheck) bg = isLight ? THEME.colors.checkLight : THEME.colors.checkDark;

              const labelColor = isLight ? THEME.colors.darkSquare : THEME.colors.lightSquare;

              return (
                <TouchableOpacity
                  key={square}
                  activeOpacity={0.85}
                  onPress={() => onSquarePress(square)}
                  style={[styles.square, { backgroundColor: bg }]}
                >
                  {/* Rank label on leftmost file */}
                  {fi === 0 && (
                    <Text style={[styles.label, styles.rankLabel, { color: labelColor }]}>
                      {rank}
                    </Text>
                  )}

                  {/* File label on bottom rank */}
                  {ri === 7 && (
                    <Text style={[styles.label, styles.fileLabel, { color: labelColor }]}>
                      {file}
                    </Text>
                  )}

                  {/* Legal move: dot on empty, ring on occupied */}
                  {isLegal && !piece && <View style={styles.legalDot} />}
                  {isLegal && piece && <View style={styles.legalRing} />}

                  {/* Piece */}
                  {piece && (
                    <Text
                      style={[
                        styles.piece,
                        {
                          color:
                            piece.color === 'w'
                              ? THEME.colors.whitePiece
                              : THEME.colors.blackPiece,
                          textShadowColor:
                            piece.color === 'w'
                              ? 'rgba(0,0,0,0.55)'
                              : 'rgba(255,255,255,0.25)',
                        },
                      ]}
                      adjustsFontSizeToFit
                      numberOfLines={1}
                    >
                      {PIECE_CHARS[piece.color + piece.type.toUpperCase()]}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },
  board: {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    borderRadius: 4,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
  square: {
    width: SQUARE_SIZE,
    height: SQUARE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  piece: {
    fontSize: SQUARE_SIZE * 0.78,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    includeFontPadding: false,
    lineHeight: SQUARE_SIZE * 0.82,
  },
  legalDot: {
    width: SQUARE_SIZE * 0.28,
    height: SQUARE_SIZE * 0.28,
    borderRadius: SQUARE_SIZE * 0.14,
    backgroundColor: 'rgba(20,85,30,0.42)',
    position: 'absolute',
  },
  legalRing: {
    position: 'absolute',
    width: SQUARE_SIZE * 0.94,
    height: SQUARE_SIZE * 0.94,
    borderRadius: SQUARE_SIZE * 0.47,
    borderWidth: SQUARE_SIZE * 0.09,
    borderColor: 'rgba(20,85,30,0.42)',
  },
  label: {
    position: 'absolute',
    fontSize: 9,
    fontWeight: '700',
    opacity: 0.75,
  },
  rankLabel: { top: 2, left: 2 },
  fileLabel: { bottom: 2, right: 2 },
});
