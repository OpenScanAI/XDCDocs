---
title: Interoperability
---

# Interoperability on XDC

XDC Network is built for multi-chain finance and enterprise interoperability. This section covers the protocols, bridges, and scaling layers that let XDC connect with subnets, external chains, and Layer 2 environments.

## What You Will Find Here

| Topic | Description |
|-------|-------------|
| **[XDC Zero →](./xdc-zero)** | Native cross-chain messaging framework connecting XDC mainnet with subnets and partner chains. |
| **[Cross-Chain Bridges →](./cross-chain-bridges)** | Developer guide for bridging assets and messages between XDC and other networks. |
| **[Layer 2 Scaling →](./layer2-scaling)** | Rollups, sidechains, subnets, and scaling strategies for high-throughput applications. |

## Why Interoperability Matters

Enterprise blockchains rarely operate in isolation. Banks, supply chains, and DeFi protocols need to:

- Move assets between private subnets and public mainnets.
- Settle cross-chain transactions with deterministic finality.
- Scale throughput without sacrificing security or privacy.

XDC addresses these needs with a multi-layer interoperability stack.

## The XDC Interoperability Stack

```mermaid
flowchart TB
    subgraph App["Application Layer"]
        A[dApp]
        B[Enterprise Portal]
    end
    subgraph Bridge["Bridge Layer"]
        C[XDC Zero]
        D[Subswap]
    end
    subgraph Chain["Chain Layer"]
        E[XDC Mainnet]
        F[XDC Subnets]
        G[Layer 2 / Sidechains]
    end
    A --> C
    B --> D
    C --> E
    C --> F
    D --> E
    D --> F
    F --> G
```

---

## Related Topics

- **[XDC Subnet Overview →](../subnet/overview)** — Design and architecture of XDC Subnets
- **[Private Subnets →](../enterprise/private-subnets)** — Enterprise subnet deployment guide
- **[XDPoS Consensus →](../xdcchain/xdpos)** — Consensus powering XDC mainnet and subnets
- **[Glossary →](../learn/glossary)** — Definitions for cross-chain terms
