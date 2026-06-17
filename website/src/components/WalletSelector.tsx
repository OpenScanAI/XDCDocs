import React, { useState } from 'react';
import { Wallet, ArrowRight, CheckCircle2 } from 'lucide-react';

const wallets = [
  { name: 'XDCPay', type: 'Browser Extension', recommended: true },
  { name: 'MetaMask', type: 'Multi-chain Wallet' },
  { name: 'Ledger', type: 'Hardware Wallet' },
  { name: 'Trust Wallet', type: 'Mobile Wallet' },
];

export function WalletSelector() {
  const [selected, setSelected] = useState(wallets[0].name);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Choose a Wallet</h3>
        </div>
      </div>
      <div className="divide-y divide-border">
        {wallets.map((wallet) => (
          <button
            key={wallet.name}
            onClick={() => setSelected(wallet.name)}
            className={`flex w-full items-center justify-between px-5 py-3 text-left transition-colors hover:bg-muted ${
              selected === wallet.name ? 'bg-primary/5' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  selected === wallet.name ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                }`}
              >
                {wallet.name[0]}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{wallet.name}</span>
                  {wallet.recommended && (
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-500">
                      Recommended
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">{wallet.type}</div>
              </div>
            </div>
            {selected === wallet.name ? (
              <CheckCircle2 className="h-4 w-4 text-primary" />
            ) : (
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default WalletSelector;
