import type { BoardState, Piece, PieceColor, PieceType, Square, MoveRecord, GameState, GameStatus } from '@/types';

export function createInitialBoard(): BoardState {
  const board: BoardState = Array(8).fill(null).map(() => Array(8).fill(null));

  const backRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRank[col], color: 'black', id: `black-${backRank[col]}-${col}` };
    board[1][col] = { type: 'pawn', color: 'black', id: `black-pawn-${col}` };
    board[6][col] = { type: 'pawn', color: 'white', id: `white-pawn-${col}` };
    board[7][col] = { type: backRank[col], color: 'white', id: `white-${backRank[col]}-${col}` };
  }

  return board;
}

export function squareEquals(a: Square | null, b: Square | null): boolean {
  if (!a || !b) return false;
  return a.row === b.row && a.col === b.col;
}

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

export function getRawMoves(board: BoardState, square: Square, enPassantTarget: Square | null): Square[] {
  const piece = board[square.row][square.col];
  if (!piece) return [];

  const moves: Square[] = [];
  const { row, col } = square;
  const color = piece.color;
  const opponent = color === 'white' ? 'black' : 'white';

  const addIfValid = (r: number, c: number, mustCapture = false, cannotCapture = false) => {
    if (!inBounds(r, c)) return;
    const target = board[r][c];
    if (mustCapture && (!target || target.color !== opponent)) return;
    if (cannotCapture && target) return;
    if (target && target.color === color) return;
    moves.push({ row: r, col: c });
  };

  const addSliding = (rowDirs: number[], colDirs: number[]) => {
    for (let i = 0; i < rowDirs.length; i++) {
      let r = row + rowDirs[i];
      let c = col + colDirs[i];
      while (inBounds(r, c)) {
        const target = board[r][c];
        if (target) {
          if (target.color === opponent) moves.push({ row: r, col: c });
          break;
        }
        moves.push({ row: r, col: c });
        r += rowDirs[i];
        c += colDirs[i];
      }
    }
  };

  switch (piece.type) {
    case 'pawn': {
      const dir = color === 'white' ? -1 : 1;
      const startRow = color === 'white' ? 6 : 1;
      addIfValid(row + dir, col, false, true);
      if (row === startRow && !board[row + dir][col]) {
        addIfValid(row + 2 * dir, col, false, true);
      }
      addIfValid(row + dir, col - 1, true);
      addIfValid(row + dir, col + 1, true);
      // En passant
      if (enPassantTarget) {
        if (enPassantTarget.row === row + dir && (enPassantTarget.col === col - 1 || enPassantTarget.col === col + 1)) {
          moves.push({ row: enPassantTarget.row, col: enPassantTarget.col });
        }
      }
      break;
    }
    case 'knight': {
      const knightMoves = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (const [dr, dc] of knightMoves) addIfValid(row + dr, col + dc);
      break;
    }
    case 'bishop':
      addSliding([-1,-1,1,1], [-1,1,-1,1]);
      break;
    case 'rook':
      addSliding([-1,1,0,0], [0,0,-1,1]);
      break;
    case 'queen':
      addSliding([-1,1,0,0,-1,-1,1,1], [0,0,-1,1,-1,1,-1,1]);
      break;
    case 'king': {
      const kingMoves = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      for (const [dr, dc] of kingMoves) addIfValid(row + dr, col + dc);
      break;
    }
  }

  return moves;
}

export function isSquareAttacked(board: BoardState, square: Square, byColor: PieceColor): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.color !== byColor) continue;
      const moves = getRawMoves(board, { row: r, col: c }, null);
      if (moves.some(m => m.row === square.row && m.col === square.col)) return true;
    }
  }
  return false;
}

export function findKing(board: BoardState, color: PieceColor): Square | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'king' && piece.color === color) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

export function isInCheck(board: BoardState, color: PieceColor): boolean {
  const kingSquare = findKing(board, color);
  if (!kingSquare) return false;
  const opponent = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingSquare, opponent);
}

export function applyMove(
  board: BoardState,
  from: Square,
  to: Square,
  enPassantTarget: Square | null,
  promotionType: PieceType = 'queen'
): BoardState {
  const newBoard: BoardState = board.map(row => [...row]);
  const piece = newBoard[from.row][from.col];
  if (!piece) return newBoard;

  // En passant capture
  if (piece.type === 'pawn' && enPassantTarget && squareEquals(to, enPassantTarget)) {
    const captureRow = from.row;
    newBoard[captureRow][to.col] = null;
  }

  // Castling
  if (piece.type === 'king') {
    const colDiff = to.col - from.col;
    if (Math.abs(colDiff) === 2) {
      if (colDiff === 2) {
        // King side
        newBoard[from.row][5] = newBoard[from.row][7];
        newBoard[from.row][7] = null;
      } else {
        // Queen side
        newBoard[from.row][3] = newBoard[from.row][0];
        newBoard[from.row][0] = null;
      }
    }
  }

  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  // Pawn promotion
  if (piece.type === 'pawn' && (to.row === 0 || to.row === 7)) {
    newBoard[to.row][to.col] = { type: promotionType, color: piece.color, id: piece.id };
  }

  return newBoard;
}

export function getLegalMoves(
  board: BoardState,
  square: Square,
  enPassantTarget: Square | null,
  castlingRights: GameState['castlingRights']
): Square[] {
  const piece = board[square.row][square.col];
  if (!piece) return [];

  const raw = getRawMoves(board, square, enPassantTarget);
  const legal: Square[] = [];

  for (const move of raw) {
    const newBoard = applyMove(board, square, move, enPassantTarget);
    if (!isInCheck(newBoard, piece.color)) {
      legal.push(move);
    }
  }

  // Castling
  if (piece.type === 'king') {
    const color = piece.color;
    const row = color === 'white' ? 7 : 0;
    const opponent = color === 'white' ? 'black' : 'white';
    const rights = castlingRights[color];

    if (square.row === row && square.col === 4 && !isInCheck(board, color)) {
      // King side
      if (
        rights.kingSide &&
        !board[row][5] && !board[row][6] &&
        !isSquareAttacked(board, { row, col: 5 }, opponent) &&
        !isSquareAttacked(board, { row, col: 6 }, opponent)
      ) {
        legal.push({ row, col: 6 });
      }
      // Queen side
      if (
        rights.queenSide &&
        !board[row][3] && !board[row][2] && !board[row][1] &&
        !isSquareAttacked(board, { row, col: 3 }, opponent) &&
        !isSquareAttacked(board, { row, col: 2 }, opponent)
      ) {
        legal.push({ row, col: 2 });
      }
    }
  }

  return legal;
}

export function hasAnyLegalMoves(
  board: BoardState,
  color: PieceColor,
  enPassantTarget: Square | null,
  castlingRights: GameState['castlingRights']
): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const moves = getLegalMoves(board, { row: r, col: c }, enPassantTarget, castlingRights);
        if (moves.length > 0) return true;
      }
    }
  }
  return false;
}

export function getGameStatus(
  board: BoardState,
  currentTurn: PieceColor,
  enPassantTarget: Square | null,
  castlingRights: GameState['castlingRights']
): GameStatus {
  const hasLegal = hasAnyLegalMoves(board, currentTurn, enPassantTarget, castlingRights);
  const inCheck = isInCheck(board, currentTurn);

  if (!hasLegal) {
    return inCheck ? 'checkmate' : 'stalemate';
  }
  if (inCheck) return 'check';
  return 'playing';
}

export function toAlgebraic(from: Square, to: Square, piece: Piece, captured: Piece | null, isCastle: boolean, promotion: PieceType | null): string {
  const files = 'abcdefgh';
  const ranks = '87654321';

  if (isCastle) {
    return to.col === 6 ? 'O-O' : 'O-O-O';
  }

  let notation = '';
  if (piece.type !== 'pawn') {
    const symbols: Record<PieceType, string> = {
      king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', pawn: ''
    };
    notation += symbols[piece.type];
  }

  if (captured || (piece.type === 'pawn' && from.col !== to.col)) {
    if (piece.type === 'pawn') notation += files[from.col];
    notation += 'x';
  }

  notation += files[to.col] + ranks[to.row];

  if (promotion) {
    const symbols: Record<PieceType, string> = {
      king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', pawn: ''
    };
    notation += '=' + symbols[promotion];
  }

  return notation;
}

export function updateCastlingRights(
  rights: GameState['castlingRights'],
  piece: Piece,
  from: Square
): GameState['castlingRights'] {
  const newRights = {
    white: { ...rights.white },
    black: { ...rights.black }
  };

  if (piece.type === 'king') {
    newRights[piece.color].kingSide = false;
    newRights[piece.color].queenSide = false;
  }
  if (piece.type === 'rook') {
    if (piece.color === 'white') {
      if (from.row === 7 && from.col === 0) newRights.white.queenSide = false;
      if (from.row === 7 && from.col === 7) newRights.white.kingSide = false;
    } else {
      if (from.row === 0 && from.col === 0) newRights.black.queenSide = false;
      if (from.row === 0 && from.col === 7) newRights.black.kingSide = false;
    }
  }

  return newRights;
}
