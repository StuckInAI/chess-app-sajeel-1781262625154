export type PieceColor = 'white' | 'black';

export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';

export type Piece = {
  type: PieceType;
  color: PieceColor;
  id: string;
};

export type Square = {
  row: number;
  col: number;
};

export type BoardState = (Piece | null)[][];

export type MoveRecord = {
  from: Square;
  to: Square;
  piece: Piece;
  captured: Piece | null;
  promotion: PieceType | null;
  isEnPassant: boolean;
  isCastle: boolean;
  algebraic: string;
};

export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw';

export type GameState = {
  board: BoardState;
  currentTurn: PieceColor;
  selectedSquare: Square | null;
  validMoves: Square[];
  moveHistory: MoveRecord[];
  capturedPieces: { white: Piece[]; black: Piece[] };
  status: GameStatus;
  enPassantTarget: Square | null;
  castlingRights: {
    white: { kingSide: boolean; queenSide: boolean };
    black: { kingSide: boolean; queenSide: boolean };
  };
  lastMove: MoveRecord | null;
  promotionPending: { square: Square; color: PieceColor } | null;
};

export type GameMode = 'pvp' | 'ai';

export type AIDifficulty = 'easy' | 'medium' | 'hard';
