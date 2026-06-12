import { RotateCcw, RefreshCw, FlipVertical } from 'lucide-react';
import type { GameMode, AIDifficulty, PieceColor } from '@/types';

type GameControlsProps = {
  gameMode: GameMode;
  aiDifficulty: AIDifficulty;
  aiColor: PieceColor;
  flipped: boolean;
  onReset: () => void;
  onFlip: () => void;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: AIDifficulty) => void;
  onAIColorChange: (color: PieceColor) => void;
};

export default function GameControls({
  gameMode,
  aiDifficulty,
  aiColor,
  flipped,
  onReset,
  onFlip,
  onModeChange,
  onDifficultyChange,
  onAIColorChange
}: GameControlsProps) {
  return (
    <div className="bg-gray-800/80 rounded-xl p-4 space-y-4">
      <div>
        <label className="text-gray-400 text-xs uppercase tracking-wider block mb-2">Game Mode</label>
        <div className="flex gap-2">
          <button
            onClick={() => onModeChange('pvp')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              gameMode === 'pvp'
                ? 'bg-amber-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            2 Players
          </button>
          <button
            onClick={() => onModeChange('ai')}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              gameMode === 'ai'
                ? 'bg-amber-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            vs AI
          </button>
        </div>
      </div>

      {gameMode === 'ai' && (
        <>
          <div>
            <label className="text-gray-400 text-xs uppercase tracking-wider block mb-2">Difficulty</label>
            <div className="flex gap-2">
              {(['easy', 'medium', 'hard'] as AIDifficulty[]).map(d => (
                <button
                  key={d}
                  onClick={() => onDifficultyChange(d)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                    aiDifficulty === d
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-xs uppercase tracking-wider block mb-2">You Play As</label>
            <div className="flex gap-2">
              <button
                onClick={() => onAIColorChange('black')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                  aiColor === 'black'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                ♔ White
              </button>
              <button
                onClick={() => onAIColorChange('white')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                  aiColor === 'white'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                ♚ Black
              </button>
            </div>
          </div>
        </>
      )}

      <div className="flex gap-2 pt-2">
        <button
          onClick={onReset}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg text-sm font-medium transition-colors"
        >
          <RefreshCw size={14} />
          New Game
        </button>
        <button
          onClick={onFlip}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg text-sm font-medium transition-colors"
        >
          <FlipVertical size={14} />
          Flip Board
        </button>
      </div>
    </div>
  );
}
