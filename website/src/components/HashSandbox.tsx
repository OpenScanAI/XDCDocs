import React, { useState } from 'react';
import { Hash, Copy, Check } from 'lucide-react';

export function HashSandbox() {
  const [input, setInput] = useState('Hello XDC Network');
  const [copied, setCopied] = useState(false);

  const generateHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(64, '0');
  };

  const hash = generateHash(input);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Hash Sandbox</h3>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <div>
          <label className="mb-2 block text-xs font-medium text-muted-foreground">Input Data</label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="rounded-lg bg-muted p-3">
          <div className="flex items-center justify-between gap-2">
            <code className="break-all text-xs text-primary">{hash}</code>
            <button
              onClick={handleCopy}
              className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:bg-background hover:text-primary"
              title="Copy hash"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Type anything to see how data transforms into a fixed-length hash.</p>
      </div>
    </div>
  );
}

export default HashSandbox;
