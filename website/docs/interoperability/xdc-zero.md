---
title: XDC Zero Architecture and Integration Guide
---

# XDC Zero

XDC Zero is the native cross-chain messaging framework that lets XDC mainnet, XDC Subnets, and partner chains exchange assets and arbitrary messages with deterministic finality.

## Overview

XDC Zero is a **trust-minimized, general-purpose cross-chain communication protocol**. Unlike generic third-party bridges that rely on external validator sets, XDC Zero leverages XDC's own XDPoS consensus and checkpoint contracts to verify cross-chain messages.

### What XDC Zero Enables

- **Asset bridging** between XDC mainnet and subnets.
- **Arbitrary message passing** for cross-chain smart contracts.
- **Subnet-to-subnet communication** via the mainnet hub.
- **Enterprise interoperability** between private and public ledgers.

### Key Design Principles

| Principle | Implementation |
|-----------|----------------|
| Trust minimization | Consensus proofs verified on-chain |
| Finality | BFT finality in ~2 seconds |
| Generality | Arbitrary bytes payload support |
| Permissioning | Application allowlists per chain |

---

## Architecture

### Core Components

```mermaid
flowchart LR
    subgraph Source["Source Chain"]
        A[Source Application]
        B[Endpoint]
    end
    subgraph Relay["Relayer Layer"]
        C[Relayer]
        D[Oracle / Checkpoint]
    end
    subgraph Target["Target Chain"]
        E[Endpoint]
        F[Target Application]
    end
    A -->|send()| B
    B -->|Packet event| C
    D -->|proof| E
    C -->|deliver proof| E
    E -->|xdcZeroReceive()| F
```

#### 1. Endpoint Contract

The Endpoint is the on-chain gateway for cross-chain communication. Each supported chain deploys an Endpoint contract that:

- Receives outbound messages from source applications.
- Emits verifiable `Packet` events.
- Validates inbound messages using consensus proofs.
- Routes payloads to the correct receiving application.

#### 2. Relayer

Relayers observe `Packet` events on the source chain and deliver them to the target Endpoint. Relayers are **message carriers, not trust authorities**:

- They cannot forge messages because the Endpoint validates proofs.
- Multiple relayers can operate in parallel for redundancy.
- Incentive mechanisms reward timely and accurate delivery.

#### 3. Oracle / Checkpoint

The Oracle (or Checkpoint contract) provides the target chain with verified block headers and consensus state from the source chain. This lets the Endpoint verify:

- Transaction inclusion proofs.
- Receipt proofs.
- Validator set changes.

#### 4. Frontend / Management Interface

A management UI lets operators:

- Register new chains in the Endpoint.
- Approve cross-chain applications.
- Monitor message status and relayer health.

---

## Message Lifecycle

### 1. Send

A source application calls `send(rid, rua, data)` on the Endpoint:

- `rid`: Target chain ID.
- `rua`: Receiving application address on the target chain.
- `data`: Arbitrary payload bytes.

### 2. Relay

A Relayer picks up the `Packet` event and forwards the message plus a proof to the target Endpoint.

### 3. Validate

The target Endpoint verifies the proof against the Checkpoint contract:

- Chain is registered.
- Sending application is allowlisted.
- Block header and receipt proof are valid.

### 4. Deliver

If validation succeeds, the target Endpoint calls the receiving application with the payload.

---

## Supported Chains and Assets

### Chain Compatibility

| Chain | Chain ID | Role | Status |
|-------|----------|------|--------|
| XDC Mainnet | 50 | Parent chain / hub | Live |
| XDC Apothem Testnet | 51 | Testnet | Live |
| XDC Subnets | 551+ | Child chains | Live |
| Partner EVM chains | TBD | External connectivity | Roadmap |

### Supported Token Standards

- **XRC20** — Fungible tokens.
- **XRC721** — Non-fungible tokens.
- **XRC1155** — Multi-token standards.

### Limitations

- Cross-chain messages are asynchronous; latency depends on source finality and relayer speed.
- Message ordering is guaranteed per sender-receiver pair but not globally.
- Application contracts must implement the XDC Zero receiver interface.

---

## Developer Integration Guide

### Prerequisites

- Solidity 0.8.x
- Hardhat or Foundry configured for XDC
- Test XDC from the [Apothem faucet](https://faucet.apothem.network)

### Receiver Interface

Your target contract must expose a function the Endpoint can call:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IXDCZeroReceiver {
    function xdcZeroReceive(
        uint256 sourceChainId,
        address sourceApplication,
        bytes calldata payload
    ) external;
}
```

### Sending a Message

```solidity
import "./IEndpoint.sol";

contract MyCrossChainApp {
    IEndpoint public endpoint;

    constructor(address _endpoint) {
        endpoint = IEndpoint(_endpoint);
    }

    function sendMessage(
        uint256 targetChainId,
        address targetApp,
        bytes calldata payload
    ) external payable {
        endpoint.send(targetChainId, targetApp, payload);
    }
}
```

### Receiving a Message

```solidity
contract MyCrossChainApp is IXDCZeroReceiver {
    event MessageReceived(
        uint256 sourceChainId,
        address sourceApplication,
        bytes payload
    );

    function xdcZeroReceive(
        uint256 sourceChainId,
        address sourceApplication,
        bytes calldata payload
    ) external override {
        require(msg.sender == address(endpoint), "Unauthorized endpoint");
        emit MessageReceived(sourceChainId, sourceApplication, payload);
        // Process payload...
    }
}
```

### Error Handling

| Error | Cause | Mitigation |
|-------|-------|------------|
| `ChainNotRegistered` | Target chain not registered | Contact admin to register chain |
| `ApplicationNotApproved` | Source or receiver not allowlisted | Submit approval request |
| `InvalidProof` | Proof verification failed | Retry with fresh proof from relayer |
| `ExecutionFailed` | Receiver reverted | Ensure receiver handles payload correctly |

---

## Security Model

### Trust Assumptions

1. **XDPoS consensus** secures the source chain.
2. **Checkpoint contracts** honestly record block headers.
3. **Relayers** are incentivized to deliver valid messages but cannot forge proofs.
4. **Endpoint administrators** correctly register chains and approve applications.

### Risk Mitigation

- **Proof verification** prevents relayers from injecting invalid messages.
- **Application allowlists** restrict which contracts can send/receive.
- **Rate limits** can be configured per chain to limit blast radius.
- **Emergency pause** lets administrators halt specific routes during incidents.

### Audit Information

XDC Zero contracts are part of the XDC-Subnet repository. Always verify the latest audit reports before deploying production value:

- [XDC-Subnet GitHub](https://github.com/XinFinOrg/XDC-Subnet)

---

## Example Implementations

### Token Bridge Example

Subswap is a token bridge built on XDC Zero. See the full guide:

- **[Subswap →](../subnet/components/subswap)**

### Cross-Chain Contract Call Example

```solidity
// Source chain: call a function on the target chain
bytes memory payload = abi.encodeWithSelector(
    IRemoteContract.updateValue.selector,
    42
);
endpoint.send(targetChainId, remoteContractAddress, payload);
```

### Testing on Testnet

1. Deploy sender and receiver contracts on Apothem and a subnet.
2. Request approvals from the testnet Endpoint admin.
3. Send a test message and monitor the `Packet` event.
4. Verify receipt on the target chain using the explorer.

---

## Comparison with Other Solutions

| Feature | XDC Zero | Generic Third-Party Bridge |
|---------|----------|---------------------------|
| Validator set | XDC masternodes | External multisig / MPC |
| Finality | ~2 seconds | Variable |
| Message type | Arbitrary bytes | Often token-only |
| Subnet support | Native | Requires custom integration |
| Trust model | Consensus-backed | Bridge-operator-dependent |

---

## Resources

- **[XDCZero Component Reference →](../subnet/components/xdc_zero)**
- **[Subswap Bridge →](../subnet/components/subswap)**
- **[Relayer →](../subnet/components/relayer)**
- **[Checkpoint Contract →](../subnet/components/checkpoint_contract)**
- **[Subnet Overview →](../subnet/overview)**

---

!!! tip "Need Help?"
    Reach out on the [XDC Developer Forum](https://xdc.dev) or [Discord](https://discord.gg/xdc) for integration support.
