import React, { useState, useEffect, useRef } from 'react';

interface Block {
  number: number;
  txs: number;
  size: number;
  time: string;
}

export function BlockVisualizer() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const base = 76543210;
    const initial: Block[] = Array.from({ length: 5 }, (_, i) => ({
      number: base - (4 - i),
      txs: Math.floor(Math.random() * 80) + 20,
      size: Math.floor(Math.random() * 30000) + 10000,
      time: `${4 - i}s ago`,
    }));
    setBlocks(initial);

    intervalRef.current = setInterval(() => {
      setBlocks((prev) => {
        const next = [...prev];
        next.shift();
        const last = next[next.length - 1].number;
        next.push({
          number: last + 1,
          txs: Math.floor(Math.random() * 80) + 20,
          size: Math.floor(Math.random() * 30000) + 10000,
          time: 'just now',
        });
        return next.map((b, i) => ({ ...b, time: i === next.length - 1 ? 'just now' : `${(next.length - 1 - i) * 2}s ago` }));
      });
    }, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <h3 className="text-sm font-semibold">Live Blocks</h3>
          </div>
          <span className="text-xs text-muted-foreground">~2s block time</span>
        </div>
      </div>
      <div className="divide-y divide-border">
        {blocks.map((block, index) => (
          <div
            key={block.number}
            className={`flex items-center justify-between px-5 py-3 transition-colors ${
              index === blocks.length - 1 ? 'bg-primary/5' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-xs font-semibold">
                #{block.number.toString().slice(-4)}
              </div>
              <div>
                <div className="text-sm font-medium">Block {block.number.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">{block.txs} txs · {(block.size / 1024).toFixed(1)} KB</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground">{block.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BlockVisualizer;
