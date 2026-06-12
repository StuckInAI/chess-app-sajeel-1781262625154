import type { Piece, PieceColor } from '@/types';
import { getPieceSymbol } from '@/lib/pieceSymbols';

type CapturedPiecesProps = {
  captured: Piece[];
  color: PieceColor;
};

const PIECE_ORDER = ['queen', 'rook', 'bishop', 'knight', 'pawn'];
const PIECE_VALUES: Record<string, number> = {
  queen: 9, rook: 5, bishop: 3, knight: 3, pawn: 1
};

export default function CapturedPieces({ captured, color }: CapturedPiecesProps) {
  const sorted = [...captured].sort((a, b) =>
    PIECE_ORDER.indexOf(a.type) - PIECE_ORDER.indexOf(b.type)
  );

  const totalValue = captured.reduce((sum, p) => sum + (PIECE_VALUES[p.type] || 0), 0);

  return (
    <div className="flex items-center gap-1 min-h-8 flex-wrap">
      {sorted.map((piece, i) => (
        <span
          key={i}
          className="text-xl leading-none"
          style={{
            color: color === 'white' ? 'white' : '#1a1a1a',
            textShadow: color === 'white'
              ? '0 1px 3px rgba(0,0,0,0.9)'
              : '0 1px 2px rgba(200,200,200,0.5)'
          }}
        >
          {getPieceSymbol(piece.type, piece.color)}
        </span>
      ))}
      {totalValue > 0 && (
        <span className="text-gray-400 text-xs ml-1">+{totalValue}</span>
      )}
    </div>
  );
}
