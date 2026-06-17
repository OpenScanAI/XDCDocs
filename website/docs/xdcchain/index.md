---
hide:
- toc
hide_title: true
title: XDC Chain
---

import xdcNetImage from './img/xdc-net.png';

<DocsHero
  title="XDC Chain"
  description="Enterprise-grade hybrid blockchain with high throughput, low fees, and military-grade security for global trade and finance."
  badge="Network"
  visual="globe"
  image={xdcNetImage}
  imageAlt="XDC Chain decentralized network topology"
/>

<div className="grid gap-6 lg:grid-cols-2">
  <div className="rounded-2xl border border-border bg-background p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-foreground">Network Status</h2>
        <p className="text-sm text-muted-foreground">Live metrics across the XDC Network.</p>
      </div>
    </div>
    <NetworkStatusWidget />
  </div>

  <div className="rounded-2xl border border-border bg-background p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-foreground">Staking Calculator</h2>
        <p className="text-sm text-muted-foreground">Estimate rewards for masternodes and delegators.</p>
      </div>
    </div>
    <StakingCalculator />
  </div>
</div>

---

## Explore XDC Chain

<div class="section-body">
    <a href="./developers/quick-guide" class="grid-item">
        <div>Developers</div>
        <p>User guide to get started on XDC Chain</p>
    </a>
    <a href="./governance/overview" class="grid-item">
        <div>Governance</div>
        <p>XDC Network is a community-oriented ecosystem, meticulously built upon the foundation of decentralized governance.</p>
    </a>
    <a href="https://xinfin.org/ecosystem-dapps" class="grid-item">
        <div>XDC Ecosystem</div>
        <p>XDC ecosystem and developer tools</p>
    </a>
    <a href="./developers/node_operators/masternode" class="grid-item">
        <div>Run a Masternode</div>
        <p>How to run a XDC Masternode</p>
    </a>
    <a href="./developers/rpc" class="grid-item">
        <div>JSON-RPC-Endpoint</div>
        <p>Interacting with XDC requires sending requests through a specific RPC.</p>
    </a>
</div>

---

## Related Topics

- **[XDPoS Consensus →](./xdpos.md)** — How XDC achieves consensus
- **[Developer Onboarding →](./developers/onboarding.md)** — Start building on XDC
- **[Quick Start Guide →](./developers/quick-guide.md)** — Deploy your first contract in 5 minutes
- **[Wallet Configuration →](./developers/wallet-configuration.md)** — Set up MetaMask or Trust Wallet
- **[Smart Contract Hub →](/smartcontract)** — Full developer documentation
- **[Enterprise Solutions →](/enterprise)** — Trade finance and RWA tokenization
