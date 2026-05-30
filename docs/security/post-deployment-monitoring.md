# Post-Deployment Security Monitoring

Smart contracts are not “deploy and forget.” Once live on the XDC Network, they become active targets for attackers and are subject to changing on-chain conditions. This guide provides a structured approach to ongoing security monitoring after contract deployment.

## Why Monitoring Matters

- **Real-time threat detection** – Identify exploitation attempts, anomalous transactions, or governance attacks as they happen.
- **Upgrade safety** – Track proxy administration and implementation upgrades to catch unauthorized changes.
- **Economic stability** – Detect price manipulation, flash loan attacks, or liquidity drain in DeFi contracts.
- **Compliance** – Demonstrate due diligence to auditors, investors, and users.

## Monitoring Areas

### 1. Transaction Anomalies
Monitor on-chain activity for:
- Unusually high gas consumption on your contract methods.
- Failed transactions that attempt to call non‑existent functions (reverts) – may indicate probing.
- Rapid calls to the same contract within a short block window (e.g., sandwhich or reentrancy attempts).
- Large value transfers to unknown addresses or contracts.

**XDC‑specific tools:**  
- XDCScan API for fetching transaction logs by contract address.  
- Custom scripts using XDC RPC endpoints (`eth_getLogs`, `eth_getTransactionReceipt`).

### 2. Event Logs
Define and index critical events during development. Post‑deployment, monitor for:
- `OwnershipTransferred` – unexpected admin changes.
- `Paused` / `Unpaused` – unplanned emergency stops.
- `Upgraded` – implementation contract changes (proxy patterns).
- Balance‑changing events (`Transfer`, `Mint`, `Burn`) with parameters outside expected bounds.

**Recommendation:**  
Subscribe to events via WebSocket (XDC WebSocket RPC) or a polling service that checks every few blocks.

### 3. Upgrade and Proxy Management
For upgradeable contracts (e.g., UUPS or transparent proxy):
- Log every call to `upgradeTo` or `changeAdmin`.
- Monitor the proxy admin address for any `Ownable` functions called by non‑owner account.
- Verify that the new implementation address points to a verified contract on XDCScan.

### 4. Off‑Chain Integration Health
If your contract relies on oracles, relayers, or off‑chain keepers:
- Monitor oracle updates – stale or missing price feeds.
- Watch relayer address nonce – stuck nonces indicate relay failure.
- Check keepers’ `performUpkeep` calls – ensure they are being executed on schedule.

## Tools & Techniques

| Tool / Method                     | Purpose                                          | XDC Suitability |
|-----------------------------------|--------------------------------------------------|-----------------|
| XDCScan Explorer + Alerts         | Watch address, event, or transaction pattern     | ✅ Native       |
| Custom Python/Web3.js Script      | Poll RPC, parse logs, send alerts                | ✅ Full RPC     |
| The Graph (Hosted or Subgraph)    | Index events for complex queries                 | ✅ (via custom subgraph) |
| Telegram / Discord Webhook Bot    | Receive real‑time notifications                  | ✅ Manual setup |
| Dune Analytics (if available)     | Dashboards for on‑chain metrics                  | ❌ Not native   |

**Minimal monitoring setup (free):**  
1. Create an XDCScan account.  
2. Add your contract address to “Watch List”.  
3. Enable email alerts for transactions and event logs.  

For production, implement a dedicated monitoring service that:
- Reads every block for your contract.
- Parses event logs and transaction receipts.
- Raises alerts via HTTP webhooks (Slack, Telegram, PagerDuty).

## Incident Response Plan

When an alert is triggered:

1. **Assess severity**  
   - High: funds at risk, admin compromise, exploit in progress.  
   - Medium: suspicious probing, minor configuration drift.  
   - Low: benign anomalies (e.g., dust transactions).

2. **Contain**  
   - If pausable contract → call `pause()` (multisig required).  
   - If upgradeable → prepare hotfix implementation and deploy through timelock if available.

3. **Investigate**  
   - Replay the attack locally using forked state (Hardhat, Ganache).  
   - Trace the transaction on XDCScan’s internal transaction tab.

4. **Communicate**  
   - Notify users via official channels (Discord, Twitter).  
   - File an incident report with XDC Foundation if network‑level anomalies.

5. **Recover & Improve**  
   - Apply patch, test thoroughly, deploy upgrade.  
   - Update monitoring rules to detect similar attempts earlier.

## Checklist for Ongoing Monitoring

| ✅ | Item | Frequency |
|----|------|-----------|
| ☐ | Check contract balance for unexpected changes | Per block (automated) |
| ☐ | Review admin/owner transaction logs | Daily |
| ☐ | Verify implementation address (proxy contracts) | Weekly |
| ☐ | Reconcile total supply vs. mint/burn events | Weekly |
| ☐ | Test pausing mechanism (if implemented) | Monthly |
| ☐ | Review and update notification thresholds | Monthly |
| ☐ | Rotate monitoring service API keys | Quarterly |
| ☐ | Simulate major attacks against current state | Quarterly |

## Periodic Review Cadence

- **Daily:** automated alerts, review any flags.
- **Weekly:** manual review of admin actions, event logs, and unusual transactions.
- **Monthly:** full monitoring configuration audit, update rule thresholds.
- **Quarterly:** simulation of exploit scenarios, test incident response runbook.

---

> **Remember:** Monitoring is only effective if alerts are seen and acted upon. Integrate notifications into your team’s existing communication tool (Slack, Discord, email) and assign a rotating “monitor watcher” shift for high‑value contracts.

*Last updated: 2026‑05‑30 | XDC Network Security Documentation*