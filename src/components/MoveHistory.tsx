import { useEffect, useRef } from 'react';
import type { MoveRecord } from '@/types';

type MoveHistoryProps = {
  moves: MoveRecord[];
};

export default function MoveHistory({ moves }: MoveHistoryProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [moves.length]);

  const movePairs: { white?: MoveRecord; black?: MoveRecord }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({ white: moves[i], black: moves[i + 1] });
  }

  return (
    <div className="bg-gray-800/80 rounded-xl p-4 flex flex-col h-full">
      <h3 className="text-gray-300 text-sm font-semibold uppercase tracking-wider mb-3">Move History</h3>
      <div className="overflow-y-auto flex-1 space-y-0.5">
        {movePairs.length === 0 && (
          <p className="text-gray-500 text-sm italic">No moves yet</p>
        )}
        {movePairs.map((pair, idx) => (
          <div key={idx} className="flex items-center gap-1 text-sm">
            <span className="text-gray-500 w-7 text-right shrink-0">{idx + 1}.</span>
            <span className="w-16 px-2 py-0.5 text-white font-mono hover:bg-gray-700 rounded cursor-default">
              {pair.white?.algebraic || ''}
            </span>
            <span className="w-16 px-2 py-0.5 text-gray-300 font-mono hover:bg-gray-700 rounded cursor-default">
              {pair.black?.algebraic || ''}
            </span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}
