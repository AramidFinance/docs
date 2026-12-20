---
sidebar_position: 8
---

# Fee Structure

## Aramid Fee

The Aramid fee is 0.1% of the transferred amount. It is a percentage, not a fixed fee: it grows with the size of the transfer. The fee is paid in the token you bridge, on the source chain.

- The 0.1% is taken of the net amount, the amount that is bridged after the fee.
- For transfers from AVM chains (Algorand, Voi, Aramid chain), the net amount is also at most the total sent divided by 1.001, rounded down. In practice this is the same 0.1%.
- All bridge amount calculations round down (truncate), never up.

The fee configuration of each route is published in the bridge configuration and can change. See the [AI Agent / MCP Integration guide](/docs/developers/ai-agent-integration) for the exact formulas the soldier nodes use to validate fees and rounding.

## Gas Fees

In addition to the Aramid fee, users must also pay network gas fees to cover the cost of executing the transaction on the specific blockchain. These gas fees are determined by the underlying blockchain network (e.g., Ethereum) and can fluctuate based on:

- Network congestion
- Transaction complexity
