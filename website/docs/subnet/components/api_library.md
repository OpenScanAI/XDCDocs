---
title: API Library
---

# API Library

The XDC Subnet API Library provides a set of interfaces and helper methods for subnet users and applications to query subnet state, submit transactions, and verify transaction finality against the XDC Mainnet checkpoints.

## Overview

The API Library is designed to abstract the complexity of interacting with the Subnet Chain, Relayer, and Checkpoint Smart Contract. It exposes both JSON-RPC and WebSocket endpoints so developers can:

- Query subnet block headers, transactions, and receipts.
- Send raw transactions to the subnet.
- Listen for new blocks and events in real time.
- Verify that a subnet transaction has been checkpointed on the XDC Mainnet.

## Core Modules

### 1. Subnet Chain RPC Client

Wraps the standard Ethereum-compatible JSON-RPC methods exposed by subnet nodes.

- `eth_getBlockByNumber`
- `eth_getTransactionByHash`
- `eth_sendRawTransaction`
- `eth_getBalance`
- `eth_call`
- `eth_estimateGas`

### 2. Checkpoint Verification Client

Provides helper functions to confirm that a subnet block or transaction has been checkpointed on the XDC Mainnet via the Checkpoint Smart Contract.

- `getLatestCheckpoint()` — returns the latest checkpointed subnet block number on XDC Mainnet.
- `verifyTransactionCheckpoint(txHash)` — checks whether a subnet transaction is included in a checkpointed block.
- `getCheckpointProof(blockNumber)` — returns the Merkle proof required to validate a checkpoint.

### 3. Relayer Status Client

Monitors the health and status of the Relayer that pushes subnet checkpoints to the XDC Mainnet.

- `getRelayerStatus()` — returns whether the relayer is active and the last submitted checkpoint.
- `getPendingCheckpoints()` — lists checkpoints waiting to be submitted to XDC Mainnet.

### 4. WebSocket Subscription Client

Allows real-time subscriptions to subnet events.

- `subscribeNewBlocks(callback)`
- `subscribePendingTransactions(callback)`
- `subscribeLogs(addresses, topics, callback)`

## Authentication

Subnet API endpoints can be protected by API keys or IP allowlisting depending on the deployment. Pass an API key via the `Authorization` header when required:

```http
Authorization: Bearer YOUR_API_KEY
```

## Base URL Example

```text
https://subnet-api.example.com/rpc
wss://subnet-api.example.com/ws
```

## Error Handling

The library returns standard JSON-RPC errors. When a checkpoint verification fails, the response includes an `isCheckpointed` boolean set to `false` and the latest checkpointed block number for reference.

## SDKs

- **JavaScript/TypeScript**: `@xdc/subnet-api`
- **Python**: `xdc-subnet-py`
- **Go**: `github.com/XinFinOrg/subnet-api-go`

## Related Topics

- [Subnet Chain](./subnet_chain.md)
- [Relayer](./relayer.md)
- [Checkpoint Smart Contract](./checkpoint_contract.md)
- [XDCZero](./xdc_zero.md)
