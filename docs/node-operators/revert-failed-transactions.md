---
sidebar_position: 2
---

# Reverting Failed Transactions

Sometimes a transfer cannot be released on the destination chain, for example because the recipient is not opted in to the destination asset. The Soldiers resolve such a transfer: they either complete it on the destination chain or return the tokens on the source chain. This is called a reversal.

## How a Reversal Works

Reversals are done with the reversal tooling of the soldier app. Nobody uses a wallet for it.

1. **Create**: one Soldier creates a reversal payload for the failed transfer.
2. **Verify and co-sign**: every other Soldier checks the payload independently, against its own nodes of the chains, before it adds its signature. A Soldier refuses to sign when the transfer was already released or reverted, or when the payload does not match the chain data.
3. **Execute**: once enough Soldiers have signed (N out of M, as for a normal release), the reversal is submitted.

A transfer is paid out once: by its normal release or by a reversal, never by both.

## Waiting Period

A reversal is possible only after a waiting period after the lock. The normal release and its automatic retries come first; only a transfer that can no longer be released normally is reverted.

## Key Safety

Never import a Soldier key or mnemonic into a wallet or any other application. Soldier keys are used only by the soldier app on the Soldier's own host.

## For Users

If your transfer has failed, open a ticket as described on the [Support](/docs/support) page and include the transaction ID of your source transaction.
