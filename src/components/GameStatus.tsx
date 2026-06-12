import type { GameStatus, PieceColor } from '@/types';

type GameStatusProps = {
  status: GameStatus;
  currentTurn: PieceColor;
  isAIThinking: boolean;
  gameMode: string;
  aiColor: PieceColor;
};

export default function GameStatusDisplay({ status, currentTurn, isAIThinking, gameMode, aiColor }: GameStatusProps) {
  const isGameOver = status === 'checkmate' || status === 'stalemate';

  const getStatusText = () => {
    if (status === 'checkmate') {
      const winner = currentTurn === 'white' ? 'Black' : 'White';
      return `${winner} wins by checkmate!`;
    }
    if (status === 'stalemate') return 'Draw by stalemate!';
    if (isAIThinking) return 'AI is thinking...';
    if (status === 'check') return `${currentTurn === 'white' ? 'White' : 'Black'} is in check!`;
    return `${currentTurn === 'white' ? 'White' : 'Black'}'s turn`;
  };

  const getStatusColor = () => {
    if (status === 'checkmate') return 'text-red-400';
    if (status === 'stalemate') return 'text-yellow-400';
    if (status === 'check') return 'text-orange-400';
    if (isAIThinking) return 'text-blue-400';
    return currentTurn === 'white' ? 'text-white' : 'text-gray-300';
  };

  return (
    <div className={`rounded-xl px-4 py-3 text-center font-semibold text-sm ${
      isGameOver ? 'bg-gray-700/80 border border-gray-500' : 'bg-gray-800/60'
    }`}>
      <div className="flex items-center justify-center gap-2">
        {!isGameOver && (
          <span className={`w-3 h-3 rounded-full inline-block ${
            currentTurn === 'white' ? 'bg-white' : 'bg-gray-900 border border-gray-500'
          }`} />
        )}
        {isGameOver && <span className="text-lg">🏆</span>}
        <span className={getStatusColor()}>{getStatusText()}</span>
      </div>
    </div>
  );
}
