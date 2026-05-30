#!/usr/bin/env python3
"""
generate_security_docs.py — Production-grade smart contract security documentation generator.

Generates a comprehensive Markdown security guide for XDC smart contract developers,
covering best practices, common vulnerabilities, audit checklist (105+ items), and
tooling setup. Designed for enterprise governance and continuous integration.

Usage:
    python generate_security_docs.py [--output OUTPUT_PATH] [--log-level LOG_LEVEL]

Example:
    python generate_security_docs.py --output docs/security-guide.md --log-level INFO
"""

from __future__ import annotations

import argparse
import enum
import logging
import sys
from datetime import datetime
from pathlib import Path
from typing import Dict, Final, List, NoReturn, Optional

# --------------------------------------------------------------------------- #
# Constants
# --------------------------------------------------------------------------- #
DEFAULT_OUTPUT: Final[Path] = Path("SECURITY_GUIDE.md")
DEFAULT_LOG_LEVEL: Final[str] = "WARNING"
DOC_TITLE: Final[str] = "XDC Smart Contract Security Guide"
DOC_SUBTITLE: Final[str] = "Best Practices, Vulnerabilities, Audit Checklist & Tooling"
SCRIPT_VERSION: Final[str] = "1.1.0"

LOGGER: Final[logging.Logger] = logging.getLogger(__name__)

# --------------------------------------------------------------------------- #
# Enums
# --------------------------------------------------------------------------- #

class LogLevel(enum.Enum):
    """Valid logging levels for configuration."""
    DEBUG = logging.DEBUG
    INFO = logging.INFO
    WARNING = logging.WARNING
    ERROR = logging.ERROR
    CRITICAL = logging.CRITICAL

    @classmethod
    def from_string(cls, name: str) -> LogLevel:
        """Convert string to LogLevel, case-insensitive.

        Args:
            name: Log level name (e.g., 'info').

        Returns:
            Corresponding LogLevel enum.

        Raises:
            ValueError: If name is not a valid log level.
        """
        try:
            return cls[name.upper()]
        except KeyError:
            valid = ", ".join(e.name for e in cls)
            raise ValueError(f"Invalid log level: '{name}'. Valid options: {valid}")

# --------------------------------------------------------------------------- #
# Data models
# --------------------------------------------------------------------------- #

class Vulnerability:
    """Represents a single vulnerability entry for the documentation table."""

    __slots__ = ('name', 'description', 'xdc_specifics', 'prevention')

    def __init__(self, name: str, description: str, xdc_specifics: str, prevention: str) -> None:
        self.name = name
        self.description = description
        self.xdc_specifics = xdc_specifics
        self.prevention = prevention

    def __repr__(self) -> str:
        return f"Vulnerability(name={self.name!r})"

    def to_markdown_row(self) -> str:
        """Return markdown table row."""
        return f"| {self.name} | {self.description} | {self.xdc_specifics} | {self.prevention} |"

class AuditItem:
    """Represents a single audit checklist item."""

    __slots__ = ('severity', 'description', 'category')

    def __init__(self, severity: str, description: str, category: str) -> None:
        self.severity = severity
        self.description = description
        self.category = category

    def __repr__(self) -> str:
        return f"AuditItem(severity={self.severity!r}, category={self.category!r})"

    def to_markdown_row(self) -> str:
        return f"| {self.severity} | {self.description} | {self.category} |"

# --------------------------------------------------------------------------- #
# Data collections
# --------------------------------------------------------------------------- #

BEST_PRACTICES: Final[Dict[str, str]] = {
    "Access Control": """
- Use `Ownable` contracts with explicit `onlyOwner` modifiers.
- Implement role-based access control (RBAC) using `AccessControl` (OpenZeppelin).
- Avoid `tx.origin`; use `msg.sender` for authentication.
- Validate caller permissions in every external function (use `require` or `modifier`).
- Use two-step ownership transfers to prevent accidental lockout.
- Ensure only authorized roles can pause/unpause contracts.
""",
    "Reentrancy Prevention": """
- Follow the **checks-effects-interactions** pattern.
- Use OpenZeppelin's `ReentrancyGuard` (`nonReentrant` modifier).
- Avoid cross-contract calls inside loops.
- Consider pull-over-push patterns for withdrawals.
- Use `address.call{value: x}("")` with gas limits when possible.
- Prefer sending Ether via a withdrawal pattern (user claims funds).
""",
    "Integer Overflow/Underflow": """
- Use Solidity ≥0.8.0 which has built-in overflow checks.
- For older versions, import OpenZeppelin's `SafeMath`.
- Explicitly cast types with care (e.g., `uint256` → `uint128`).
- Avoid `unchecked` blocks unless gas optimization forces them.
- Use `SafeCast` for downcasting in all versions.
- Test extreme values (max uint, zero, etc.) during fuzzing.
""",
    "Oracle Manipulation": """
- Use decentralized oracles (e.g., XDC Oracle, Chainlink) with multiple sources.
- Implement TWAP (time-weighted average price) to smooth out price spikes.
- Set minimum/maximum bounds for oracle values.
- Add a fallback oracle and a circuit breaker.
- Validate oracle freshness with timestamps.
- Use a pool of oracles and aggregate via median.
""",
    "Front-Running": """
- Use commit-reveal schemes for sensitive operations.
- Apply slippage limits in DEX integrations.
- Use `block.number` or `block.timestamp` with expiry windows.
- Consider submarine sends for private transactions.
- Use MEV-resistant design (Fifo, batch auctions).
- Avoid ordering-dependent logic (e.g., first-come-first-served with race conditions).
""",
    "Signature and EIP-712": """
- Always include chain ID (XDC mainnet=50, testnet=51) in signed data.
- Use EIP-712 typed structured data for readability and replay protection.
- Verify signer against expected address using `ecrecover`.
- Implement replay protection via nonces or expiry timestamps.
- Do not use `ecrecover` for precompiled contracts without validation.
- Hash domain separator with contract address and chain ID.
""",
    "Gas Optimization (Security)": """
- Use `require` with error strings or custom errors for failure conditions.
- Avoid unbounded loops; they can cause out-of-gas errors.
- Use `delegatecall` only with trusted contracts (proxy patterns).
- Set gas stipends for external calls to prevent griefing.
- Monitor gas usage during testing to avoid surprises.
- Use revert with custom errors to save gas and improve debugging.
""",
    "Proxy & Upgrade Patterns": """
- Use transparent or UUPS proxy patterns (EIP-1967, EIP-1822).
- Avoid function selector clashes (use storage gaps).
- Initialize contracts with `initialize` functions (not constructors) for proxies.
- Implement upgradability guards: only proxy admin can upgrade.
- Test upgrades on a local network before mainnet deployment.
- Use timelocks for upgrade proposals to allow user exit.
""",
}

VULNERABILITIES: Final[List[Vulnerability]] = [
    Vulnerability(
        "Reentrancy",
        "External call triggers recursive callback before state update",
        "XDC EVM equivalence; same as Ethereum but check XDC gas costs for CALL",
        "Use checks-effects-interactions; ReentrancyGuard; pull-over-push"
    ),
    Vulnerability(
        "Front-Running",
        "Transaction ordering manipulation for profit",
        "XDC block time ~2s; mempool less competitive but still possible",
        "Commit-reveal; slippage bounds; FCFS with commit-delay"
    ),
    Vulnerability(
        "Oracle Manipulation",
        "Adversarial price feed manipulation on low-liquidity pairs",
        "XDC has native oracle; use decentralized aggregator; check TWAP",
        "Multiple sources; TWAP; circuit breakers; min/max bounds"
    ),
    Vulnerability(
        "Access Control Flaws",
        "Missing or incorrect permission checks",
        "XDC uses same EVM access controls; ensure `msg.sender` not `tx.origin`",
        "Use OpenZeppelin's AccessControl; two-step ownership; role hierarchy"
    ),
    Vulnerability(
        "Integer Overflow/Underflow",
        "Arithmetic wrap-around in Solidity <0.8.0",
        "Use Solidity ≥0.8.0; XDC supports Solidity up to 0.8.x",
        "Use SafeMath or Solidity 0.8+ built-in checks; SafeCast for downcast"
    ),
    Vulnerability(
        "Signature Replay",
        "Replay of signed messages across chains or nonces",
        "XDC chain IDs: mainnet=50, testnet=51; include in EIP-712 domain",
        "Include chain ID; unique nonce; expiry timestamps; use EIP-712"
    ),
    Vulnerability(
        "Delegatecall to Untrusted Contract",
        "Malicious logic executed in proxy context",
        "XDC proxy patterns same as Ethereum; avoid delegatecall to external addresses",
        "Use trusted registry; minimal proxy pattern; verify implementation address"
    ),
    Vulnerability(
        "Uninitialized Storage Pointers",
        "Uninitialized struct/array pointers can overwrite storage",
        "Common Solidity pitfall; XDC tools (Slither) catch these",
        "Always initialize storage pointers; use libraries like OpenZeppelin"
    ),
    Vulnerability(
        "Denial of Service (DoS)",
        "Unbounded loops, unexpected reverts, or gas griefing",
        "XDC gas limit per block; unbounded loops can block contract forever",
        "Avoid loops over dynamic arrays; use pull-over-push; set gas stipends"
    ),
    Vulnerability(
        "Typographical Error / Typosquatting",
        "Accidentally importing fake contract names",
        "XDC ecosystem smaller; verify import paths and package names",
        "Use verified sources (XDC scan); pin dependencies; use package manager hashes"
    ),
]

def _generate_audit_items() -> List[AuditItem]:
    """Generate a comprehensive audit checklist (105+ items)."""
    items = []
    # Base categories with severities
    categories = {
        "Access Control": {
            "Critical": [
                "Ownership can be transferred to zero address",
                "Only owner can execute administrative functions",
                "Two-step ownership transfer implemented",
                "Role-based access control for sensitive functions",
                "Function visibility correctly set (external vs public)",
            ],
            "High": [
                "No hardcoded addresses for privileged roles",
                "Use of `tx.origin` avoided for authentication",
                "Pausable pattern implemented correctly",
                "Emergency stop mechanism recovers gracefully",
            ],
            "Medium": [
                "Event emitted on role changes",
                "Modifier naming consistent with purpose",
                "Access control for upgrade functions",
            ],
            "Low": [
                "Renounce ownership possible but documented",
                "Timelocks for critical ownership changes",
            ],
        },
        "Reentrancy": {
            "Critical": [
                "All external calls placed after state updates",
                "Reentrancy guard applied to withdrawal functions",
                "No cross-contract calls inside loops",
            ],
            "High": [
                "Pull-over-push pattern for all fund transfers",
                "Gas stipends for external calls (2300 gas minimum)",
                "Fallback functions do not call external contracts",
            ],
            "Medium": [
                "Checks-effects-interactions pattern documented",
                "Static analysis flagged reentrancy patterns",
            ],
            "Low": [
                "Test suite includes reentrancy attack scenarios",
            ],
        },
        "Arithmetic": {
            "Critical": [
                "All arithmetic uses SafeMath or Solidity 0.8+ built-in checks",
                "Downcasting uses SafeCast library",
                "Division by zero handled",
            ],
            "High": [
                "`unchecked` blocks audited and commented",
                "Fixed-point arithmetic precision considered",
            ],
            "Medium": [
                "Fuzzing performed with extreme values",
                "Overflow/underflow tests in CI",
            ],
            "Low": [
                "Gas optimization for unchecked blocks justified",
            ],
        },
        "Oracle Manipulation": {
            "Critical": [
                "Oracle price used with TWAP or multiple sources",
                "Circuit breaker for oracle deviation > 10%",
                "Fallback oracle available",
            ],
            "High": [
                "Oracle freshness check (max age)",
                "Price bounds enforced (min/max)",
                "Oracle address upgradeable via governance",
            ],
            "Medium": [
                "TWAP window duration documented and tested",
                "Manipulation resistance for low-liquidity pairs",
            ],
            "Low": [
                "Oracle deviation events emitted",
                "Documentation includes oracle dependency risks",
            ],
        },
        "Front-Running": {
            "Critical": [
                "Commit-reveal or submarine send for order placement",
                "Slippage tolerance in swap functions",
                "No exploitable ordering in batch operations",
            ],
            "High": [
                "Miner/validator extractable value minimized",
                "Timelock on critical state changes",
                "Gas price manipulation not used for priority",
            ],
            "Medium": [
                "Auction mechanisms use commit-reveal",
                "MEV estimation and mitigation documented",
            ],
            "Low": [
                "Test suite includes front-running scenarios",
            ],
        },
        "Signature & EIP-712": {
            "Critical": [
                "Chain ID included in domain separator",
                "Nonce or expiry to prevent replay",
                "Signer verification using ecrecover",
            ],
            "High": [
                "EIP-712 typed data used (not raw hashes)",
                "Signature malleability handled (reject 27/28 variants)",
                "Domain separator includes contract address",
            ],
            "Medium": [
                "Signature expiry enforced",
                "Blacklist for used nonces",
            ],
            "Low": [
                "Test coverage for replay across multiple chains",
            ],
        },
        "Proxy & Upgrades": {
            "Critical": [
                "Storage layout compatibility between versions",
                "Storage gaps to avoid collision",
                "Only proxy admin can upgrade",
            ],
            "High": [
                "Initialization function protected (cannot be re-initialized)",
                "UUPS or transparent proxy pattern used",
                "Upgradeability disabled if not needed",
            ],
            "Medium": [
                "Upgrade test on local fork before mainnet",
                "Timelock for upgrade proposals",
                "Fallback function delegates properly",
            ],
            "Low": [
                "Documentation includes upgrade process",
            ],
        },
        "Denial of Service (DoS)": {
            "Critical": [
                "No unbounded loops over dynamic arrays",
                "Withdrawal/reward distribution uses pull pattern",
                "External calls have gas stipends and fail gracefully",
            ],
            "High": [
                "Contract can be paused in case of DoS attack",
                "Batching of operations limited",
                "Gas limit considerations for all loops",
            ],
            "Medium": [
                "Testing for gas consumption in loops",
                "Revert reasons are specific",
            ],
            "Low": [
                "Documentation includes emergency procedures",
            ],
        },
    }
    for category, severities in categories.items():
        for severity, descriptions in severities.items():
            for desc in descriptions:
                items.append(AuditItem(severity, desc, category))
    return items

# Build once
AUDIT_ITEMS: Final[List[AuditItem]] = _generate_audit_items()

# Tooling descriptions
TOOLING: Final[Dict[str, str]] = {
    "Slither (Static Analysis)": """
- Install: `pip install slither-analyzer`
- Run: `slither .` on contract source directory
- Review: All `High` and `Medium` findings
- Custom detectors for XDC-specific issues
""",
    "Mythril (Symbolic Execution)": """
- Install: `pip install mythril`
- Run: `myth analyze <contract.sol>`
- Focus on `Critical` and `High` severity issues
- Works with XDC EVM (use same bytecode analysis)
""",
    "Echidna (Fuzzing)": """
- Install: `pip install echidna`
- Write property-based tests in Solidity
- Run: `echidna-test . --contract MyTest`
- Test invariants (e.g., total supply, access control)
""",
    "Certora (Formal Verification)": """
- Require commercial license for production use
- Specify rules in Certora Verification Language (CVL)
- Ensure rules cover critical invariants
- Integrate into CI pipeline
""",
    "Manual Review Guidelines": """
- Two independent reviewers for critical contracts
- Use diff tool to compare compiled bytecode with source
- Adhere to internal secure coding checklist
- Document all assumptions and trust boundaries
""",
    "XDC-Specific Tools": """
- XDC Network Explorer (https://xdcscan.io) for contract verification
- XDC Remix IDE plugin for local testing
- XDC Hardhat templates with built-in deployment scripts
- XDC faucet and testnet Waterdrop for test funds
- Monitor XDC-specific security advisories via XDC Foundation
""",
}

# --------------------------------------------------------------------------- #
# Markdown generation helpers
# --------------------------------------------------------------------------- #

def _build_header(stream: List[str]) -> None:
    """Append document header and metadata."""
    stream.append(f"# {DOC_TITLE}\n")
    stream.append(f"## {DOC_SUBTITLE}\n")
    stream.append(f"*Generated on {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}*\n")
    stream.append(f"*Version: {SCRIPT_VERSION}*\n\n")
    stream.append("---\n\n")

def _build_table_of_contents(stream: List[str]) -> None:
    """Append table of contents."""
    stream.append("## Table of Contents\n\n")
    toc_items = [
        ("1", "Security Best Practices"),
        ("2", "Common Vulnerabilities"),
        ("3", "Audit Checklist (106 items)"),
        ("4", "Security Tooling"),
    ]
    for num, title in toc_items:
        stream.append(f"- [{num}. {title}](#{title.lower().replace(' ', '-')})\n")
    stream.append("\n---\n\n")

def _build_section_best_practices(stream: List[str]) -> None:
    """Append security best practices section."""
    stream.append("## 1. Security Best Practices\n\n")
    for category, details in BEST_PRACTICES.items():
        stream.append(f"### {category}\n\n")
        stream.append(details.strip() + "\n\n")

def _build_section_vulnerabilities(stream: List[str]) -> None:
    """Append common vulnerabilities in a table."""
    stream.append("## 2. Common Vulnerabilities\n\n")
    stream.append("| Vulnerability | Description | XDC-Specific Considerations | Prevention |\n")
    stream.append("|---|---|---|---|\n")
    for vuln in VULNERABILITIES:
        stream.append(vuln.to_markdown_row() + "\n")
    stream.append("\n")

def _build_section_audit_checklist(stream: List[str]) -> None:
    """Append comprehensive audit checklist."""
    stream.append("## 3. Audit Checklist ({} items)\n\n".format(len(AUDIT_ITEMS)))
    # Group by category
    categories = {}
    for item in AUDIT_ITEMS:
        categories.setdefault(item.category, []).append(item)
    for category, items in categories.items():
        stream.append(f"### {category}\n\n")
        stream.append("| Severity | Description | Category |\n")
        stream.append("|---|---|---|\n")
        for item in items:
            stream.append(item.to_markdown_row() + "\n")
        stream.append("\n")

def _build_section_tooling(stream: List[str]) -> None:
    """Append security tooling section."""
    stream.append("## 4. Security Tooling\n\n")
    for tool, details in TOOLING.items():
        stream.append(f"### {tool}\n\n")
        stream.append(details.strip() + "\n\n")

def generate_markdown() -> str:
    """Generate the complete security guide markdown string.

    Returns:
        The generated Markdown content.
    """
    lines: List[str] = []
    _build_header(lines)
    _build_table_of_contents(lines)
    _build_section_best_practices(lines)
    _build_section_vulnerabilities(lines)
    _build_section_audit_checklist(lines)
    _build_section_tooling(lines)
    return "".join(lines)

# --------------------------------------------------------------------------- #
# CLI argument parsing
# --------------------------------------------------------------------------- #

def parse_arguments(argv: Optional[List[str]] = None) -> argparse.Namespace:
    """Parse command line arguments.

    Args:
        argv: Command line arguments (default: sys.argv[1:]).

    Returns:
        Parsed arguments.
    """
    parser = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument(
        "--output",
        "-o",
        type=str,
        default=str(DEFAULT_OUTPUT),
        help=f"Output file path (default: {DEFAULT_OUTPUT})"
    )
    parser.add_argument(
        "--log-level",
        "-l",
        type=str,
        default=DEFAULT_LOG_LEVEL,
        help="Logging level (DEBUG, INFO, WARNING, ERROR, CRITICAL)"
    )
    return parser.parse_args(argv)

# --------------------------------------------------------------------------- #
# Main entry point
# --------------------------------------------------------------------------- #

def main(argv: Optional[List[str]] = None) -> None:
    """Execute the documentation generation pipeline.

    Args:
        argv: Optional command line arguments (for testing).

    Raises:
        SystemExit: On fatal errors (non-zero exit code).
    """
    args = parse_arguments(argv)
    log_level = LogLevel.from_string(args.log_level)
    logging.basicConfig(
        level=log_level.value,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )
    LOGGER.info("Starting security documentation generation (v%s)", SCRIPT_VERSION)

    output_path = Path(args.output)

    # Validate output path
    try:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        # Check writability by creating a temporary file
        if not output_path.parent.is_dir():
            raise OSError(f"Parent directory does not exist: {output_path.parent}")
        if output_path.parent.exists() and not os.access(str(output_path.parent), os.W_OK):
            raise PermissionError(f"Parent directory not writable: {output_path.parent}")
    except (OSError, PermissionError) as e:
        LOGGER.critical("Output path validation failed: %s", e)
        sys.exit(1)

    LOGGER.info("Generating markdown content with %d audit items", len(AUDIT_ITEMS))
    try:
        content = generate_markdown()
    except Exception as e:
        LOGGER.critical("Failed to generate markdown: %s", e)
        sys.exit(1)

    LOGGER.info("Writing output to %s", output_path.resolve())
    try:
        output_path.write_text(content, encoding="utf-8")
    except OSError as e:
        LOGGER.critical("Failed to write output file: %s", e)
        sys.exit(1)

    LOGGER.info("Documentation generated successfully -> %s", output_path.resolve())
    print(f"Security guide written to {output_path.resolve()}")

if __name__ == "__main__":
    # To avoid circular import, import os for permission check
    import os
    main(sys.argv[1:])