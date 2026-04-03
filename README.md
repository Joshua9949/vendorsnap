# VendorSnap

Pick the stronger supplier without waiting for a committee meeting.

Contract: [https://studio.genlayer.com/contracts?import-contract=0x5ec5bAca3873A95ee4046cA6c13cEEA81c872D74](https://studio.genlayer.com/contracts?import-contract=0x5ec5bAca3873A95ee4046cA6c13cEEA81c872D74)

## What this app is

VendorSnap is a supplier selection board for procurement, ops, and technology buyers. Paste the supplier proposal and the sourcing requirements. The contract gives a consensus-backed go, review, or no-go with the key fit gaps.

## The problem it solves

Vendor decisions drag because requirements, tradeoffs, and red flags are split across docs and meetings. VendorSnap reduces the choice to one structured onchain recommendation with the exact fit gaps.

## How the product works

1. Connect a browser wallet on GenLayer Studionet.
2. Paste vendor proposal or capability summary.
3. Paste sourcing requirements and must-haves.
4. Sign one write transaction to the intelligent contract.
5. Wait for the contract to return the structured result.
6. Read the verdict, score, reasons, and next action in the UI.

## What the contract decides

The contract performs this judgment onchain:

> Compare the vendor proposal to the sourcing requirements and decide whether it should be approved, reviewed, or rejected.

Returned fields:

- headline
- verdict
- score
- reasons
- next_action
- proof_of_advantage

The verdict is always APPROVE, REVIEW, or REJECT. The score is an integer from 0 to 100, and the reasons array is always kept short enough to read instantly.

## Why GenLayer is necessary here

The contract is comparing a supplier proposal against sourcing requirements and producing a consensus-backed verdict. That comparative decision is the product, not just a record written after the fact.

Consensus mode: **Comparative equivalence**

Validators compare the same case and must converge on the same verdict. Small score variation is allowed, but the final decision cannot drift. This fits ranking, matching, proposal review, and other judgment-heavy comparisons.

## Example input shape

Vendor proposal or capability summary:

~~~text
Vendor offers 14 day onboarding, SOC2, 99.95% uptime, shared Slack support, and usage-based pricing...
~~~

Sourcing requirements and must-haves:

~~~text
Need sub-30 day launch, audit logs, fixed annual budget option, multi-region hosting, and enterprise support.
~~~

## Important files

- contracts/vendorsnap.py: intelligent contract
- deploy/001_deploy.mjs: deployment script for Studionet
- src/App.tsx: browser UI
- src/lib/genlayer.ts: wallet connection and contract calls
- src/appConfig.ts: app task, copy, placeholders, and mode

## Run locally

1. pnpm install
2. Ensure .env.local contains VITE_CONTRACT_ADDRESS=0x5ec5bAca3873A95ee4046cA6c13cEEA81c872D74
3. Ensure .env.local contains VITE_GENLAYER_RPC_URL=https://studio.genlayer.com/api
4. pnpm dev
5. Open the app in a browser with Rabby, MetaMask, or another injected wallet that can switch to GenLayer Studionet.

## Deployed contract

- Address: 0x5ec5bAca3873A95ee4046cA6c13cEEA81c872D74
- Studio import: [https://studio.genlayer.com/contracts?import-contract=0x5ec5bAca3873A95ee4046cA6c13cEEA81c872D74](https://studio.genlayer.com/contracts?import-contract=0x5ec5bAca3873A95ee4046cA6c13cEEA81c872D74)
