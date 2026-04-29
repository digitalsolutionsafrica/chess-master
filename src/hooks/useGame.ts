import { useState, useEffect, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import { getBestMove, type Difficulty } from '../engine/ai';

export type { Difficulty };
export type PlayerColor = 'w' | 'b';
export type GameStatus = 'idle' | 'playing' | 'check' | 'checkmate' | 'draw' | 'stalemate' | 'timeout';

export interface CapturedPieces {
  w: string[];
  b: string[];
}

export interface GameState {
  board: ReturnType<Chess['board']>;
  turn: 'w' | 'b';
  selectedSquare: string | null;
  legalMoves: string[];
  lastMove: { from: string; to: string } | null;
  status: GameStatus;
  history: string[];
  isThinking: boolean;
  captured: CapturedPieces;
  whiteTime: number;
  blackTime: number;
  moveCount: number;
}

function getStatus(chess: Chess): GameStatus {
  if (chess.isCheckmate()) return 'checkmate';
  if (chess.isStalemate()) return 'stalemate';
  if (chess.isDraw()) return 'draw';
  if (chess.inCheck()) return 'check';
  return 'playing';
}

function isOver(status: GameStatus) {
  return ['checkmate', 'draw', 'stalemate', 'timeout'].includes(status);
}

function makeInitialState(playerColor: PlayerColor, timeLimit: number): GameState {
  const chess = new Chess();
  return {
    board: chess.board(),
    turn: 'w',
    selectedSquare: null,
    legalMoves: [],
    lastMove: null,
    status: 'playing',
    history: [],
    isThinking: playerColor === 'b',
    captured: { w: [], b: [] },
    whiteTime: timeLimit,
    blackTime: timeLimit,
    moveCount: 0,
  };
}

export function useGame(difficulty: Difficulty, playerColor: PlayerColor, timeLimit: number) {
  const chess = useRef(new Chess());
  const [state, setState] = useState<GameState>(() =>
    makeInitialState(playerColor, timeLimit),
  );
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const syncState = useCallback(
    (updates: Partial<GameState> = {}) => {
      const c = chess.current;
      setState(prev => ({
        ...prev,
        board: c.board(),
        turn: c.turn(),
        history: c.history(),
        status: getStatus(c),
        moveCount: c.history().length,
        ...updates,
      }));
    },
    [],
  );

  // ── Timer ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isOver(state.status)) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setState(prev => {
        if (isOver(prev.status)) return prev;
        const key = prev.turn === 'w' ? 'whiteTime' : 'blackTime';
        const newTime = prev[key] - 1;
        if (newTime <= 0) {
          if (timerRef.current) clearInterval(timerRef.current!);
          return { ...prev, [key]: 0, status: 'timeout' as GameStatus };
        }
        return { ...prev, [key]: newTime };
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current!); };
  }, [state.status, state.turn]);

  // ── AI move ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!state.isThinking) return;
    const c = chess.current;

    const tid = setTimeout(() => {
      const move = getBestMove(c, difficulty);
      if (!move) {
        syncState({ isThinking: false });
        return;
      }
      const result = c.move(move);
      if (!result) {
        syncState({ isThinking: false });
        return;
      }

      const captured = { ...state.captured };
      if (result.captured) {
        const loser = result.color === 'w' ? 'b' : 'w';
        captured[loser] = [...captured[loser], result.captured];
      }

      const newStatus = getStatus(c);
      syncState({
        lastMove: { from: result.from, to: result.to },
        isThinking: false,
        selectedSquare: null,
        legalMoves: [],
        captured,
        status: newStatus,
      });
    }, 250);

    return () => clearTimeout(tid);
  }, [state.isThinking, difficulty]);

  // ── Player move ───────────────────────────────────────────────────────
  const onSquarePress = useCallback(
    (square: string) => {
      const c = chess.current;
      if (c.turn() !== playerColor) return;
      if (state.isThinking || isOver(state.status)) return;

      const { selectedSquare, legalMoves } = state;

      if (selectedSquare && legalMoves.includes(square)) {
        const fromPiece = c.get(selectedSquare as any);
        const isPromotion =
          fromPiece?.type === 'p' &&
          ((playerColor === 'w' && square[1] === '8') ||
            (playerColor === 'b' && square[1] === '1'));

        try {
          const result = c.move({
            from: selectedSquare,
            to: square,
            promotion: isPromotion ? 'q' : undefined,
          });

          if (result) {
            const captured = { ...state.captured };
            if (result.captured) {
              const loser = result.color === 'w' ? 'b' : 'w';
              captured[loser] = [...captured[loser], result.captured];
            }
            const newStatus = getStatus(c);
            syncState({
              lastMove: { from: selectedSquare, to: square },
              selectedSquare: null,
              legalMoves: [],
              isThinking: !isOver(newStatus),
              captured,
              status: newStatus,
            });
            return;
          }
        } catch {
          // invalid move — fall through to reselect
        }
      }

      const piece = c.get(square as any);
      if (piece && piece.color === playerColor) {
        const moves = (c.moves({ square: square as any, verbose: true }) as any[]).map(
          (m: any) => m.to,
        );
        setState(prev => ({ ...prev, selectedSquare: square, legalMoves: moves }));
      } else {
        setState(prev => ({ ...prev, selectedSquare: null, legalMoves: [] }));
      }
    },
    [state, playerColor, syncState],
  );

  const reset = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    chess.current = new Chess();
    setState(makeInitialState(playerColor, timeLimit));
  }, [playerColor, timeLimit]);

  const undo = useCallback(() => {
    const c = chess.current;
    // Undo both player move and AI move
    c.undo();
    c.undo();
    syncState({ selectedSquare: null, legalMoves: [], isThinking: false, lastMove: null });
  }, [syncState]);

  return { state, onSquarePress, reset, undo };
}
