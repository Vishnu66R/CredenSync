import React from 'react';
import {
  ShieldCheck,
  Cpu,
  Database,
  KeyRound,
  Activity,
  ArrowRight,
  Lock,
  Sparkles,
  FileCheck2,
} from 'lucide-react';
import { DOMAIN_PRESETS, truncateMiddle } from '../data/mockProtocolData';

export default function OverviewTab({
  selectedDomain,
  credentials,
  latestScanStatus,
  latestGeneratedProof,
  revocationMerkleRoot,
  onNavigate,
}) {
  const domain = DOMAIN_PRESETS[selectedDomain];
  const latestCredential = credentials[0];
  const activeCount = credentials.filter((c) => c.status === 'ACTIVE').length;

  const getScanBadge = () => {
    if (latestScanStatus === 'GENUINE') {
      return <span className="badge badge-emerald">Last Scan: Passed</span>;
    }
    if (latestScanStatus === 'FORGED') {
      return <span className="badge badge-crimson">Last Scan: Blocked</span>;
    }
    return <span className="badge badge-teal">Gatekeeper Active</span>;
  };

  const stages = [
    {
      num: '01',
      title: 'Pre-Mint AI Forensics',
      stack: 'PyTorch CNN · OpenCV · EasyOCR',
      icon: Cpu,
      targetTab: 'issuer',
      badge: getScanBadge(),
      metricLabel: 'Garbage-In Prevention',
      metricValue:
        latestScanStatus === 'FORGED'
          ? 'Tampered seal blocked pre-mint'
          : '99.4% seal & typography confidence',
    },
    {
      num: '02',
      title: 'Decentralized Vault & Ledger',
      stack: 'AES-256 · IPFS · Polygon Amoy',
      icon: Database,
      targetTab: 'issuer',
      badge: <span className="badge badge-cyan">{credentials.length} Anchored CIDs</span>,
      metricLabel: 'Latest Anchored Tx',
      metricValue: latestCredential
        ? truncateMiddle(latestCredential.txHash, 10, 8)
        : 'Awaiting mint',
      mono: true,
    },
    {
      num: '03',
      title: 'Client-Side ZK Privacy Engine',
      stack: 'Circom · SnarkJS · Groth16',
      icon: KeyRound,
      targetTab: 'holder',
      badge: latestGeneratedProof ? (
        <span className="badge badge-emerald">Proof π Ready</span>
      ) : (
        <span className="badge badge-amber">Awaiting Witness</span>
      ),
      metricLabel: 'Selective Disclosure',
      metricValue: latestGeneratedProof
        ? `0 Bytes PII · ${latestGeneratedProof.claimPredicate}`
        : `Predicate: ${domain.defaultPredicate}`,
    },
    {
      num: '04',
      title: 'Sub-Second Verifier & Revocation',
      stack: 'W3C DID · O(1) Merkle Accumulator',
      icon: Activity,
      targetTab: 'verifier',
      badge: <span className="badge badge-emerald">0.34s Latency</span>,
      metricLabel: 'revocationMerkleRoot',
      metricValue: truncateMiddle(revocationMerkleRoot, 10, 8),
      mono: true,
    },
  ];

  return (
    <div className="stack-lg fade-in">
      {/* Hero Banner */}
      <section className="hero-card">
        <div className="hero-grid">
          <div>
            <span className="badge badge-teal">
              <Sparkles size={13} />
              Audit-First, Anchor-Later Architecture
            </span>
            <h1 className="hero-headline">
              Zero-Trust Credential Authentication with{' '}
              <span className="hero-accent">AI Forensics &amp; Groth16 ZK-Proofs</span>
            </h1>
            <p className="hero-copy">
              CredenSync enforces an <strong>Audit-First, Anchor-Later</strong> pipeline
              across <strong>{domain.label}</strong> and enterprise trust ecosystems.
              Forged documents are intercepted by a multi-modal AI gatekeeper before they
              can ever pollute IPFS or Polygon, while Holders prove eligibility
              mathematically with zero PII exposure.
            </p>

            <div className="row-wrap" style={{ marginTop: 22 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('issuer')}
              >
                <FileCheck2 size={16} />
                Launch Issuer Portal
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('holder')}
              >
                <KeyRound size={16} />
                Open Credential Holder Wallet
              </button>
            </div>
          </div>

          <div className="triad-list" aria-label="Triad of Trust">
            <div className="triad-item">
              <div className="triad-item-title">
                <ShieldCheck size={16} color="#0D9488" />
                1. Eliminates Pre-Mint Verification Gap
              </div>
              <div className="triad-item-desc">
                PyTorch CNN, OpenCV edge analysis, and EasyOCR cross-match block
                tampered seals before blockchain anchoring.
              </div>
            </div>
            <div className="triad-item">
              <div className="triad-item-title">
                <Lock size={16} color="#0891B2" />
                2. Solves the Privacy Paradox
              </div>
              <div className="triad-item-desc">
                AES-256 encrypted IPFS storage + client-side Groth16 zk-SNARKs prove
                predicates (e.g., <span className="mono">{domain.defaultPredicate}</span>)
                with 0 bytes of raw PII.
              </div>
            </div>
            <div className="triad-item">
              <div className="triad-item-title">
                <Activity size={16} color="#059669" />
                3. Eliminates Manual Verification Latency
              </div>
              <div className="triad-item-desc">
                Sub-second (0.34s) Polygon Amoy proof verification and constant-time{' '}
                <span className="mono">O(1)</span> Merkle Accumulator revocation.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 4-Stage Pipeline */}
      <section className="stack-md">
        <div className="section-header" style={{ marginBottom: 4 }}>
          <div>
            <div className="section-eyebrow">Interactive Protocol Pipeline</div>
            <h2 className="section-title">4-Tier End-to-End Architecture</h2>
            <p className="section-desc">
              Click any architectural stage below to jump directly into its live
              interactive module. Active domain preset: <strong>{domain.label}</strong> (
              {activeCount} active credentials).
            </p>
          </div>
        </div>

        <div className="pipeline-flow">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <React.Fragment key={stage.num}>
                <button
                  type="button"
                  className="pipeline-stage-card"
                  onClick={() => onNavigate(stage.targetTab)}
                >
                  <div>
                    <div className="row-between" style={{ marginBottom: 10 }}>
                      <span className="pipeline-stage-num">STAGE {stage.num}</span>
                      <Icon size={18} color="#0D9488" />
                    </div>
                    <div className="pipeline-stage-title">{stage.title}</div>
                    <div className="pipeline-stage-stack">{stage.stack}</div>
                  </div>

                  <div className="stack-sm">
                    <div>{stage.badge}</div>
                    <div className="pipeline-metric-box">
                      <div
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: 'var(--text-muted)',
                          marginBottom: 2,
                        }}
                      >
                        {stage.metricLabel}
                      </div>
                      <div
                        className={stage.mono ? 'mono' : ''}
                        style={{
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {stage.metricValue}
                      </div>
                    </div>
                  </div>
                </button>

                {idx < stages.length - 1 && (
                  <div className="pipeline-arrow" aria-hidden="true">
                    <ArrowRight size={20} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>
    </div>
  );
}
