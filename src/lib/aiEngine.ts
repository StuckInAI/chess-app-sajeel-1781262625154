import type { BoardState, PieceColor, PieceType, Square, GameState } from '@/types';
import { getLegalMoves, applyMove, isInCheck } from '@/lib/chessEngine';

const PIECE_VALUES: Record<PieceType, number> = {
  pawn: 100,
  knight: 320,
  bishop: 330,
  rook: 500,
  queen: 900,
  king: 20000
};

const PAWN_TABLE = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5,  5, 10, 25, 25, 10,  5,  5],
  [0,  0,  0, 20, 20,  0,  0,  0],
  [5, -5,-10,  0,  0,-10, -5,  5],
  [5, 10, 10,-20,-20, 10, 10,  5],
  [0,  0,  0,  0,  0,  0,  0,  0]
];

const KNIGHT_TABLE = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-30,  0, 10, 15, 15, 10,  0,-30],
  [-30,  5, 15, 20, 20, 15,  5,-30],
  [-30,  0, 15, 20, 20, 15,  0,-30],
  [-30,  5, 10, 15, 15, 10,  5,-30],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50]
];

const BISHOP_TABLE = [
  [-20,-10,-10,-10,-10,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5, 10, 10,  5,  0,-10],
  [-10,  5,  5, 10, 10,  5,  5,-10],
  [-10,  0, 10, 10, 10, 10,  0,-10],
  [-10, 10, 10, 10, 10, 10, 10,-10],
  [-10,  5,  0,  0,  0,  0,  5,-10],
  [-20,-10,-10,-10,-10,-10,-10,-20]
];

const ROOK_TABLE = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [5, 10, 10, 10, 10, 10, 10,  5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [0,  0,  0,  5,  5,  0,  0,  0]
];

const QUEEN_TABLE = [
  [-20,-10,-10, -5, -5,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5,  5,  5,  5,  0,-10],
  [-5,  0,  5,  5,  5,  5,  0, -5],
  [0,  0,  5,  5,  5,  5,  0, -5],
  [-10,  5,  5,  5,  5,  5,  0,-10],
  [-10,  0,  5,  0,  0,  0,  0,-10],
  [-20,-10,-10, -5, -5,-10,-10,-20]
];

const KING_MIDDLE_TABLE = [
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-20,-30,-30,-40,-40,-30,-30,-20],
  [-10,-20,-20,-20,-20,-20,-20,-10],
  [20, 20,  0,  0,  0,  0, 20, 20],
  [20, 30, 10,  0,  0, 10, 30, 20]
];

function getPieceTableValue(piece: { type: PieceType; color: PieceColor }, row: number, col: number): number {
  const r = piece.color === 'white' ? row : 7 - row;
  const c = col;
  switch (piece.type) {
    case 'pawn': return PAWN_TABLE[r][c];
    case 'knight': return KNIGHT_TABLE[r][c];
    case 'bishop': return BISHOP_TABLE[r][c];
    case 'rook': return ROOK_TABLE[r][c];
    case 'queen': return QUEEN_TABLE[r][c];
    case 'king': return KING_MIDDLE_TABLE[r][c];
    default: return 0;
  }
}

export function evaluateBoard(board: BoardState): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const value = PIECE_VALUES[piece.type] + getPieceTableValue(piece, r, c);
      score += piece.color === 'white' ? value : -value;
    }
  }
  return score;
}

type BestMove = { from: Square; to: Square; score: number };

function minimax(
  board: BoardState,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  castlingRights: GameState['castlingRights']
): number {
  if (depth === 0) return evaluateBoard(board);

  const color: PieceColor = isMaximizing ? 'white' : 'black';

  let hasMove = false;
  if (isMaximizing) {
    let maxScore = -Infinity;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (!piece || piece.color !== color) continue;
        const moves = getLegalMoves(board, { row: r, col: c }, null, castlingRights);
        for (const move of moves) {
          hasMove = true;
          const newBoard = applyMove(board, { row: r, col: c }, move, null);
          const score = minimax(newBoard, depth - 1, alpha, beta, false, castlingRights);
          maxScore = Math.max(maxScore, score);
          alpha = Math.max(alpha, score);
          if (beta <= alpha) break;
        }
        if (beta <= alpha) break;
      }
      if (beta <= alpha) break;
    }
    if (!hasMove) {
      return isInCheck(board, color) ? -99999 : 0;
    }
    return maxScore;
  } else {
    let minScore = Infinity;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (!piece || piece.color !== color) continue;
        const moves = getLegalMoves(board, { row: r, col: c }, null, castlingRights);
        for (const move of moves) {
          hasMove = true;
          const newBoard = applyMove(board, { row: r, col: c }, move, null);
          const score = minimax(newBoard, depth - 1, alpha, beta, true, castlingRights);
          minScore = Math.min(minScore, score);
          beta = Math.min(beta, score);
          if (beta <= alpha) break;
        }
        if (beta <= alpha) break;
      }
      if (beta <= alpha) break;
    }
    if (!hasMove) {
      return isInCheck(board, color) ? 99999 : 0;
    }
    return minScore;
  }
}

export function getAIMove(
  board: BoardState,
  color: PieceColor,
  castlingRights: GameState['castlingRights'],
  difficulty: 'easy' | 'medium' | 'hard'
): BestMove | null {
  const depth = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;
  const isMaximizing = color === 'white';
  let bestMove: BestMove | null = null;
  let bestScore = isMaximizing ? -Infinity : Infinity;

  const allMoves: { from: Square; to: Square }[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== color) continue;
      const moves = getLegalMoves(board, { row: r, col: c }, null, castlingRights);
      for (const move of moves) {
        allMoves.push({ from: { row: r, col: c }, to: move });
      }
    }
  }

  if (difficulty === 'easy') {
    // Add some randomness for easy mode
    const shuffled = [...allMoves].sort(() => Math.random() - 0.5);
    const candidates = shuffled.slice(0, Math.ceil(shuffled.length * 0.5));
    for (const { from, to } of candidates) {
      const newBoard = applyMove(board, from, to, null);
      const score = evaluateBoard(newBoard);
      if (isMaximizing ? score > bestScore : score < bestScore) {
        bestScore = score;
        bestMove = { from, to, score };
      }
    }
    if (!bestMove && allMoves.length > 0) {
      const m = allMoves[Math.floor(Math.random() * allMoves.length)];
      bestMove = { from: m.from, to: m.to, score: 0 };
    }
  } else {
    for (const { from, to } of allMoves) {
      const newBoard = applyMove(board, from, to, null);
      const score = minimax(newBoard, depth - 1, -Infinity, Infinity, !isMaximizing, castlingRights);
      if (isMaximizing ? score > bestScore : score < bestScore) {
        bestScore = score;
        bestMove = { from, to, score };
      }
    }
  }

  return bestMove;
}
