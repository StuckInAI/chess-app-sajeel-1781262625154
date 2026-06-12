import clsx from 'clsx';
import type { GameState, Square, Piece } from '@/types';
import { getPieceSymbol } from '@/lib/pieceSymbols';
import { squareEquals, isInCheck } from '@/lib/chessEngine';

type ChessBoardProps = {
  gameState: GameState;
  onSquareClick: (square: Square) => void;
  flipped: boolean;
};

export default function ChessBoard({ gameState, onSquareClick, flipped }: ChessBoardProps) {
  const { board, selectedSquare, validMoves, lastMove, currentTurn } = gameState;

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  const displayRows = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const displayCols = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  const whiteInCheck = isInCheck(board, 'white');
  const blackInCheck = isInCheck(board, 'black');

  const kingInCheckSquare = whiteInCheck
    ? findKingSquare(board, 'white')
    : blackInCheck
    ? findKingSquare(board, 'black')
    : null;

  return (
    <div className="relative inline-block shadow-2xl rounded-sm overflow-hidden border-2 border-amber-900">
      <div className="grid grid-cols-8" style={{ width: 'min(80vw, 560px)', height: 'min(80vw, 560px)' }}>
        {displayRows.map(row =>
          displayCols.map(col => {
            const piece = board[row][col];
            const isLight = (row + col) % 2 === 0;
            const isSelected = squareEquals(selectedSquare, { row, col });
            const isValidMove = validMoves.some(m => squareEquals(m, { row, col }));
            const isCapture = isValidMove && !!piece;
            const isLastMoveSquare =
              (lastMove && (squareEquals(lastMove.from, { row, col }) || squareEquals(lastMove.to, { row, col }))) || false;
            const isInCheckSquare = squareEquals(kingInCheckSquare, { row, col });

            const squareClasses = clsx(
              'board-square',
              isLight ? 'light' : 'dark',
              isSelected && 'selected',
              isValidMove && !isCapture && 'valid-move',
              isCapture && 'valid-capture',
              isInCheckSquare && 'in-check',
              !isSelected && !isInCheckSquare && isLastMoveSquare && 'last-move'
            );

            const fileLabel = col === (flipped ? 7 : 0) ? ranks[row] : null;
            const rankLabel = row === (flipped ? 0 : 7) ? files[col] : null;

            return (
              <div
                key={`${row}-${col}`}
                className={squareClasses}
                onClick={() => onSquareClick({ row, col })}
              >
                {fileLabel && (
                  <span className={clsx(
                    'absolute top-0.5 left-1 text-xs font-bold opacity-70 select-none',
                    isLight ? 'text-amber-800' : 'text-amber-200'
                  )}>
                    {fileLabel}
                  </span>
                )}
                {rankLabel && (
                  <span className={clsx(
                    'absolute bottom-0.5 right-1 text-xs font-bold opacity-70 select-none',
                    isLight ? 'text-amber-800' : 'text-amber-200'
                  )}>
                    {rankLabel}
                  </span>
                )}
                {piece && (
                  <span
                    className={clsx(
                      'chess-piece',
                      piece.color === 'white' ? 'text-white' : 'text-gray-900'
                    )}
                    style={{ textShadow: piece.color === 'white' ? '0 1px 3px rgba(0,0,0,0.8), 0 0 6px rgba(0,0,0,0.5)' : '0 1px 3px rgba(255,255,255,0.3)' }}
                  >
                    {getPieceSymbol(piece.type, piece.color)}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function findKingSquare(board: any[][], color: string): Square | null {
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
