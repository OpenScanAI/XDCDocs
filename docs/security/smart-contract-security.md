---
title: Smart Contract Security Best Practices
description: A comprehensive security guide for XDC smart contract developers covering vulnerability patterns, audit checklists, and security tooling.
---

**Difficulty:** Intermediate | **Time:** ~30 minutes | **Tools:** Slither, Mythril, Foundry

# Smart Contract Security Best Practices

This guide covers the most common Solidity vulnerabilities, secure coding patterns, and pre-deployment audit steps specific to XDC. Following these practices reduces the risk of exploits in production contracts.

## Prerequisites

- Foundry `v0.2+` — [installation guide](https://book.getfoundry.sh/getting-started/installation)
- Python `v3.9+` — for Slither and Mythril
- XDC testnet wallet with funds — [Apothem faucet](https://faucet.apothem.network)

!!! warning "XDPoS timing differences"
    XDC's 2-second block time creates unique attack vectors. Reentrancy cycles execute faster than on 12-second chains. Always use `nonReentrant` modifiers on payable functions.

## 1. Install Security Tooling

```bash
# Install Slither
pip install slither-analyzer

# Install Mythril
pip install mythril

# Verify installations
slither --version
myth --version
```

Expected output:
```
0.10.0
0.23.25
```

## 2. Configure Slither for XDC

Create `slither.config.json` in your project root:

```json
{
  "detectors_to_exclude": [],
  "filter_paths": "lib/",
  "compilation_defaults": {
    "solc_version": "0.8.24",
    "evm_version": "shanghai",
    "optimizer": {
      "enabled": true,
      "runs": 200
    }
  }
}
```

Run Slither against your project:

```bash
slither . --config-file slither.config.json
```

Expected output: A table listing detectors, impact levels, and line numbers for any issues found.

## 3. Run Mythril Symbolic Analysis

```bash
myth analyze src/MyContract.sol --rpc https://rpc.apothem.network
```

Expected output: Mythril reports any reachable vulnerable states or confirms `The analysis was completed successfully` with no issues.

## 4. Core Vulnerability Patterns

### 4.1 Reentrancy

XDC's 2-second block time means reentrancy cycles complete faster than on Ethereum. Always follow Checks-Effects-Interactions.

**Vulnerable:**
```solidity
function withdraw() external {
    uint256 amount = balances[msg.sender];
    require(amount > 0, "No balance");
    (bool success, ) = msg.sender.call{value: amount}("");
    require(success, "Transfer failed");
    balances[msg.sender] = 0;
}
```

**Secure:**
```solidity
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract SafeVault is ReentrancyGuard {
    mapping(address => uint256) public balances;

    function withdraw() external nonReentrant {
        uint256 amount = balances[msg.sender];
        require(amount > 0, "No balance");
        balances[msg.sender] = 0;
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
    }
}
```

### 4.2 Integer Overflow/Underflow

Solidity 0.8.x includes built-in overflow checks. For 0.7.x or earlier, use OpenZeppelin's SafeMath.

**Vulnerable (Solidity <0.8):**
```solidity
function decrement(uint256 x) public pure returns (uint256) {
    return x - 1; // underflows when x == 0
}
```

**Secure:**
```solidity
function decrement(uint256 x) public pure returns (uint256) {
    require(x > 0, "Underflow");
    return x - 1;
}
```

### 4.3 Access Control

Avoid `onlyOwner`. Use role-based access control for production contracts.

```solidity
import "@openzeppelin/contracts/access/AccessControl.sol";

contract Managed is AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }
}
```

### 4.4 Unchecked External Calls

Always handle return values from low-level calls.

**Vulnerable:**
```solidity
(bool success, ) = addr.call{value: amount}("");
// success is ignored
```

**Secure:**
```solidity
(bool success, ) = addr.call{value: amount}("");
require(success, "Transfer failed");
```

### 4.5 Timestamp Dependence

XDC's 2-second block time makes `block.timestamp` more predictable. Do not use it for critical randomness or exact time enforcement.

```solidity
// AVOID
function lottery() external view returns (bool) {
    return block.timestamp % 2 == 0;
}
```

Use Chainlink VRF or commit-reveal schemes instead.

## 5. Pre-Deployment Audit Checklist

Verify each item before mainnet deployment:

- [ ] All external calls return values are checked
- [ ] ReentrancyGuard applied to every payable function
- [ ] Access control uses roles, not just `onlyOwner`
- [ ] No `selfdestruct` or `delegatecall` to untrusted contracts
- [ ] Events emitted for every state change
- [ ] Integer operations use Solidity 0.8+ or SafeMath
- [ ] Slither reports zero high/severity issues
- [ ] Mythril completes with no reachable vulnerable states
- [ ] Unit tests cover 100% of branches
- [ ] Gas usage is within XDC 50M block gas limit
- [ ] Emergency pause functionality implemented (Pausable)
- [ ] Upgrade path documented if using proxy patterns
- [ ] No hardcoded private keys or passwords in source
- [ ] Constructor arguments validated (non-zero addresses)
- [ ] Withdrawal pattern separates accounting from transfer
- [ ] Front-running risk assessed (minAmountOut, deadlines)
- [ ] Oracle manipulation risk documented
- [ ] Denial-of-service vectors mitigated (gas limits, loops)
- [ ] Audit report reviewed by second developer
- [ ] Contract verified on XDCScan with matching source

## Configuration Reference

| Parameter | Value |
|-----------|-------|
| Solidity version | `0.8.24` |
| EVM version | `shanghai` |
| XDC Mainnet Chain ID | `50` |
| XDC Apothem Chain ID | `51` |
| Block gas limit | `50,000,000` |
| Slither config | `slither.config.json` |
| Mythril RPC | `https://rpc.apothem.network` |

## Troubleshooting

| Error | Cause | Fix |
|-------|-------|-----|
| `slither: command not found` | Python scripts not in PATH | Run `pip install --user slither-analyzer` and add `~/.local/bin` to PATH |
| `mythril: solc not installed` | Mythril cannot find Solidity compiler | Install `solc-select` and run `solc-select install 0.8.24` |
| `invalid chain id` | Mythril RPC points to wrong network | Use `--rpc https://rpc.apothem.network` with Chain ID 51 |
| Slither false positive on XDC prefix | Slither expects `0x` addresses | Add `// slither-disable-next-line` for XDC-specific address handling |
| `out of gas` during tests | XDC block limit is 50M, but test config may be lower | Increase `gas_limit` in `foundry.toml` to `50000000` |

## Next Steps

- [Deploy Your First Contract](../xdcchain/developers/quick-guide.md)
- [Smart Contract Testing Guide](../smartcontract/deployment-verification.md)
- [Token Standards Overview](../smartcontract/tokens.md)
