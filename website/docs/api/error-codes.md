---
title: API Error Codes
---

# API Error Codes

This page lists common error codes returned by the XDC JSON-RPC and WebSocket APIs, along with their meanings and troubleshooting steps.

## Standard JSON-RPC Error Codes

| Code   | Message           | Description                                                                 |
| ------ | ----------------- | --------------------------------------------------------------------------- |
| `-32700` | Parse error       | Invalid JSON was received by the server.                                    |
| `-32600` | Invalid request   | The JSON sent is not a valid Request object.                                |
| `-32601` | Method not found  | The method does not exist or is not available.                              |
| `-32602` | Invalid params    | Invalid method parameter(s).                                                |
| `-32603` | Internal error    | Internal JSON-RPC error.                                                    |
| `-32000` | Server error      | Generic server-side error.                                                  |
| `-32001` | Resource not found| Requested resource (block, transaction, etc.) was not found.                |
| `-32002` | Resource unavailable| The requested resource is temporarily unavailable.                        |
| `-32003` | Transaction rejected| The transaction was rejected by the node.                                 |
| `-32004` | Method not supported| The JSON-RPC method is not supported on this endpoint.                    |
| `-32005` | Limit exceeded    | Request limit exceeded (e.g., too many requests or too large a range).      |
| `-32006` | JSON-RPC version not supported | The requested JSON-RPC version is not supported.                   |

## EVM / Execution Error Codes

These codes are typically returned in the `data` field of an error response during `eth_call`, `eth_estimateGas`, or transaction execution.

| Code         | Description                                                                  |
| ------------ | ---------------------------------------------------------------------------- |
| `3`          | Execution reverted. The `data` field contains the raw revert reason.         |
| `-32000`     | Execution error such as "gas required exceeds allowance" or "invalid opcode". |

## WebSocket-Specific Codes

| Code   | Description                                                                  |
| ------ | ---------------------------------------------------------------------------- |
| `1000` | Normal closure.                                                              |
| `1006` | Abnormal closure — usually caused by a network issue or server restart.      |
| `1011` | Internal server error.                                                       |
| `1012` | Service restart — client should reconnect.                                   |

## Common Troubleshooting

- **`-32602` Invalid params**: Verify parameter types and order match the method definition.
- **`-32003` Transaction rejected**: Check gas price, nonce, sender balance, and chain ID.
- **`3` Execution reverted**: Decode the revert reason from the `data` field using the contract ABI.
- **`-32000` Server error**: Retry the request; if it persists, check node status or use a different RPC endpoint.
