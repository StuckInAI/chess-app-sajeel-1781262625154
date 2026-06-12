import { useState, useCallback } from 'react';
import type { GameMode, AIDifficulty, PieceColor } from '@/types';
import { useChessGame } from '@/hooks/useChessGame';
import ChessBoard from '@/components/ChessBoard';
import MoveHistory from '@/components/MoveHistory';
import CapturedPieces from '@/components/CapturedPieces';
import GameControls from '@/components/GameControls';
import GameStatusDisplay from '@/components/GameStatus';
import PromotionDialog from '@/components/PromotionDialog';

export default function GamePage() {
  const [gameMode, setGameMode] = useState<GameMode>('pvp');
  const [aiDifficulty, setAIDifficulty] = useState<AIDifficulty>('medium');
  const [aiColor, setAIColor] = useState<PieceColor>('black');
  const [flipped, setFlipped] = useState(false);

  const { gameState, isAIThinking, handleSquareClick, handlePromotion, resetGame } = useChessGame(
    gameMode,
    aiDifficulty,
    aiColor
  );

  const handleModeChange = useCallback((mode: GameMode) => {
    setGameMode(mode);
    resetGame();
  }, [resetGame]);

  const handleDifficultyChange = useCallback((difficulty: AIDifficulty) => {
    setAIDifficulty(difficulty);
    resetGame();
  }, [resetGame]);

  const handleAIColorChange = useCallback((color: PieceColor) => {
    setAIColor(color);
    resetGame();
  }, [resetGame]);

  const handleFlip = useCallback(() => {
    setFlipped(f => !f);
  }, []);

  const topColor: PieceColor = flipped ? 'white' : 'black';
  const bottomColor: PieceColor = flipped ? 'black' : 'white';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-4xl font-bold text-white tracking-tight">
          ♟ Chess
        </h1>
        <p className="text-gray-400 text-sm mt-1">Classic Chess — Two Players or vs AI</p>
      </div>

      {/* Main layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start justify-center w-full max-w-5xl">
        {/* Left panel */}
        <div className="flex flex-col gap-4 w-full lg:w-56">
          <GameStatusDisplay
            status={gameState.status}
            currentTurn={gameState.currentTurn}
            isAIThinking={isAIThinking}
            gameMode={gameMode}
            aiColor={aiColor}
          />

          {/* Top player (black by default) */}
          <div className="bg-gray-800/60 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-3 h-3 rounded-full bg-gray-900 border border-gray-500 inline-block" />
              <span className="text-gray-300 text-sm font-medium">
                {topColor === 'black' ? 'Black' : 'White'}
                {gameMode === 'ai' && aiColor === topColor && ' (AI)'}
              </span>
            </div>
            <CapturedPieces
              captured={gameState.capturedPieces[topColor]}
              color={topColor}
            />
          </div>

          <GameControls
            gameMode={gameMode}
            aiDifficulty={aiDifficulty}
            aiColor={aiColor}
            flipped={flipped}
            onReset={resetGame}
            onFlip={handleFlip}
            onModeChange={handleModeChange}
            onDifficultyChange={handleDifficultyChange}
            onAIColorChange={handleAIColorChange}
          />
        </div>

        {/* Board */}
        <div className="flex flex-col items-center gap-3">
          <ChessBoard
            gameState={gameState}
            onSquareClick={handleSquareClick}
            flipped={flipped}
          />
        </div>

        {/* Right panel */}
        <div className="flex flex-col gap-4 w-full lg:w-56">
          {/* Bottom player */}
          <div className="bg-gray-800/60 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-3 h-3 rounded-full bg-white inline-block" />
              <span className="text-gray-300 text-sm font-medium">
                {bottomColor === 'white' ? 'White' : 'Black'}
                {gameMode === 'ai' && aiColor === bottomColor && ' (AI)'}
              </span>
            </div>
            <CapturedPieces
              captured={gameState.capturedPieces[bottomColor]}
              color={bottomColor}
            />
          </div>

          <div className="flex-1" style={{ minHeight: '300px' }}>
            <MoveHistory moves={gameState.moveHistory} />
          </div>
        </div>
      </div>

      {/* Promotion dialog */}
      {gameState.promotionPending && (
        <PromotionDialog
          color={gameState.promotionPending.color}
          onSelect={handlePromotion}
        />
      )}
    </div>
  );
}
