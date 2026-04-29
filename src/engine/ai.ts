import { Chess } from 'chess.js';

type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000,
};

// Positional tables — white perspective, rank 8→1, file a→h
const TABLES: Record<PieceType, readonly number[]> = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0,
  ],
  n: [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50,
  ],
  b: [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20,
  ],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0,
  ],
  q: [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20,
  ],
  k: [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20,
  ],
};

function tableIndex(square: string, isWhite: boolean): number {
  const file = square.charCodeAt(0) - 97; // a=0
  const rank = parseInt(square[1]) - 1;   // 1=0
  return isWhite ? (7 - rank) * 8 + file : rank * 8 + (7 - file);
}

function evaluate(chess: Chess): number {
  if (chess.isCheckmate()) return chess.turn() === 'w' ? -99999 : 99999;
  if (chess.isDraw()) return 0;

  let score = 0;
  const board = chess.board();

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = board[r][f];
      if (!sq) continue;
      const isWhite = sq.color === 'w';
      const fileChar = String.fromCharCode(97 + f);
      const rankChar = String(8 - r);
      const square = fileChar + rankChar;
      const val =
        PIECE_VALUES[sq.type as PieceType] +
        TABLES[sq.type as PieceType][tableIndex(square, isWhite)];
      score += isWhite ? val : -val;
    }
  }
  return score;
}

// Move ordering: captures and checks first for better pruning
function orderMoves(chess: Chess): ReturnType<Chess['moves']> {
  const moves = chess.moves({ verbose: true }) as any[];
  return moves.sort((a, b) => {
    const aScore = (a.captured ? PIECE_VALUES[a.captured as PieceType] ?? 0 : 0);
    const bScore = (b.captured ? PIECE_VALUES[b.captured as PieceType] ?? 0 : 0);
    return bScore - aScore;
  });
}

function alphaBeta(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
): number {
  if (depth === 0 || chess.isGameOver()) return evaluate(chess);

  const moves = orderMoves(chess);

  if (maximizing) {
    let best = -Infinity;
    for (const move of moves) {
      chess.move(move);
      best = Math.max(best, alphaBeta(chess, depth - 1, alpha, beta, false));
      chess.undo();
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      chess.move(move);
      best = Math.min(best, alphaBeta(chess, depth - 1, alpha, beta, true));
      chess.undo();
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

const DEPTH: Record<Difficulty, number> = {
  beginner: 1,
  intermediate: 3,
  advanced: 4,
};

const RANDOM_RATE: Record<Difficulty, number> = {
  beginner: 0.45,
  intermediate: 0.1,
  advanced: 0,
};

export function getBestMove(chess: Chess, difficulty: Difficulty) {
  const moves = chess.moves({ verbose: true }) as any[];
  if (!moves.length) return null;

  if (Math.random() < RANDOM_RATE[difficulty]) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const depth = DEPTH[difficulty];
  const isMaximizing = chess.turn() === 'w';

  // Shuffle for variety at equal evaluations
  const shuffled = [...moves].sort(() => Math.random() - 0.5);

  let bestMove = shuffled[0];
  let bestVal = isMaximizing ? -Infinity : Infinity;

  for (const move of shuffled) {
    chess.move(move);
    const val = alphaBeta(chess, depth - 1, -Infinity, Infinity, !isMaximizing);
    chess.undo();

    if (isMaximizing ? val > bestVal : val < bestVal) {
      bestVal = val;
      bestMove = move;
    }
  }

  return bestMove;
}
