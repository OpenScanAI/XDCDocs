---
title: Layer 2 Scaling on XDC
---

# Layer 2 Scaling

XDC Network already delivers high throughput at Layer 1, but certain workloads benefit from additional scaling layers. This guide explains the L2 landscape for XDC, including subnets, sidechains, state channels, and rollups.

## Overview

Layer 2 (L2) solutions process transactions off the main XDC chain while inheriting some or all of its security. On XDC, the primary L2 strategy is **subnets** — sovereign, application-specific blockchains that checkpoint to XDC mainnet.

```mermaid
mindmap
  root((XDC Scaling))
    Layer 1
      2s block time
      2,000+ TPS
      ~$0.0001 tx cost
    Subnets
      Sovereign chains
      Custom validators
      Mainnet checkpoint
      XDC Zero messaging
    Sidechains
      Independent consensus
      Periodic settlement
    State Channels
      Off-chain updates
      Final settlement
    Rollups
      Batch transactions
      Data on L1
```

### When to Consider L2

| Use Case | Why L2 Helps |
|----------|--------------|
| Gaming | High transaction volume, low per-tx cost |
| Micropayments | Frequent small transfers |
| Enterprise consortia | Privacy + auditability |
| High-frequency trading | Low latency and high throughput |
| DeFi aggregation | Batch operations and complex logic |

---

## XDC Scaling at Layer 1

Before adding L2 complexity, understand what XDC L1 already provides:

| Metric | Value |
|--------|-------|
| Block time | ~2 seconds |
| Finality | Instant (BFT) |
| TPS | 2,000+ |
| Average tx cost | < $0.0001 |
| Consensus | XDPoS 2.0 |

For many applications, XDC L1 is sufficient. L2 becomes valuable when you need:

- Higher throughput than 2,000 TPS.
- Transaction privacy.
- Custom consensus or gas models.
- Isolation from mainnet congestion.

---

## XDC Subnets as Layer 2

XDC Subnets are the recommended L2 scaling solution. A subnet is a standalone blockchain that:

- Runs its own validator set.
- Supports custom block time and gas token.
- Periodically checkpoints block headers to XDC mainnet.
- Uses XDC Zero for cross-chain messaging.

### L1 vs Subnet Trade-offs

| Factor | XDC Mainnet (L1) | XDC Subnet (L2) |
|--------|------------------|-----------------|
| Throughput | 2,000+ TPS | Configurable, often higher |
| Privacy | Public | Permissioned / private |
| Security | Full XDPoS consensus | Subnet + mainnet checkpoint |
| Customization | Limited | High |
| Operational cost | Low | Higher (own infrastructure) |
| Interoperability | Native | Via XDC Zero |

### Subnet Use Cases

- **Private enterprise networks** for trade finance.
- **Gaming shards** with fast, cheap transactions.
- **Consortium chains** for supply-chain partners.
- **Regulated financial subnets** with KYC/AML controls.

---

## Other Scaling Options

### State Channels

State channels allow two or more parties to execute many off-chain transactions and only settle the final state on-chain.

**Best for:** Micropayments, streaming, gaming.

**Trade-offs:** Requires participants to be online; complex dispute resolution.

### Sidechains

Sidechains are independent blockchains with their own consensus that connect to XDC via a two-way bridge.

**Best for:** Experiments and isolated workloads.

**Trade-offs:** Lower security than subnets because they do not checkpoint to mainnet.

### Rollups

Rollups bundle many off-chain transactions and post a compressed proof or data to L1.

| Type | How It Works | XDC Relevance |
|------|--------------|---------------|
| **Optimistic Rollup** | Assumes validity, uses fraud proofs | Possible but not currently prioritized |
| **ZK Rollup** | Uses zero-knowledge proofs | Research phase; limited to simple transfers today |

XDC's subnet model is preferred over rollups for enterprise use cases because it preserves privacy and supports arbitrary EVM workloads without waiting for ZK-proof maturity.

---

## L2 Integration Guide

### Choosing a Scaling Path

1. **Start on XDC L1** if your workload is below 2,000 TPS and public visibility is acceptable.
2. **Move to a subnet** if you need privacy, customization, or higher throughput.
3. **Use state channels** for high-frequency bilateral flows.
4. **Evaluate rollups** only when ZK tooling matures for your workload.

### Deploying a Subnet

See the step-by-step deployment guide:

- **[Launch a Subnet →](../subnet/install_guide/launch_subnet)**

### Bridging to L2

Use XDC Zero or Subswap to move assets between L1 and your subnet:

- **[XDC Zero →](./xdc-zero)**
- **[Cross-Chain Bridges →](./cross-chain-bridges)**
- **[Subswap →](../subnet/components/subswap)**

---

## Cost Analysis

| Solution | Setup Cost | Per-Tx Cost | Operational Cost |
|----------|-----------|-------------|------------------|
| XDC L1 | Low | ~$0.0001 | None |
| Subnet | Medium | Configurable | Validator infrastructure |
| State Channel | Medium | Near zero | Channel management |
| Sidechain | Medium | Low | Independent validator set |
| Rollup | High | Low | Prover / sequencer infrastructure |

---

## Security Considerations

| Risk | Mitigation |
|------|------------|
| Subnet validator collusion | Distribute validators across independent operators |
| Bridge exploit | Use audited contracts, rate limits, and pausable logic |
| Data availability | Ensure subnet nodes retain full history |
| Upgrade risk | Test upgrades on Apothem first |

---

## Migration Guide

Moving an existing dApp from L1 to a subnet:

1. **Deploy contracts** on the subnet using the same Solidity code.
2. **Bridge initial liquidity** via Subswap or a custom bridge.
3. **Update frontend RPC URLs** to point to the subnet endpoint.
4. **Add chain configuration** to wallets (MetaMask, XDCPay).
5. **Test thoroughly** on Apothem subnet before mainnet launch.
6. **Monitor** via subnet explorer and mainnet checkpoint contract.

---

## Example Implementations

### Gaming Shard

A game subnet with 1-second block time and zero gas fees for players, settling NFT ownership on XDC mainnet.

### Trade Finance Subnet

A permissioned subnet for banks to exchange tokenized letters of credit, checkpointing hashes to XDC mainnet for auditability.

---

## Comparison with Competing L2 Ecosystems

| Feature | XDC Subnets | Ethereum Rollups | Polygon PoS / zkEVM |
|---------|-------------|------------------|---------------------|
| Finality | ~2 seconds on L1 | ~7 days (optimistic) / fast (ZK) | ~2 seconds |
| Privacy | Native permissioning | Public by default | Limited |
| EVM compatibility | Full | Full | Full |
| Enterprise focus | Strong | Moderate | Moderate |
| Cross-chain messaging | XDC Zero | Native rollup bridges | Polygon bridges |

---

## Related Topics

- **[XDC Subnet Overview →](../subnet/overview)**
- **[Private Subnets →](../enterprise/private-subnets)**
- **[XDC Zero →](./xdc-zero)**
- **[Cross-Chain Bridges →](./cross-chain-bridges)**
- **[XDPoS Consensus →](../xdcchain/xdpos)**
- **[Gas & Fees →](../learn/gas-fees)**

---

!!! tip "Still Deciding?"
    For most applications, XDC L1 is the best starting point. Add a subnet only when you have measured throughput, privacy, or customization requirements that L1 cannot meet.
