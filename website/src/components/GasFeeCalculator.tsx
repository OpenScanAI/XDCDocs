import React, { useState, useCallback } from 'react';
import { Fuel, TrendingDown, Info } from 'lucide-react';

const CHAINS = [
  { name: 'XDC Network', color: '#1e90ff', avgGasPrice: 0.00025, symbol: 'XDC', usdPerToken: 0.08 },
  { name: 'Ethereum', color: '#627EEA', avgGasPrice: 0.0025, symbol: 'ETH', usdPerToken: 3800 },
  { name: 'BNB Chain', color: '#F3BA2F', avgGasPrice: 0.0005, symbol: 'BNB', usdPerToken: 620 },
  { name: 'Polygon', color: '#8247E5', avgGasPrice: 0.0003, symbol: 'MATIC', usdPerToken: 0.65 },
];

const TX_TYPES = [
  { label: 'Token Transfer (ERC-20)', gasLimit: 65000 },
  { label: 'ETH/XDC Transfer', gasLimit: 21000 },
  { label: 'NFT Mint', gasLimit: 150000 },
  { label: 'Swap (DEX)', gasLimit: 180000 },
  { label: 'Smart Contract Deploy', gasLimit: 800000 },
  { label: 'Custom', gasLimit: 0 },
];

export function GasFeeCalculator() {
  const [txTypeIdx, setTxTypeIdx] = useState(0);
  const [customGas, setCustomGas] = useState(100000);

  const selectedType = TX_TYPES[txTypeIdx];
  const gasLimit = selectedType.gasLimit > 0 ? selectedType.gasLimit : customGas;

  const computeFeeUSD = useCallback((chain: typeof CHAINS[0]) => {
    const feeInToken = gasLimit * chain.avgGasPrice * 1e-9 * 1e9; // gwei → token simplified
    const usd = (gasLimit * chain.avgGasPrice) * chain.usdPerToken;
    return { feeToken: (gasLimit * chain.avgGasPrice).toFixed(6), usd: usd < 0.01 ? '< $0.01' : `$${usd.toFixed(4)}` };
  }, [gasLimit]);

  const xdcFee = computeFeeUSD(CHAINS[0]);
  const xdcUSD = parseFloat((gasLimit * CHAINS[0].avgGasPrice * CHAINS[0].usdPerToken).toFixed(6));
  const maxSaving = parseFloat((gasLimit * CHAINS[1].avgGasPrice * CHAINS[1].usdPerToken).toFixed(4));
  const savingPct = maxSaving > 0 ? Math.round((1 - xdcUSD / maxSaving) * 100) : 0;

  return (
    <div className="not-prose my-8 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_4px_24px_-4px_rgba(0,0,0,0.08)] dark:border-white/[0.08] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.4)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-5 py-3.5 dark:border-white/[0.07]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Fuel className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Gas Fee Calculator</h3>
            <p className="text-[11px] text-muted-foreground">Compare XDC fees vs. other chains</p>
          </div>
        </div>
        <span className="rounded-full border border-primary/20 bg-primary/8 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
          Interactive
        </span>
      </div>

      <div className="p-5 space-y-5">
        {/* Transaction type selector */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Transaction Type</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TX_TYPES.map((type, i) => (
              <button
                key={type.label}
                onClick={() => setTxTypeIdx(i)}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-all duration-150 ${
                  txTypeIdx === i
                    ? 'border-primary/40 bg-primary/8 text-primary'
                    : 'border-border/60 text-muted-foreground hover:border-primary/25 hover:text-foreground dark:border-white/[0.08]'
                }`}
              >
                {type.label}
                {type.gasLimit > 0 && (
                  <span className="mt-0.5 block text-[10px] opacity-60">{type.gasLimit.toLocaleString()} gas</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Custom gas limit */}
        {selectedType.gasLimit === 0 && (
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Custom Gas Limit: <span className="font-bold text-foreground">{customGas.toLocaleString()}</span>
            </label>
            <input
              type="range"
              min={21000}
              max={2000000}
              step={1000}
              value={customGas}
              onChange={e => setCustomGas(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        )}

        {/* Chain comparison bars */}
        <div>
          <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cost Comparison</label>
          <div className="space-y-3">
            {CHAINS.map((chain) => {
              const fee = computeFeeUSD(chain);
              const usdVal = parseFloat((gasLimit * chain.avgGasPrice * chain.usdPerToken).toFixed(6));
              const pct = maxSaving > 0 ? Math.min(100, (usdVal / maxSaving) * 100) : 0;
              return (
                <div key={chain.name}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground">{chain.name}</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs font-semibold" style={{ color: chain.color }}>{fee.feeToken} {chain.symbol}</span>
                      <span className="text-[10px] text-muted-foreground">· {fee.usd}</span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: chain.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary: XDC savings */}
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <TrendingDown className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              XDC costs <span className="text-emerald-500">{savingPct}% less</span> than Ethereum
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              XDC fee: <strong>{xdcFee.feeToken} XDC ({xdcFee.usd})</strong> · For {gasLimit.toLocaleString()} gas units
            </p>
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Info className="h-3 w-3 shrink-0" />
          Estimates use typical gas prices. Actual fees vary with network conditions.
        </p>
      </div>
    </div>
  );
}

export default GasFeeCalculator;
