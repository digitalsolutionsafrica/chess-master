import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const BOARD_SIZE = Math.min(SCREEN_WIDTH - 16, 420);
export const SQUARE_SIZE = BOARD_SIZE / 8;

export const THEME = {
  colors: {
    background: '#0d0d1a',
    surface: '#161629',
    surfaceLight: '#1e1e38',
    border: '#2a2a4a',

    primary: '#c9a227',
    primaryDark: '#9c7b1c',
    primaryLight: '#e8c458',

    danger: '#e05c4a',
    success: '#4caf50',
    info: '#4a90d9',

    // Board squares
    lightSquare: '#f0d9b5',
    darkSquare: '#b58863',

    // Highlights
    selectedLight: '#829769',
    selectedDark: '#646f40',
    legalMoveLight: '#cdd26a',
    legalMoveDark: '#aaa23a',
    lastMoveLight: '#cdd26a80',
    lastMoveDark: '#aaa23a80',
    checkLight: '#eb6140cc',
    checkDark: '#eb6140cc',

    // Text
    text: '#f5f5f0',
    textMuted: '#8899aa',
    textDim: '#556677',

    // Pieces
    whitePiece: '#fffef8',
    blackPiece: '#1a1008',
  },

  radii: { sm: 6, md: 12, lg: 18, xl: 28 },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
};

export const PIECE_CHARS: Record<string, string> = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

// Human-readable names for captured piece display
export const PIECE_NAMES: Record<string, string> = {
  p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King',
};
