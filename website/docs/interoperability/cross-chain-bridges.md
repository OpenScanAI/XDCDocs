---
title: Cross-Chain Bridge Developer Guide
---

# Cross-Chain Bridges

Cross-chain bridges let developers move assets and messages between XDC Network and other blockchain ecosystems. This guide covers the bridge landscape on XDC, integration patterns, and security best practices.

## Overview

A cross-chain bridge is a protocol that locks an asset on a source chain and mints a corresponding representation on a target chain — or vice versa. Beyond tokens, modern bridges also relay arbitrary messages and contract calls.

### Why Bridges Matter on XDC

- **Liquidity access** — Bring assets from Ethereum, BSC, or other chains into XDC DeFi.
- **Enterprise settlement** — Move tokenized trade-finance assets between private subnets and public mainnet.
- **Multi-chain dApps** — Build applications that span XDC and other ecosystems.

---

## Available Bridges

### Native XDC Bridges

| Bridge | Type | Supported Direction | Use Case |
|--------|------|---------------------|----------|
| **XDC Zero** | Native messaging | Mainnet ↔ Subnet | Subnet interoperability |
| **Subswap** | Asset bridge on XDC Zero | Mainnet ↔ Subnet | Token transfers |

### Third-Party Bridges

| Bridge | Type | Notes |
|--------|------|-------|
| **Multichain / AnySwap** | External validator bridge | Verify supported chains and tokens |
| **Wormhole** | Guardian network bridge | Message passing and token transfers |
| **LayerZero** | Omnichain messaging | Generic message passing |
| **Axelar** | Cross-chain communication | General message passing with validator set |

!!! warning "Bridge Risk"
    Third-party bridges carry smart-contract and operator risks. Always verify contract addresses and audit reports before transferring large amounts.

---

## Integration Patterns

### Lock-and-Mint Pattern

The most common token bridge design:

1. User locks tokens in a bridge contract on the source chain.
2. Bridge emits a cross-chain message.
3. Relayers deliver proof to the target chain.
4. Target contract mints wrapped tokens to the user.

```mermaid
sequenceDiagram
    participant U as User
    participant S as Source Bridge
    participant R as Relayer
    participant T as Target Bridge
    U->>S: Lock tokens
    S->>R: Emit event + proof
    R->>T: Submit proof
    T->>U: Mint wrapped tokens
```

### Burn-and-Release Pattern

To move back to the original chain:

1. User burns wrapped tokens on the target chain.
2. Bridge releases original tokens on the source chain.

### Generic Message Passing

For non-token use cases, bridges can carry arbitrary payloads:

```solidity
bytes memory payload = abi.encodeWithSelector(
    IRemoteBridgeReceiver.execute.selector,
    param1,
    param2
);
bridge.sendMessage(targetChainId, targetReceiver, payload);
```

---

## XDC-Specific Integration Details

### Chain IDs

| Network | Chain ID | Currency | Explorer |
|---------|----------|----------|----------|
| XDC Mainnet | 50 | XDC | [xdcscan.com](https://xdcscan.com) |
| XDC Apothem Testnet | 51 | TXDC | [testnet.xdcscan.com](https://testnet.xdcscan.com) |
| XDC Devnet | 551 | XDC | — |

### Address Format

XDC addresses use an `xdc` prefix in explorers but an `0x` prefix in EVM tooling. When integrating bridges:

- Use `0x` format in Solidity and Web3/Ethers code.
- Convert to `xdc` format only for display or explorer URLs.

```javascript
// 0x to xdc
const xdcAddress = ethAddress.replace('0x', 'xdc');

// xdc to 0x
const ethAddress = xdcAddress.replace('xdc', '0x');
```

### Finality Considerations

XDC achieves BFT finality in approximately **2 seconds**. Bridge integrations should wait for finality before minting on the target chain. Waiting for 1–2 confirmations is typically sufficient.

### Gas Cost Estimates

| Operation | Approximate Gas | Approximate Cost |
|-----------|-----------------|------------------|
| Simple lock | 60,000 | ~$0.0001 |
| Mint wrapped token | 80,000 | ~$0.00015 |
| Message passing | 100,000–200,000 | ~$0.0002–0.0004 |

---

## Contract Integration Example

### Lock Contract on XDC

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract XDCBridgeLock {
    event TokensLocked(
        address indexed token,
        address indexed sender,
        uint256 amount,
        uint256 targetChainId,
        address targetRecipient
    );

    function lockTokens(
        address token,
        uint256 amount,
        uint256 targetChainId,
        address targetRecipient
    ) external {
        IERC20(token).transferFrom(msg.sender, address(this), amount);
        emit TokensLocked(token, msg.sender, amount, targetChainId, targetRecipient);
    }
}
```

### Mint Contract on Target Chain

```solidity
contract WrappedToken is ERC20 {
    address public bridge;

    modifier onlyBridge() {
        require(msg.sender == bridge, "Not bridge");
        _;
    }

    function mint(address to, uint256 amount) external onlyBridge {
        _mint(to, amount);
    }

    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
```

---

## Security Checklist

Before deploying a bridge integration:

- [ ] Verify all bridge contract addresses on mainnet and testnet.
- [ ] Review latest audit reports.
- [ ] Implement rate limits and daily transfer caps.
- [ ] Add emergency pause and upgrade mechanisms.
- [ ] Use multi-sig or DAO governance for admin keys.
- [ ] Monitor bridge TVL and anomaly detection alerts.
- [ ] Test token decimal handling for non-18 decimal assets.
- [ ] Validate receiver addresses and chain IDs.

---

## Testing on Testnet

1. Get test XDC from the [Apothem faucet](https://faucet.apothem.network).
2. Deploy your bridge contracts on Apothem and the target testnet.
3. Configure relayers or use a testnet bridge provider.
4. Execute small test transfers before mainnet deployment.
5. Verify transactions on [testnet.xdcscan.com](https://testnet.xdcscan.com).

---

## Troubleshooting

| Issue | Possible Cause | Solution |
|-------|---------------|----------|
| Tokens locked but not minted | Relayer delay or failure | Check relayer logs and resubmit proof |
| Mint reverts | Invalid proof or wrong receiver | Verify chain ID and receiver address |
| High gas cost | Complex payload | Optimize calldata and batch operations |
| Bridge paused | Incident response | Wait for official update or use alternative route |

---

## Comparison with Competing Solutions

| Feature | XDC Native Bridges | Third-Party Generic Bridges |
|---------|-------------------|----------------------------|
| Subnet support | Native | Custom integration |
| Finality | ~2 seconds | Varies |
| Operator risk | Lower (XDC consensus) | Higher (external validators) |
| Message flexibility | Arbitrary | Varies by bridge |
| Maintenance | XDC core + community | Bridge provider |

---

## Related Topics

- **[XDC Zero →](./xdc-zero)** — Native cross-chain messaging
- **[Subswap →](../subnet/components/subswap)** — Token bridge on XDC Zero
- **[Private Subnets →](../enterprise/private-subnets)** — Enterprise subnet bridging
- **[XDC Subnet Overview →](../subnet/overview)** — Subnet architecture
- **[Token Standards →](/smartcontract/tokens)** — XRC20 / XRC721 / XRC1155
