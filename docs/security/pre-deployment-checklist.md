# Pre-Deployment Security Checklist for XDC Smart Contracts

**Purpose:** This checklist ensures that every smart contract deployed on XDC Network meets minimum security standards before going live. It covers common vulnerabilities, XDC-specific risks, and operational safeguards.

**How to use:** Walk through each item before deploying to mainnet. Mark as complete only after verification. Use severity labels to prioritize fixes: **[Critical]** must be resolved; **[High]** mandatory before launch; **[Medium]** recommended; **[Low]** best practice.

---

## 1. Access Control

- [ ] All privileged functions use `onlyOwner`, `onlyRole`, or equivalent modifier. **[Critical]**
- [ ] Ownership transfer is two-step (approve + claim) or uses timelock. **[High]**
- [ ] No hardcoded addresses for admins/operators without governance. **[High]**
- [ ] `Ownable` contract does not renounce ownership to an unusable address. **[Critical]**
- [ ] Role-based access control (RBAC) uses a separate `AccessControl` contract, not custom logic. **[Medium]**
- [ ] Pausing mechanism is defined and only callable by emergency multisig. **[High]**
- [ ] Upgradeability is restricted to a timelock-controlled multisig. **[Critical]**

## 2. Reentrancy & Cross-Contract Calls

- [ ] `external` functions that transfer ETH or call untrusted contracts follow checks-effects-interactions pattern. **[Critical]**
- [ ] `ReentrancyGuard` is applied to all functions that make external calls. **[High]**
- [ ] No use of `address.transfer()` or `.send()` for value transfers (use `call.value()()` with reentrancy guard). **[Medium]**
- [ ] Cross-contract calls use known, verified contract addresses. Do not use user-supplied `address` for `delegatecall`. **[Critical]**
- [ ] All `delegatecall` implementations are immutable and audited. **[Critical]**
- [ ] `fallback()` and `receive()` functions have minimal logic and no side effects. **[Medium]**

## 3. Integer Arithmetic

- [ ] Solidity version ≥0.8.0 is used (built-in overflow checks). **[High]**
- [ ] Any `unchecked` blocks are justified with comments and reviewed. **[Medium]**
- [ ] Multiplication before division is preferred to avoid precision loss. **[Low]**
- [ ] Token supply calculations use safe math (OpenZeppelin `SafeMath` if <0.8). **[High]**
- [ ] Division rounding direction is explicitly stated (floor vs. ceiling). **[Medium]**

## 4. Oracle & External Data

- [ ] Price oracles are decentralized (e.g., XDC Oracle Standard) or use TWAP over single source. **[High]**
- [ ] Oracle data is always validated with a freshness check (maximum age). **[Critical]**
- [ ] No hardcoded token pair addresses; use dynamic registry if supported. **[Medium]**
- [ ] Fallback oracle mechanism exists if primary fails. **[High]**
- [ ] Oracle manipulation resistance (e.g., buffer time, capped changes) is implemented. **[Critical]**

## 5. Front-Running & MEV

- [ ] Sensitive order operations use commit-reveal or submarine commits. **[Medium]**
- [ ] Batch actions are atomic and do not reveal intermediate state that can be front-run. **[High]**
- [ ] `block.timestamp` is not used for randomness (use VRF or commit-reveal). **[Critical]**
- [ ] Auction or swap mechanisms include maximum slippage or timeout. **[High]**
- [ ] No reliance on transaction order for business logic. **[Medium]**

## 6. Gas & Economics

- [ ] Loops have a bounded maximum iteration to avoid out-of-gas. **[High]**
- [ ] Functions that iterate over user arrays are permissioned or rate-limited. **[Medium]**
- [ ] Storage arrays are not dynamically grown in `public` getters without limits. **[Low]**
- [ ] Token transfers check maximum allowance to avoid overspending. **[Medium]**
- [ ] Minimum/maximum deposit amounts are enforced. **[High]**

## 7. XDC-Specific Considerations

- [ ] Contract uses `block.coinbase` only for informational purposes, not logic. **[Medium]**
- [ ] No reliance on `block.difficulty` (deprecated on XDC). **[Low]**
- [ ] Precompiled contracts (e.g., `ecrecover`, `sha256`) are used correctly and with proper input validation. **[High]**
- [ ] XRC-20 tokens implement `transferAndCall` pattern safely (reentrancy checked). **[High]**
- [ ] XRC-721/1155 collections use the official or audited contract factory. **[Medium]**
- [ ] `coinbase` replay protection is not assumed – use chain ID in `ecrecover` if needed. **[High]**
- [ ] Contract respects XDC block time (~2 seconds) for time-based logic. **[Low]**
- [ ] No assumptions about gas price or block gas limit from Ethereum (XDC has different parameters). **[Medium]**

## 8. Contract Upgradeability

- [ ] Proxy pattern (UUPS or transparent) is used with audited implementation. **[Critical]**
- [ ] Implementation contract is initialized only once (via constructor or `initialize` with a guard). **[Critical]**
- [ ] `selfdestruct` or `delegatecall` to arbitrary addresses is not present in implementation. **[Critical]**
- [ ] Proxy admin is a timelock-controlled multisig (minimum 2-of-3). **[High]**
- [ ] Implementation upgrade path emits an event for off-chain monitoring. **[Low]**
- [ ] A migration guide exists for users if state layout changes. **[Medium]**

## 9. Testing & Verification

- [ ] All external functions have unit tests covering happy path and revert conditions. **[High]**
- [ ] Integration tests are run on XDC testnet (Apothem) with realistic token amounts. **[High]**
- [ ] Static analysis (Slither, Mythril) has been run and all high-severity findings fixed. **[Critical]**
- [ ] Fuzzing (Echidna) covers state invariants (no locked funds, no mint overflow). **[High]**
- [ ] Formal verification is performed on critical access control and funds logic. **[Medium]**
- [ ] Test coverage report shows ≥95% function coverage. **[Medium]**
- [ ] Contract bytecode is verified on XDCScan. **[High]**
- [ ] Source code is published under an appropriate license. **[Low]**

## 10. Deployment Environment

- [ ] Deployer account is not used for any other purpose after launch. **[Medium]**
- [ ] Private keys are stored in hardware wallet or secure vault, never in code or CI. **[Critical]**
- [ ] Constructor or `initialize` arguments are reviewed and double-checked before deployment. **[High]**
- [ ] Gas limit is set appropriately (`3000000` default, adjusted for complex logic). **[Low]**
- [ ] Deployment transaction is simulated with a dry run on latest mainnet state. **[Medium]**
- [ ] Contract creation nonce is checked to prevent address collision. **[Low]**
- [ ] A pause function is immediately callable after deployment (if needed). **[High]**

## 11. Monitoring & Incident Response

- [ ] Events are emitted for all state-changing operations (Transfer, Approval, RoleChange, etc.). **[High]**
- [ ] A dashboard or alert system monitors for suspicious transactions (high value, unexpected functions). **[Medium]**
- [ ] Emergency pause can be triggered by multisig within XDC block time (~2 seconds). **[Critical]**
- [ ] A bug bounty program is published with clear scope and rewards. **[Medium]**
- [ ] An incident response plan is documented and team members have roles assigned. **[High]**
- [ ] Contract invariants (total supply, ownership) are checked off-chain periodically. **[Low]**

---

## Post-Deployment Verification (First 24 Hours)

- [ ] All core functions are exercised with small test amounts. **[Critical]**
- [ ] Permissioned functions are tested from unauthorized addresses to confirm revert. **[High]**
- [ ] Upgradeability is tested by deploying a minimal dummy implementation and upgrading back. **[High]**
- [ ] Withdraw/pause mechanisms are triggered and re-enabled. **[High]**

## References

- [XDC Security Best Practices](../best-practices/README.md)
- [Common Vulnerabilities Catalog](../vulnerabilities/README.md)
- [Security Tooling Guide](../tooling/README.md)
- [OpenZeppelin Contracts Documentation](https://docs.openzeppelin.com/contracts/)
- [Consensys Smart Contract Best Practices](https://consensys.github.io/smart-contract-best-practices/)

---

*This checklist is a living document — update it as new attack vectors or XDC-specific features emerge. Last reviewed: {{date}}.*