import React, { useState } from 'react';
import {
  KeyRound,
  Copy,
  Check,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Sparkles,
  RefreshCw,
  QrCode,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  DOMAIN_PRESETS,
  generateGroth16Proof,
  truncateMiddle,
} from '../data/mockProtocolData';

/**
 * Deterministic stylized SVG QR matrix representing the Groth16 proof payload.
 */
function ProofQrGraphic({ seedText }) {
  const size = 9;
  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      const charCode = seedText.charCodeAt((r * size + c) % seedText.length) || 42;
      const filled = isCorner ? !(r === 1 && c === 1) && !(r === 1 && c === 7) && !(r === 7 && c === 1) : (charCode + r * 3 + c * 5) % 2 === 0;
      if (filled) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c * 10 + 5}
            y={r * 10 + 5}
            width="8"
            height="8"
            rx="1.5"
            fill={isCorner ? '#0D9488' : '#0F172A'}
          />
        );
      }
    }
  }

  return (
    <svg
      width="100"
      height="100"
      viewBox="0 0 100 100"
      aria-label="ZK Proof QR Payload"
      style={{
        background: '#FFFFFF',
        borderRadius: 8,
        border: '1px solid var(--border-subtle)',
        flexShrink: 0,
      }}
    >
      {cells}
    </svg>
  );
}

export default function HolderWalletTab({
  selectedDomain,
  credentials,
  revocationMerkleRoot,
  latestGeneratedProof,
  onProofGenerated,
  onNavigate,
}) {
  const domain = DOMAIN_PRESETS[selectedDomain];
  const domainCredentials = credentials.filter((c) => c.domainId === selectedDomain);
  const activeWalletCreds =
    domainCredentials.length > 0 ? domainCredentials : credentials;

  const [selectedCredId, setSelectedCredId] = useState(
    activeWalletCreds[0]?.credentialId || ''
  );
  const [showPii, setShowPii] = useState(false);
  const [selectedPredicate, setSelectedPredicate] = useState(domain.defaultPredicate);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedDid, setCopiedDid] = useState(false);
  const [copiedProof, setCopiedProof] = useState(false);

  const currentCred =
    activeWalletCreds.find((c) => c.credentialId === selectedCredId) ||
    activeWalletCreds[0];

  const handleCopyDid = () => {
    navigator.clipboard?.writeText(currentCred?.holderDid || domain.holderDid);
    setCopiedDid(true);
    setTimeout(() => setCopiedDid(false), 1600);
  };

  const handleGenerateProof = () => {
    if (!currentCred || isGenerating) return;
    setIsGenerating(true);

    setTimeout(() => {
      const proof = generateGroth16Proof({
        credential: currentCred,
        predicate: selectedPredicate,
        merkleRoot: revocationMerkleRoot,
      });
      onProofGenerated(proof);
      setIsGenerating(false);
    }, 650);
  };

  const handleCopyProof = () => {
    if (!latestGeneratedProof) return;
    navigator.clipboard?.writeText(JSON.stringify(latestGeneratedProof, null, 2));
    setCopiedProof(true);
    setTimeout(() => setCopiedProof(false), 1600);
  };

  const activeCount = credentials.filter((c) => c.status === 'ACTIVE').length;

  return (
    <div className="stack-lg fade-in">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Stage 03 · Credential Holder Wallet</div>
          <h2 className="section-title">Self-Sovereign Identity &amp; ZK-Proof Prover</h2>
          <p className="section-desc">
            Raw credentials stay encrypted and masked locally on the Holder&apos;s device.
            Generate a client-side Groth16 zk-SNARK proof to satisfy Verifier predicates
            without revealing underlying PII.
          </p>
        </div>
      </div>

      {/* Identity Header */}
      <div className="did-banner">
        <div className="stack-sm" style={{ gap: 4 }}>
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#94A3B8',
            }}
          >
            Credential Holder Self-Sovereign W3C DID
          </div>
          <div className="row-wrap">
            <span className="did-value">{currentCred?.holderDid || domain.holderDid}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCopyDid}
              style={{
                background: '#1E293B',
                color: '#F8FAFC',
                borderColor: '#334155',
              }}
            >
              {copiedDid ? <Check size={14} color="#5EEAD4" /> : <Copy size={14} />}
              {copiedDid ? 'Copied' : 'Copy DID'}
            </button>
          </div>
        </div>

        <div className="row-wrap">
          <span
            className="badge"
            style={{
              background: 'rgba(13, 148, 136, 0.2)',
              color: '#5EEAD4',
              borderColor: 'rgba(94, 234, 212, 0.35)',
            }}
          >
            <KeyRound size={13} />
            {activeCount} Active Credentials
          </span>
        </div>
      </div>

      <div className="grid-2">
        {/* Credential Card with Privacy Shield */}
        <section className="card stack-md">
          <div className="card-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="card-title">
                <Lock size={18} color="#0D9488" />
                Local Encrypted Credential Vault
              </h3>
              <p className="card-subtitle">
                Private attributes are masked by default. Toggle visibility to inspect
                local decrypted fields.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowPii((prev) => !prev)}
            >
              {showPii ? <EyeOff size={15} /> : <Eye size={15} />}
              {showPii ? 'Hide Private PII' : 'Show Private PII'}
            </button>
          </div>

          {activeWalletCreds.length > 1 && (
            <div>
              <label
                htmlFor="cred-select"
                className="kv-label"
                style={{ display: 'block', marginBottom: 6 }}
              >
                Select Anchored Credential ({activeWalletCreds.length} in {domain.shortLabel})
              </label>
              <select
                id="cred-select"
                className="select-input"
                value={currentCred?.credentialId || ''}
                onChange={(e) => setSelectedCredId(e.target.value)}
              >
                {activeWalletCreds.map((c) => (
                  <option key={c.credentialId} value={c.credentialId}>
                    {c.credentialId} — {c.documentName} ({c.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {currentCred && (
            <div className="stack-md">
              <div
                className="kv-box"
                style={{
                  background: 'var(--brand-teal-tint)',
                  borderColor: 'var(--brand-teal-border)',
                }}
              >
                <div className="row-between">
                  <div>
                    <div className="kv-label" style={{ color: 'var(--brand-teal)' }}>
                      {currentCred.domainLabel} · {currentCred.credentialId}
                    </div>
                    <div
                      style={{
                        fontSize: '1.02rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        marginTop: 2,
                      }}
                    >
                      {currentCred.title}
                    </div>
                  </div>
                  {currentCred.status === 'ACTIVE' ? (
                    <span className="badge badge-emerald">
                      <ShieldCheck size={13} />
                      ACTIVE
                    </span>
                  ) : (
                    <span className="badge badge-crimson">
                      <ShieldAlert size={13} />
                      REVOKED
                    </span>
                  )}
                </div>
              </div>

              <div className="kv-grid">
                <div className="kv-box">
                  <div className="kv-label">Issuer Organization</div>
                  <div className="kv-value">{currentCred.issuerName}</div>
                </div>
                <div className="kv-box">
                  <div className="kv-label">Issuer DID</div>
                  <div className="kv-value mono" style={{ fontSize: '0.8rem' }}>
                    {truncateMiddle(currentCred.issuerDid, 14, 6)}
                  </div>
                </div>
                <div className="kv-box">
                  <div className="kv-label">IPFS Encrypted CID</div>
                  <div className="kv-value mono" style={{ fontSize: '0.8rem' }}>
                    {truncateMiddle(currentCred.ipfsCid, 12, 8)}
                  </div>
                </div>
                <div className="kv-box">
                  <div className="kv-label">Cipher Suite</div>
                  <div className="kv-value mono" style={{ fontSize: '0.8rem' }}>
                    {currentCred.encryption}
                  </div>
                </div>
              </div>

              {/* Masked PII Section */}
              <div
                className="kv-box"
                style={{
                  borderStyle: 'dashed',
                  borderColor: showPii ? 'var(--warn-amber-border)' : 'var(--border-strong)',
                  background: showPii ? 'var(--warn-amber-tint)' : 'var(--bg-canvas)',
                }}
              >
                <div className="row-between" style={{ marginBottom: 10 }}>
                  <span className="kv-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {showPii ? <Unlock size={13} /> : <Lock size={13} />}
                    Local-Only Sensitive PII (Never Sent to Verifier)
                  </span>
                  <span className={`badge ${showPii ? 'badge-amber' : 'badge-neutral'}`}>
                    {showPii ? 'Decrypted Locally' : 'Privacy Masked'}
                  </span>
                </div>

                <div className="kv-grid">
                  <div>
                    <div className="kv-label">Holder Name</div>
                    <div className={`kv-value ${!showPii ? 'pii-masked' : ''}`}>
                      {showPii ? currentCred.holderName : '••••••••••••'}
                    </div>
                  </div>
                  <div>
                    <div className="kv-label">Registry ID / Tax ID</div>
                    <div className={`kv-value ${!showPii ? 'pii-masked' : 'mono'}`}>
                      {showPii ? currentCred.holderIdNumber : '••••••••••••'}
                    </div>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <div className="kv-label">{currentCred.privateAttributeLabel}</div>
                    <div className={`kv-value ${!showPii ? 'pii-masked' : 'mono'}`}>
                      {showPii ? currentCred.privateAttributeValue : '••••••••••••••••••••'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Client-Side Groth16 zk-SNARK Prover Panel */}
        <section className="card stack-md">
          <div className="card-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="card-title">
                <SlidersHorizontal size={18} color="#0891B2" />
                Client-Side Groth16 zk-SNARK Prover
              </h3>
              <p className="card-subtitle">
                Computes a local Circom / SnarkJS witness and outputs a zero-knowledge
                proof <span className="mono">π</span> for the selected predicate.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="predicate-select"
              className="kv-label"
              style={{ display: 'block', marginBottom: 6 }}
            >
              Claim Predicate to Prove (Public Signal)
            </label>
            <select
              id="predicate-select"
              className="select-input"
              value={selectedPredicate}
              onChange={(e) => setSelectedPredicate(e.target.value)}
            >
              {(currentCred?.predicates || domain.predicates).map((pred) => (
                <option key={pred} value={pred}>
                  {pred}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGenerateProof}
            disabled={isGenerating || !currentCred}
          >
            {isGenerating ? (
              <>
                <RefreshCw size={16} className="spin" />
                Computing Circom Witness (bn128)...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Generate Groth16 ZK Proof (π)
              </>
            )}
          </button>

          {latestGeneratedProof ? (
            <div className="stack-md fade-in">
              <div className="alert-banner alert-emerald">
                <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                <div className="row-between" style={{ width: '100%' }}>
                  <div>
                    <strong>0 Bytes of PII Included in Proof</strong>
                    <div style={{ fontSize: '0.8rem', marginTop: 2 }}>
                      Predicate:{' '}
                      <span className="mono">{latestGeneratedProof.claimPredicate}</span>
                    </div>
                  </div>
                  <span className="badge badge-emerald">Groth16 Ready</span>
                </div>
              </div>

              <div className="row-wrap" style={{ alignItems: 'flex-start' }}>
                <ProofQrGraphic
                  seedText={
                    latestGeneratedProof.credentialId +
                    latestGeneratedProof.claimPredicate
                  }
                />
                <div className="stack-sm" style={{ flex: 1, minWidth: 200 }}>
                  <div className="row-between">
                    <span className="badge badge-cyan">
                      <QrCode size={13} />
                      Verifiable Proof Payload
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleCopyProof}
                    >
                      {copiedProof ? <Check size={14} color="#059669" /> : <Copy size={14} />}
                      {copiedProof ? 'Copied JSON' : 'Copy Proof Payload'}
                    </button>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Credential ID:{' '}
                    <span className="mono">{latestGeneratedProof.credentialId}</span>
                    <br />
                    Merkle Root:{' '}
                    <span className="mono">
                      {truncateMiddle(latestGeneratedProof.merkleRoot, 12, 8)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-cyan btn-sm"
                    onClick={() => onNavigate('verifier')}
                  >
                    Send to Verifier Portal
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              <pre className="code-box">
                {JSON.stringify(latestGeneratedProof, null, 2)}
              </pre>
            </div>
          ) : (
            <div
              className="kv-box"
              style={{
                padding: '32px 18px',
                textAlign: 'center',
                color: 'var(--text-muted)',
              }}
            >
              Select a claim predicate and click{' '}
              <strong>Generate Groth16 ZK Proof (π)</strong> to construct a
              zero-knowledge proof ready for on-chain verification.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
