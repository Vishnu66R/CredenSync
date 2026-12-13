# CredenSync

**Privacy-Preserving Blockchain Credential Authentication with Multimodal AI and Zero-Knowledge Proofs**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Blockchain: Polygon](https://img.shields.io/badge/Blockchain-Polygon-8247E5.svg)](https://polygon.technology/)
[![ZK: Circom + SnarkJS](https://img.shields.io/badge/ZK--Proofs-Circom%20%7C%20SnarkJS-00B4D8.svg)](https://docs.circom.io/)
[![AI: PyTorch](https://img.shields.io/badge/AI-PyTorch%20%7C%20OpenCV-EE4C2C.svg)](https://pytorch.org/)

---

## Overview

**CredenSync** is a decentralized, domain-agnostic Verifiable Digital Credential framework built on an **"Audit-First, Anchor-Later"** paradigm. It bridges Multimodal AI document forensics, blockchain immutability, and client-side Zero-Knowledge Proofs (zk-SNARKs) to solve the **Triad of Trust** in digital credentialing:

1. **The Pre-Mint Verification Gap:** Standard blockchain registries blindly anchor forged uploads ("Garbage-In, Garbage-Out"). CredenSync screens documents using AI forensics *before* on-chain minting.
2. **The Privacy Paradox:** Traditional verification forces holders to expose full transcripts and PII to prove a single attribute. CredenSync enables client-side zk-SNARK selective disclosure (e.g., proving `CGPA >= 8.0` with zero PII leakage).
3. **Manual Verification Latency:** Replaces slow registrar checks with sub-second on-chain proof verification and gas-efficient $O(1)$ Dynamic Merkle Accumulator revocation.

---

## System Architecture

CredenSync operates as a 4-tier pipeline:

1. **Pre-Mint AI Forensics Layer (The Gatekeeper):** A CNN + OCR pipeline inspects uploaded certificates for spliced seals, typography inconsistencies, and metadata mismatches prior to issuance.
2. **Decentralized Storage & Ledger Layer (The Vault):** Verified documents are AES-encrypted and stored off-chain on IPFS. Only the lightweight 32-byte Content Identifier (CID) hash is anchored to a Polygon smart contract.
3. **Zero-Knowledge Privacy Engine (Client-Side Prover):** Holders generate Groth16 zk-SNARK proofs ($\pi$) locally in the browser using Circom and SnarkJS to verify eligibility thresholds without exposing raw transcripts.
4. **Verification & Revocation Layer (The Admin Engine):** Third-party verifiers validate proofs on-chain in sub-seconds. Issuing institutions use W3C-compliant DIDs to update an on-chain revocation Merkle root in constant time.

---

## Tech Stack

| Layer | Technologies | Role in CredenSync |
| :--- | :--- | :--- |
| **AI Forensics** | Python, PyTorch, OpenCV, EasyOCR | Extracts spatial layout features and OCR metadata to detect visual tampering pre-mint. |
| **Blockchain Ledger** | Solidity, Hardhat, Polygon Testnet, IPFS | Anchors verified CID hashes on-chain and stores encrypted payloads off-chain. |
| **Cryptography** | Circom, SnarkJS, Groth16 | Compiles arithmetic constraint circuits and generates client-side ZK proofs. |
| **Full-Stack** | React.js, Ethers.js, FastAPI | High-speed backend routing and role-based web portals (Issuer, Holder, Verifier). |

---

## Repository Structure

```text
CredenSync/
├── ai-forensics/      # FastAPI service, CNN tampering detector, EasyOCR pipeline
├── blockchain/        # Solidity smart contracts (mint, verify, Merkle revoke) & Hardhat tests
├── zk-circuits/       # Circom threshold circuits & SnarkJS proof generation scripts
├── frontend/          # React.js dApp (Issuer, Student Wallet, Verifier dashboards)
└── docs/              # System diagrams, VoS survey, and project documentation
