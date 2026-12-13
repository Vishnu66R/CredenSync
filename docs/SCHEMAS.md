# CredenSync — System Data Models, Cryptographic Schemas & API Contracts

**Version:** 1.0 (Phase 1 Architecture Baseline)  
**Paradigm:** Audit-First, Anchor-Later Decentralized Credential Framework  
**Modules Covered:** `blockchain/` · `ai-forensics/` · `zk-circuits/` · `frontend/`

---

## 1. Decentralized Storage Split (On-Chain vs. Off-Chain)

CredenSync replaces centralized SQL tables with a hybrid decentralized storage architecture to prevent state bloat, minimize Polygon gas fees, and comply with data privacy mandates (GDPR / DPDP Act):

| Storage Layer | Technology | Data Stored | Mutability & Privacy |
| :--- | :--- | :--- | :--- |
| **On-Chain Ledger** | Solidity on Polygon Amoy (`Chain ID: 80002`) | Issuer whitelist, 32-byte IPFS CID hashes, and `revocationMerkleRoot` | Immutable ledger pointers; zero PII stored on-chain |
| **Off-Chain Vault** | IPFS (via Pinata) | AES-256-GCM encrypted Verifiable Credential JSON + document payload | Content-addressed (`Qm...` / `bafy...`); encrypted at rest |
| **Client-Side Prover** | Browser Local Storage / IndexedDB | Holder's W3C DID private key, decrypted credential, and ZK witness inputs | Remains strictly on the Credential Holder's device |

---

## 2. Smart Contract State & Interface Schema (`blockchain/contracts/CredenSync.sol`)

The smart contract acts as a lightweight cryptographic trust anchor and $O(1)$ revocation accumulator.

### 2.1 On-Chain State Variables
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ICredenSync {
    // 1. Whitelist of authorized issuing institutions (mapped to W3C DID controllers)
    function authorizedIssuers(address issuer) external view returns (bool);

    // 2. Maps each 32-byte SHA-256 digest of an IPFS CID to its issuing authority
    function anchoredCIDHash(bytes32 cidHash) external view returns (address);

    // 3. Single 32-byte Merkle root representing all revoked credentials (O(1) storage)
    function revocationMerkleRoot() external view returns (bytes32);

    // Core Executable Functions
    function registerIssuer(address issuer, string calldata issuerDid) external;
    function mintCredential(bytes32 cidHash) external;
    function revokeCredential(bytes32 newMerkleRoot) external;
    function verifyZKProof(
        uint256[2] calldata a,
        uint256[2][2] calldata b,
        uint256[2] calldata c,
        uint256[] calldata publicSignals
    ) external view returns (bool);

    // Events for Frontend & Indexer Synchronization
    event CredentialAnchored(bytes32 indexed cidHash, address indexed issuer, uint256 timestamp);
    event RevocationRootUpdated(bytes32 indexed oldRoot, bytes32 indexed newRoot, uint256 timestamp);
}
```

---

## 3. Off-Chain IPFS Metadata Schema (W3C Verifiable Credential)

Before pinning to IPFS, the plaintext credential JSON is encrypted using **AES-256-GCM** so unauthorized nodes cannot read the raw attributes.

### 3.1 Encrypted IPFS Envelope (Stored on Public IPFS)
```json
{
  "protocol": "CredenSync-v1",
  "encryption": {
    "algorithm": "AES-256-GCM",
    "iv": "9f86d081884c7d659a2feaa0",
    "authTag": "4b227777d4dd1fc61c6f884f48641d02"
  },
  "ciphertext": "U2FsdGVkX1+9xK8mP2vL0qR7wT4nZ1yB6cH3jF5gD8sA...",
  "aiAuditReceipt": {
    "integrityScore": 0.994,
    "verdict": "AUTHENTIC",
    "auditorSignature": "0x8a3f91c2e7b04d65..."
  }
}
```

### 3.2 Decrypted Credential Payload (Held Locally by Credential Holder)
```json
{
  "@context": [
    "[https://www.w3.org/2018/credentials/v1](https://www.w3.org/2018/credentials/v1)",
    "[https://credensync.org/schemas/v1](https://credensync.org/schemas/v1)"
  ],
  "id": "urn:uuid:7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "type": ["VerifiableCredential", "DomainQualificationCredential"],
  "issuer": {
    "id": "did:polygon:amoy:0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db",
    "name": "APJ Abdul Kalam Technological University"
  },
  "issuanceDate": "2026-07-15T10:30:00Z",
  "credentialSubject": {
    "id": "did:polygon:amoy:0x7F4c891A2b3C4d5E6f7A8b9C0d1E2f3A4b5C9A2E",
    "domain": "ACADEMIC_DEGREE",
    "privateAttributes": {
      "holderName": "Arjun Menon",
      "registrationId": "KTU22CS041",
      "metricValue": 874,
      "metricScale": "CGPA_X100",
      "salt": "294817263540192837465"
    }
  },
  "revocation": {
    "merkleLeafIndex": 14,
    "leafHash": "0x2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae"
  }
}
```

---

## 4. FastAPI Microservice REST Contracts (`ai-forensics/`)

Base URL (Local Development): `http://127.0.0.1:8000/api/v1`

### 4.1 `POST /api/v1/audit` — Pre-Mint Multimodal AI Forensics
Inspects an uploaded document scan (`.pdf`, `.png`, `.jpg`) using PyTorch CNN spatial analysis and EasyOCR metadata cross-matching before allowing blockchain minting.

* **Request (`multipart/form-data`):**
  * `file`: Binary document image/PDF
  * `domain`: `"ACADEMIC_DEGREE" | "CORPORATE_EMPLOYMENT" | "FINTECH_KYC"`
  * `expected_issuer_did`: `"did:polygon:amoy:0x4B20..."`

* **Response (`200 OK` — Authentic Document):**
  ```json
  {
    "status": "AUTHENTIC",
    "allow_mint": true,
    "integrity_score": 0.994,
    "breakdown": {
      "seal_integrity": 0.994,
      "typography_consistency": 0.988,
      "ocr_metadata_match": 1.000
    },
    "extracted_fields": {
      "detected_name": "Arjun Menon",
      "detected_metric": 8.74,
      "document_hash_sha256": "0x9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
    },
    "anomalies": []
  }
  ```

* **Response (`200 OK` — Forged Document Blocked Pre-Mint):**
  ```json
  {
    "status": "FORGED",
    "allow_mint": false,
    "integrity_score": 0.342,
    "breakdown": {
      "seal_integrity": 0.312,
      "typography_consistency": 0.440,
      "ocr_metadata_match": 0.525
    },
    "extracted_fields": {},
    "anomalies": [
      {
        "type": "SPLICED_SEAL_ANOMALY",
        "confidence": 0.94,
        "bbox": [410, 620, 560, 770]
      },
      {
        "type": "TYPOGRAPHY_KERNING_MISMATCH",
        "confidence": 0.89,
        "bbox": [210, 315, 340, 360]
      }
    ]
  }
  ```

### 4.2 `POST /api/v1/anchor` — Encrypt, Pin to IPFS & Prepare Ledger Commitment
Encrypts an AI-approved credential payload, pins it to IPFS via Pinata, and returns the 32-byte CID hash for smart contract anchoring.

* **Request (`application/json`):**
  ```json
  {
    "credential_payload": { "...": "W3C Verifiable Credential JSON" },
    "ai_audit_signature": "0x8a3f91c2e7b04d65..."
  }
  ```

* **Response (`200 OK`):**
  ```json
  {
    "ipfs_cid": "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
    "cid_hash_bytes32": "0x7d5a99f603f231d53a4f39d1521f98d2e8bb279cf29bebfd0687dc98458e7f89",
    "encryption_iv": "9f86d081884c7d659a2feaa0",
    "contract_target": "0x5FbDB2315678afecb367f032d93F642f64180aa3"
  }
  ```

### 4.3 `POST /api/v1/verify` — Sub-Second Off-Chain/On-Chain Proof Verification
Validates a Groth16 zk-SNARK proof and verifies that its public `merkleRoot` matches the latest `revocationMerkleRoot` on Polygon Amoy.

* **Request (`application/json`):**
  ```json
  {
    "proof": {
      "pi_a": ["1482910...", "8392014...", "1"],
      "pi_b": [["9182736...", "4637281..."], ["1928374...", "5647382..."], ["1", "0"]],
      "pi_c": ["7382910...", "2938475...", "1"],
      "protocol": "groth16"
    },
    "publicSignals": [
      "1",
      "800",
      "0x4f8a9c2e1b7d3e6f5a0c8d2b4e1f7a9c3d5e8b2a1c4f6d8e0b2a4c6e8f0a2c4e"
    ]
  }
  ```

* **Response (`200 OK`):**
  ```json
  {
    "verified": true,
    "revoked": false,
    "predicate_satisfied": "metricValue >= 800",
    "verification_latency_ms": 340,
    "pii_exposed": false
  }
  ```

---

## 5. Zero-Knowledge Circuit Signal Schema (`zk-circuits/`)

Compiled with **Circom 2.x** and proved client-side in React using **SnarkJS (Groth16)**.

| Signal Name | Visibility | Type | Description |
| :--- | :--- | :--- | :--- |
| `attributeValue` | **Private** | `uint256` | Actual credential metric (e.g., `874` representing `8.74` CGPA) |
| `salt` | **Private** | `uint256` | Random 256-bit blinding factor preventing brute-force guessing |
| `merklePathElements[16]` | **Private** | `uint256[]` | Sibling hashes proving the credential leaf is not in the revoked tree |
| `threshold` | **Public** | `uint256` | Minimum required value set by Verifier (e.g., `800` for `8.00` CGPA) |
| `revocationMerkleRoot` | **Public** | `bytes32` | Current on-chain Merkle root fetched from `CredenSync.sol` |
| `isValid` | **Public Output** | `uint256` | Returns `1` iff `attributeValue >= threshold` and non-revocation holds |