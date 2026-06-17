import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';

export function StakingCalculator() {
  const [amount, setAmount] = useState(1000000);
  const [apy, setApy] = useState(8);
  const [years, setYears] = useState(1);

  const reward = amount * Math.pow(1 + apy / 100, years) - amount;
  const total = amount + reward;

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="border-b border-border px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Staking APY Calculator</h3>
        </div>
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <div>
          <label className="mb-2 block text-xs font-medium text-muted-foreground">XDC Amount</label>
          <input
            type="range"
            min="100000"
            max="10000000"
            step="100000"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="mt-1 text-sm font-medium">{amount.toLocaleString()} XDC</div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-muted-foreground">APY %</label>
            <input
              type="range"
              min="1"
              max="20"
              step="0.5"
              value={apy}
              onChange={(e) => setApy(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="mt-1 text-sm font-medium">{apy}%</div>
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium text-muted-foreground">Years</label>
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="mt-1 text-sm font-medium">{years} year{years > 1 ? 's' : ''}</div>
          </div>
        </div>

        <div className="rounded-lg bg-muted p-4">
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
            <span className="text-sm text-muted-foreground">Total Reward</span>
            <span className="text-lg font-semibold text-primary">+{reward.toLocaleString(undefined, { maximumFractionDigits: 0 })} XDC</span>
          </div>
          <div className="mt-1 flex flex-col justify-between gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center">
            <span>Total Value</span>
            <span>{total.toLocaleString(undefined, { maximumFractionDigits: 0 })} XDC</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StakingCalculator;
