---
title: Staking Rewards
---

# Staking Rewards

This page describes XDC Network staking economics and reward distribution.

## Overview

XDC uses a Delegated Proof of Stake (XDPoS) consensus mechanism where masternodes and delegators earn rewards for securing the network.

```mermaid
journey
    title XDC Staking Reward Flow
    section Stake
      Hold XDC: 5: Token Holder
      Select masternode: 4: Token Holder
    section Validate
      Masternode produces blocks: 5: Masternode
      Standby backs up: 3: Standby Node
    section Earn
      Block rewards issued: 5: Protocol
      Fees distributed: 4: Protocol
      Rewards auto-credited: 5: Protocol
```

## Reward Sources

- Block rewards
- Transaction fees
- Network participation incentives

## Reward Calculation

Rewards depend on:

- Total stake
- Node performance
- Network participation rate

## Claiming Rewards

Rewards are distributed automatically to validator and delegator accounts according to the XDPoS protocol rules.

---

*Last updated: 2026-06-15*