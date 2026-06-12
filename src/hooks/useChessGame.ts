import { useState, useCallback, useEffect } from 'react';
import type { GameState, Square, PieceType, GameMode, AIDifficulty, PieceColor } from '@/types';
import {
  createInitialBoard,
  getLegalMoves,
  applyMove,
  getGameStatus,
  toAlgebraic,
  updateCastlingRights,
  squareEquals,
  isInCheck
} from '@/lib/chessEngine';
import { getAIMove } from '@/lib/aiEngine';

function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: 'white',
    selectedSquare: null,
    validMoves: [],
    moveHistory: [],
    capturedPieces: { white: [], black: [] },
    status: 'playing',
    enPassantTarget: null,
    castlingRights: {
      white: { kingSide: true, queenSide: true },
      black: { kingSide: true, queenSide: true }
    },
    lastMove: null,
    promotionPending: null
  };
}

export function useChessGame(gameMode: GameMode, aiDifficulty: AIDifficulty, aiColor: PieceColor) {
  const [gameState, setGameState] = useState<GameState>(createInitialState);
  const [isAIThinking, setIsAIThinking] = useState(false);

  const resetGame = useCallback(() => {
    setGameState(createInitialState());
    setIsAIThinking(false);
  }, []);

  const handleSquareClick = useCallback((square: Square) => {
    setGameState(prev => {
      if (prev.promotionPending) return prev;
      if (prev.status === 'checkmate' || prev.status === 'stalemate') return prev;

      const clickedPiece = prev.board[square.row][square.col];

      // If a square is selected and this is a valid move
      if (prev.selectedSquare) {
        const isValidMove = prev.validMoves.some(m => squareEquals(m, square));

        if (isValidMove) {
          // Execute the move
          const piece = prev.board[prev.selectedSquare.row][prev.selectedSquare.col];
          if (!piece) return prev;

          // Check for pawn promotion
          if (piece.type === 'pawn' && (square.row === 0 || square.row === 7)) {
            return {
              ...prev,
              promotionPending: { square, color: piece.color },
              selectedSquare: prev.selectedSquare,
              validMoves: prev.validMoves
            };
          }

          return executeMove(prev, prev.selectedSquare, square, null);
        }

        // Select a different piece of same color
        if (clickedPiece && clickedPiece.color === prev.currentTurn) {
          const moves = getLegalMoves(prev.board, square, prev.enPassantTarget, prev.castlingRights);
          return { ...prev, selectedSquare: square, validMoves: moves };
        }

        // Deselect
        return { ...prev, selectedSquare: null, validMoves: [] };
      }

      // Select a piece
      if (clickedPiece && clickedPiece.color === prev.currentTurn) {
        const moves = getLegalMoves(prev.board, square, prev.enPassantTarget, prev.castlingRights);
        return { ...prev, selectedSquare: square, validMoves: moves };
      }

      return prev;
    });
  }, []);

  const handlePromotion = useCallback((pieceType: PieceType) => {
    setGameState(prev => {
      if (!prev.promotionPending || !prev.selectedSquare) return prev;
      const result = executeMove(prev, prev.selectedSquare, prev.promotionPending.square, pieceType);
      return { ...result, promotionPending: null };
    });
  }, []);

  // AI move trigger
  useEffect(() => {
    if (gameMode !== 'ai') return;
    if (gameState.currentTurn !== aiColor) return;
    if (gameState.status === 'checkmate' || gameState.status === 'stalemate') return;
    if (isAIThinking) return;
    if (gameState.promotionPending) return;

    setIsAIThinking(true);
    const timer = setTimeout(() => {
      setGameState(prev => {
        const move = getAIMove(prev.board, aiColor, prev.castlingRights, aiDifficulty);
        if (!move) {
          setIsAIThinking(false);
          return prev;
        }
        const result = executeMove(prev, move.from, move.to, 'queen');
        setIsAIThinking(false);
        return result;
      });
    }, 400);

    return () => clearTimeout(timer);
  }, [gameState.currentTurn, gameState.status, gameMode, aiColor, aiDifficulty, isAIThinking, gameState.promotionPending]);

  return {
    gameState,
    isAIThinking,
    handleSquareClick,
    handlePromotion,
    resetGame
  };
}

function executeMove(prev: GameState, from: Square, to: Square, promotionType: PieceType | null): GameState {
  const piece = prev.board[from.row][from.col];
  if (!piece) return prev;

  const captured = prev.board[to.row][to.col];
  const isEnPassant = piece.type === 'pawn' && squareEquals(to, prev.enPassantTarget);
  const isCastle = piece.type === 'king' && Math.abs(to.col - from.col) === 2;

  const finalPromotion = promotionType && piece.type === 'pawn' && (to.row === 0 || to.row === 7) ? promotionType : null;

  const newBoard = applyMove(prev.board, from, to, prev.enPassantTarget, finalPromotion || 'queen');

  // Update en passant target
  let newEnPassant: Square | null = null;
  if (piece.type === 'pawn' && Math.abs(to.row - from.row) === 2) {
    newEnPassant = { row: (from.row + to.row) / 2, col: from.col };
  }

  const newCastlingRights = updateCastlingRights(prev.castlingRights, piece, from);

  const algebraic = toAlgebraic(from, to, piece, captured, isCastle, finalPromotion);

  const moveRecord = {
    from,
    to,
    piece,
    captured: isEnPassant ? { type: 'pawn' as PieceType, color: piece.color === 'white' ? 'black' as const : 'white' as const, id: '' } : captured,
    promotion: finalPromotion,
    isEnPassant,
    isCastle,
    algebraic
  };

  const nextTurn: PieceColor = prev.currentTurn === 'white' ? 'black' : 'white';
  const newStatus = getGameStatus(newBoard, nextTurn, newEnPassant, newCastlingRights);

  // Update captured pieces
  const newCaptured = {
    white: [...prev.capturedPieces.white],
    black: [...prev.capturedPieces.black]
  };
  if (moveRecord.captured) {
    const capColor = moveRecord.captured.color;
    newCaptured[capColor] = [...newCaptured[capColor], moveRecord.captured];
  }

  // Check indicator: if we gave check, update status
  let finalAlgebraic = algebraic;
  if (newStatus === 'check') finalAlgebraic += '+';
  if (newStatus === 'checkmate') finalAlgebraic += '#';

  const finalMoveRecord = { ...moveRecord, algebraic: finalAlgebraic };

  return {
    ...prev,
    board: newBoard,
    currentTurn: nextTurn,
    selectedSquare: null,
    validMoves: [],
    moveHistory: [...prev.moveHistory, finalMoveRecord],
    capturedPieces: newCaptured,
    status: newStatus,
    enPassantTarget: newEnPassant,
    castlingRights: newCastlingRights,
    lastMove: finalMoveRecord,
    promotionPending: null
  };
}
