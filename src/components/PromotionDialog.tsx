import type { PieceColor, PieceType } from '@/types';
import { getPieceSymbol } from '@/lib/pieceSymbols';

type PromotionDialogProps = {
  color: PieceColor;
  onSelect: (piece: PieceType) => void;
};

export default function PromotionDialog({ color, onSelect }: PromotionDialogProps) {
  const options: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-600">
        <h2 className="text-white text-xl font-bold text-center mb-6">Choose Promotion Piece</h2>
        <div className="flex gap-4">
          {options.map(type => (
            <button
              key={type}
              onClick={() => onSelect(type)}
              className="w-20 h-20 bg-gray-700 hover:bg-amber-600 rounded-xl flex flex-col items-center justify-center transition-colors border-2 border-gray-500 hover:border-amber-400 group"
            >
              <span
                className="text-5xl leading-none"
                style={{
                  color: color === 'white' ? 'white' : '#1a1a1a',
                  textShadow: color === 'white'
                    ? '0 1px 3px rgba(0,0,0,0.9)'
                    : '0 1px 2px rgba(255,255,255,0.2)'
                }}
              >
                {getPieceSymbol(type, color)}
              </span>
              <span className="text-xs text-gray-300 mt-1 capitalize">{type}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
