/**
 * CredenSync Protocol Mock Data & Cryptographic Simulation Helpers
 * Isolated here for clean Phase 2 replacement with FastAPI (http://127.0.0.1:8000)
 * and Ethers.js Polygon Amoy smart contract calls.
 */

export const INITIAL_MERKLE_ROOT =
  '0x4f8a9c2e1b7d3056a8e9c1f2d4b6a7089e3c5f12a4b8d6e0c2f9a1b3d5e7f904';

export const DOMAIN_PRESETS = {
  academic: {
    id: 'academic',
    label: 'Academic Degree',
    shortLabel: 'Academic',
    issuerName: 'APJ Abdul Kalam Technological University',
    issuerDid: 'did:polygon:0xA109f3c84B219dE0a418C27b194E82',
    holderName: 'Aarav Menon',
    holderIdNumber: 'KTU-2022-CS-0418',
    holderDid: 'did:polygon:0x7F4c82B190dA34e182aF90E4c82910b9A2E',
    holderDidShort: 'did:polygon:0x7F4c...9A2E',
    credentialTitle: 'B.Tech Computer Science & Engineering',
    privateAttributeLabel: 'Cumulative Grade Point Average',
    privateAttributeValue: 'CGPA: 8.74 / 10.0',
    defaultPredicate: 'CGPA >= 8.0',
    predicates: [
      'CGPA >= 8.0',
      'Degree Status == Valid & Conferred',
      'Graduation Cohort >= 2024',
    ],
    documentName: 'BTech_CSE_Transcript_2026.pdf',
    documentSize: '1.42 MB',
    seededCredentialId: 'CRED-ACAD-2026-8841',
    seededCid: 'QmT78zSuBmuS4z925WZfrqQ1qHaJ56DQaTfyMUF7F8ff5o',
    seededTxHash: '0x9a41e8c72b0f4d198a3e6c5b7d2f1094e8a7c6b5d4e3f2a10987654321fedcba',
    seededTimestamp: '2026-12-10 09:42:18 UTC',
  },
  corporate: {
    id: 'corporate',
    label: 'Corporate Employment',
    shortLabel: 'Corporate',
    issuerName: 'Apex Cloud Systems Pvt Ltd',
    issuerDid: 'did:polygon:0xC441d902aB831fE92014c88A307B19',
    holderName: 'Priya Nair',
    holderIdNumber: 'EMP-ACX-7729',
    holderDid: 'did:polygon:0x3B91a4E209cF71b482eD10A8c92341a4D1C',
    holderDidShort: 'did:polygon:0x3B91...4D1C',
    credentialTitle: 'Verified Employment & Tenure Record',
    privateAttributeLabel: 'Verified Tenure & Role',
    privateAttributeValue: 'Tenure: 4.5 Years | Role: Senior Engineer',
    defaultPredicate: 'Experience >= 2 Years',
    predicates: [
      'Experience >= 2 Years',
      'Employment Status == Verified Active',
      'Engineering Band >= Senior (L4)',
    ],
    documentName: 'Employment_Service_Record.pdf',
    documentSize: '980 KB',
    seededCredentialId: 'CRED-CORP-2026-3109',
    seededCid: 'QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG',
    seededTxHash: '0x5c72b19a0e4f8d231c6b9a0f4e8d7c6b5a49382716f5e4d3c2b1a09876543210',
    seededTimestamp: '2026-12-11 14:15:04 UTC',
  },
  fintech: {
    id: 'fintech',
    label: 'FinTech KYC',
    shortLabel: 'FinTech KYC',
    issuerName: 'National Verified Trust Bureau',
    issuerDid: 'did:polygon:0xE812b741fC903aD11842e90B513C05',
    holderName: 'Rohan Deshmukh',
    holderIdNumber: 'PAN: ABCDE1234F',
    holderDid: 'did:polygon:0x9E20c5D418bA62f903cE41D7a81520c7F8B',
    holderDidShort: 'did:polygon:0x9E20...7F8B',
    credentialTitle: 'Tier-1 Income & Tax Compliance Attestation',
    privateAttributeLabel: 'Declared Income & Tax ID',
    privateAttributeValue: 'Annual Income: ₹18,50,000 | PAN: ABCDE1234F',
    defaultPredicate: 'Income Bracket >= ₹10,00,000',
    predicates: [
      'Income Bracket >= ₹10,00,000',
      'KYC Compliance == Tier-1 Verified',
      'Tax Residency == IN (Active)',
    ],
    documentName: 'Tax_Compliance_Attestation.pdf',
    documentSize: '1.18 MB',
    seededCredentialId: 'CRED-KYCB-2026-5502',
    seededCid: 'QmZTR5bcpQD7cFgTorqxZDYaew1Wqgfbd2ud9QqGPAkK2V',
    seededTxHash: '0x3e8f1a2b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f',
    seededTimestamp: '2026-12-12 11:08:51 UTC',
  },
};

export const FORENSIC_PRESETS = {
  genuine: {
    verdict: 'GENUINE',
    label: 'Genuine Document',
    summary: 'All CNN, OpenCV edge-coherence, and EasyOCR metadata checks passed.',
    metrics: [
      {
        id: 'seal',
        label: 'Seal & Stamp Integrity',
        score: 99.4,
        status: 'valid',
        detail: '99.4% — Authentic',
      },
      {
        id: 'typography',
        label: 'Typography & Font Consistency',
        score: 98.8,
        status: 'valid',
        detail: '98.8% — Uniform Vector Kerning',
      },
      {
        id: 'ocr',
        label: 'OCR Metadata Cross-Match',
        score: 100.0,
        status: 'valid',
        detail: '100% — Checksum & Timestamp Aligned',
      },
    ],
  },
  forged: {
    verdict: 'FORGED',
    label: 'Forged Document (Tampered Seal)',
    summary: 'Spliced seal boundaries and altered text pixels detected pre-mint.',
    metrics: [
      {
        id: 'seal',
        label: 'Seal & Stamp Integrity',
        score: 31.2,
        status: 'forged',
        detail: '31.2% — Spliced Edge Anomaly Detected',
      },
      {
        id: 'typography',
        label: 'Typography & Font Consistency',
        score: 44.0,
        status: 'forged',
        detail: '44.0% — Kerning & Pixel Alteration Flagged',
      },
      {
        id: 'ocr',
        label: 'OCR Metadata Cross-Match',
        score: 52.5,
        status: 'forged',
        detail: '52.5% — Metadata Timestamp Mismatch',
      },
    ],
  },
};

export function createInitialCredentials() {
  return Object.values(DOMAIN_PRESETS).map((preset) => ({
    credentialId: preset.seededCredentialId,
    domainId: preset.id,
    domainLabel: preset.label,
    title: preset.credentialTitle,
    issuerName: preset.issuerName,
    issuerDid: preset.issuerDid,
    holderName: preset.holderName,
    holderIdNumber: preset.holderIdNumber,
    holderDid: preset.holderDid,
    privateAttributeLabel: preset.privateAttributeLabel,
    privateAttributeValue: preset.privateAttributeValue,
    predicates: preset.predicates,
    defaultPredicate: preset.defaultPredicate,
    documentName: preset.documentName,
    ipfsCid: preset.seededCid,
    txHash: preset.seededTxHash,
    anchoredAt: preset.seededTimestamp,
    encryption: 'AES-256-GCM',
    status: 'ACTIVE',
    revokedAt: null,
  }));
}

function deterministicHex(seedString, length = 64) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  let out = '';
  for (let i = 0; i < length; i++) {
    const ch = seedString.charCodeAt(i % seedString.length);
    h1 = Math.imul(h1 ^ ch ^ i, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (ch + i * 7), 0x85ebca6b) >>> 0;
    out += ((h1 ^ h2) & 0xf).toString(16);
  }
  return out;
}

export function generateMockIpfsCid(seed) {
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const hex = deterministicHex(`cid-${seed}`, 44);
  let cid = 'Qm';
  for (let i = 0; i < 44; i++) {
    const idx = parseInt(hex[i], 16) + (i * 3);
    cid += alphabet[idx % alphabet.length];
  }
  return cid;
}

export function generateMockTxHash(seed) {
  return `0x${deterministicHex(`tx-${seed}`, 64)}`;
}

export function computeNextMerkleRoot(currentRoot, revokedId) {
  return `0x${deterministicHex(`${currentRoot}:${revokedId}`, 64)}`;
}

export function generateGroth16Proof({ credential, predicate, merkleRoot }) {
  const seed = `${credential.credentialId}:${predicate}:${merkleRoot}`;
  const hexA1 = deterministicHex(`${seed}:a1`, 62);
  const hexA2 = deterministicHex(`${seed}:a2`, 62);
  const hexC1 = deterministicHex(`${seed}:c1`, 62);
  const hexC2 = deterministicHex(`${seed}:c2`, 62);

  return {
    protocol: 'groth16',
    curve: 'bn128',
    credentialId: credential.credentialId,
    domainId: credential.domainId,
    issuerDid: credential.issuerDid,
    claimPredicate: predicate,
    merkleRoot,
    generatedAt: new Date().toISOString(),
    piiBytesIncluded: 0,
    pi_a: [`0x${hexA1}`, `0x${hexA2}`, '0x01'],
    pi_b: [
      [`0x${deterministicHex(`${seed}:b11`, 62)}`, `0x${deterministicHex(`${seed}:b12`, 62)}`],
      [`0x${deterministicHex(`${seed}:b21`, 62)}`, `0x${deterministicHex(`${seed}:b22`, 62)}`],
      ['0x01', '0x00'],
    ],
    pi_c: [`0x${hexC1}`, `0x${hexC2}`, '0x01'],
    publicSignals: [
      '1', // predicate_satisfied == true
      merkleRoot,
      `0x${deterministicHex(credential.issuerDid, 40)}`,
    ],
  };
}

export function truncateMiddle(str, start = 10, end = 6) {
  if (!str || str.length <= start + end + 3) return str;
  return `${str.slice(0, start)}...${str.slice(-end)}`;
}
