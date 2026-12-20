---
sidebar_position: 7
---

# Security Features

## Decentralized Validation

The Soldier Nodes communicate only through transaction notes on the Aramid chain, an Algorand-based application-specific chain. There is no separate peer-to-peer network. Each node independently verifies every transfer against its own nodes of the source chain before it signs, which reduces the risk of collusion or manipulation.

- **Authenticated Messages**: Every message between Soldiers is a signed transaction on the Aramid chain, so its sender is authenticated and it cannot be changed afterwards. The messages are public.
- **Multi-Signature Releases**: A release needs the signatures of N out of M Soldiers. On AVM chains it is a native multisignature transaction (Ed25519 keys). On EVM chains the bridge contract checks each Soldier's ECDSA (secp256k1) signature over a keccak256 hash of the release (EIP-191 `personal_sign`).
- **Fault Tolerance**: The protocol remains operational when individual nodes go offline, as long as enough Soldiers are available to sign.

## Kill Switch

The bridge can be paused with a kill switch. Designated freezers and the Soldiers can publish a freeze message on the Aramid chain, which stops all Soldiers from signing; signing resumes when enough Soldiers publish an unfreeze.

## Transaction Finality and Resilience

Aramid's bridge utilizes a lock-and-release mechanism to ensure the secure transfer of tokens between chains. When a user locks tokens on the source chain, the Soldiers validate the transaction and execute the corresponding release on the destination chain.

- **Automated Retry Mechanism**: The Soldiers automatically retry releases that fail temporarily, so that users do not lose funds due to temporary failures in the release process.
- **Reverting Failed Transfers**: If a transfer cannot be released, the Soldiers can revert it after a waiting period. See [Revert Failed Transactions](/docs/node-operators/revert-failed-transactions).
