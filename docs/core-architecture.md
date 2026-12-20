---
sidebar_position: 4
---

# Core Architecture

## Soldier Nodes (Validators)

Soldier Nodes are the decentralized validators that power the Aramid Bridge. They ensure the integrity and security of cross-chain transactions by performing the following tasks:

- Monitoring lock transactions on the source chain.
- Re-verifying each transfer independently against their own nodes of the source chain before they sign it.
- Validating signatures from other Soldiers.
- Submitting release transactions to the destination chain once enough Soldiers have signed.

Each Soldier Node operates autonomously. Soldiers communicate only through transaction notes on the Aramid chain; there is no separate peer-to-peer network. No soldier trusts what another soldier sends: each one checks a transfer against the source chain on its own before it adds its signature. No single node controls the validation process, which improves fault tolerance and removes single points of failure.

## Multi-Signature Consensus Mechanism

A key security feature of Aramid is its N-of-M multi-signature (multisig) mechanism. A release can only be executed if a predefined number of Soldier Nodes sign it. This ensures that:

- No single node can unilaterally approve or process a transaction.
- A minimum number of signatures (N out of M Soldiers) is required for critical operations, such as releasing tokens and governance updates.

Each Soldier signs with its own key. The signatures are collected and checked one by one; they are not combined into a threshold signature.

## Cryptographic Security

The signatures depend on the destination chain:

- **AVM chains** (Algorand, Voi, Aramid chain): a release is a multisignature transaction of the chain's native multisig accounts (version 1), signed with the Soldiers' Ed25519 keys. The chain itself checks the signatures.
- **EVM chains**: each Soldier signs an ECDSA (secp256k1) signature over a keccak256 hash of the release, in the EIP-191 `personal_sign` format. The bridge contract checks the signatures and the required number of signers before it releases tokens.

## Kill Switch

The bridge can be paused with a kill switch. Designated freezers and the Soldiers can publish a freeze message on the Aramid chain, which stops all Soldiers from signing; signing resumes when enough Soldiers publish an unfreeze.
