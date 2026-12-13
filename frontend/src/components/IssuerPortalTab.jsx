import React, { useState, useRef } from 'react';
import {
  Upload,
  Cpu,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Database,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ExternalLink,
  FileCheck2,
  FileWarning,
  ArrowRight,
} from 'lucide-react';
import {
  DOMAIN_PRESETS,
  FORENSIC_PRESETS,
  generateMockIpfsCid,
  generateMockTxHash,
  truncateMiddle,
} from '../data/mockProtocolData';

export default function IssuerPortalTab({
  selectedDomain,
  onScanComplete,
  onMintCredential,
  onNavigate,
  onLogTelemetry,
}) {
  const domain = DOMAIN_PRESETS[selectedDomain];
  const fileInputRef = useRef(null);

  const [selectedDoc, setSelectedDoc] = useState({
    name: domain.documentName,
    size: domain.documentSize,
    presetType: 'genuine',
    source: 'Domain Preset',
  });
  const [isDragOver, setIsDragOver] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [isMinting, setIsMinting] = useState(false);
  const [mintReceipt, setMintReceipt] = useState(null);

  const handleLoadPreset = (presetType) => {
    const suffix = presetType === 'forged' ? '_TAMPERED_SEAL' : '';
    const dotIndex = domain.documentName.lastIndexOf('.');
    const name =
      dotIndex > 0
        ? `${domain.documentName.slice(0, dotIndex)}${suffix}${domain.documentName.slice(dotIndex)}`
        : `${domain.documentName}${suffix}`;

    setSelectedDoc({
      name,
      size: presetType === 'forged' ? '1.64 MB' : domain.documentSize,
      presetType,
      source: presetType === 'forged' ? 'Forged Demo Sample' : 'Genuine Demo Sample',
    });
    setScanResult(null);
    setMintReceipt(null);
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    const isLikelyForged =
      lower.includes('forge') || lower.includes('fake') || lower.includes('tamper');

    setSelectedDoc({
      name: file.name,
      size: `${Math.max(12, Math.round(file.size / 1024))} KB`,
      presetType: isLikelyForged ? 'forged' : 'genuine',
      source: 'Uploaded File',
    });
    setScanResult(null);
    setMintReceipt(null);
  };

  const handleRunAudit = () => {
    if (!selectedDoc || isScanning) return;
    setIsScanning(true);
    setScanResult(null);
    setMintReceipt(null);

    setTimeout(() => {
      const result = FORENSIC_PRESETS[selectedDoc.presetType];
      setScanResult(result);
      setIsScanning(false);
      onScanComplete(result.verdict);
      onLogTelemetry?.({
        category: 'AI AUDIT',
        tone: result.verdict === 'GENUINE' ? 'emerald' : 'crimson',
        message: `${selectedDoc.name} → ${result.verdict} (${result.metrics[0].score}% seal · ${result.metrics[1].score}% typography)`,
      });
    }, 700);
  };

  const handleEncryptAndMint = () => {
    if (!scanResult || scanResult.verdict !== 'GENUINE' || isMinting) return;
    setIsMinting(true);

    setTimeout(() => {
      const seed = `${domain.id}-${selectedDoc.name}-${Date.now()}`;
      const newCred = {
        credentialId: `CRED-${domain.id.slice(0, 4).toUpperCase()}-2026-${Math.floor(
          1000 + Math.random() * 9000
        )}`,
        domainId: domain.id,
        domainLabel: domain.label,
        title: domain.credentialTitle,
        issuerName: domain.issuerName,
        issuerDid: domain.issuerDid,
        holderName: domain.holderName,
        holderIdNumber: domain.holderIdNumber,
        holderDid: domain.holderDid,
        privateAttributeLabel: domain.privateAttributeLabel,
        privateAttributeValue: domain.privateAttributeValue,
        predicates: domain.predicates,
        defaultPredicate: domain.defaultPredicate,
        documentName: selectedDoc.name,
        ipfsCid: generateMockIpfsCid(seed),
        txHash: generateMockTxHash(seed),
        anchoredAt: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        encryption: 'AES-256-GCM',
        status: 'ACTIVE',
        revokedAt: null,
      };

      onMintCredential(newCred);
      setMintReceipt(newCred);
      setIsMinting(false);
    }, 800);
  };

  return (
    <div className="stack-lg fade-in">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Stage 01 &amp; 02 · Issuer Portal</div>
          <h2 className="section-title">Pre-Mint AI Forensics &amp; Ledger Anchoring</h2>
          <p className="section-desc">
            Active Issuer: <strong>{domain.issuerName}</strong> (
            <span className="mono">{truncateMiddle(domain.issuerDid, 18, 6)}</span>).
            Every artifact must pass the AI Gatekeeper before AES-256 encryption, IPFS
            pinning, and Polygon Amoy anchoring.
          </p>
        </div>
        <span className="badge badge-teal">
          <ShieldCheck size={14} />
          Audit-First Gatekeeper Active
        </span>
      </div>

      {/* Step A & Step B Grid */}
      <div className="grid-2">
        {/* Step A: Document Ingestion */}
        <section className="card stack-md">
          <div className="card-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="card-title">
                <Upload size={18} color="#0D9488" />
                Step A · Document Ingestion
              </h3>
              <p className="card-subtitle">
                Upload a credential artifact (.pdf, .png, .jpg) or load a calibrated
                forensic demo preset.
              </p>
            </div>
          </div>

          <div
            className={`dropzone ${isDragOver ? 'drag-over' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              if (e.dataTransfer.files?.[0]) {
                handleFileSelect(e.dataTransfer.files[0]);
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              style={{ display: 'none' }}
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
            <Upload size={26} color="#0D9488" style={{ marginBottom: 8 }} />
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
              Drop credential document here or click to browse
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Supports PDF, PNG, JPG · Analyzed locally before encryption
            </div>
          </div>

          {/* Demo Preset Buttons */}
          <div className="row-wrap">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleLoadPreset('genuine')}
            >
              <FileCheck2 size={15} color="#059669" />
              Load Genuine Document
            </button>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => handleLoadPreset('forged')}
            >
              <FileWarning size={15} />
              Load Forged Document (Tampered Seal)
            </button>
          </div>

          {/* Selected File Summary */}
          <div className="kv-box">
            <div className="row-between">
              <div>
                <div className="kv-label">Staged Document Payload</div>
                <div className="kv-value mono" style={{ fontSize: '0.84rem' }}>
                  {selectedDoc.name}
                </div>
              </div>
              <span
                className={`badge ${
                  selectedDoc.presetType === 'forged' ? 'badge-amber' : 'badge-cyan'
                }`}
              >
                {selectedDoc.source} · {selectedDoc.size}
              </span>
            </div>
          </div>
        </section>

        {/* Step B: Pre-Mint AI Forensics Audit */}
        <section className="card stack-md">
          <div className="card-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="card-title">
                <Cpu size={18} color="#0891B2" />
                Step B · Pre-Mint AI Forensics Audit
              </h3>
              <p className="card-subtitle">
                PyTorch CNN seal verification, OpenCV edge analysis, and EasyOCR metadata
                cross-check.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleRunAudit}
              disabled={isScanning}
            >
              {isScanning ? (
                <>
                  <RefreshCw size={15} className="spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Cpu size={15} />
                  Run Pre-Mint AI Audit
                </>
              )}
            </button>
          </div>

          <div className="forensics-split">
            <div className="stack-md">
              {!scanResult && !isScanning && (
                <div
                  className="kv-box"
                  style={{
                    padding: '28px 18px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                  }}
                >
                  Click <strong>Run Pre-Mint AI Audit</strong> to inspect{' '}
                  <span className="mono">{selectedDoc.name}</span> before blockchain
                  anchoring.
                </div>
              )}

              {isScanning && (
                <div className="alert-banner alert-cyan">
                  <RefreshCw size={18} className="spin" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Running Multi-Modal Forensic Pipeline...</strong>
                    <div style={{ fontSize: '0.8rem', marginTop: 2 }}>
                      Inspecting seal boundary coherence, vector font kerning, and PDF
                      metadata checksums.
                    </div>
                  </div>
                </div>
              )}

              {scanResult && (
                <div className="stack-md fade-in">
                  {scanResult.verdict === 'GENUINE' ? (
                    <div className="alert-banner alert-emerald">
                      <CheckCircle2 size={19} style={{ flexShrink: 0, marginTop: 1 }} />
                      <div>
                        <strong>AUTHENTICATED BY AI GATEKEEPER</strong>
                        <div style={{ fontSize: '0.82rem', marginTop: 2 }}>
                          {scanResult.summary} Cleared for AES-256 encryption &amp; Polygon
                          anchoring.
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="alert-banner alert-crimson">
                      <ShieldAlert size={19} style={{ flexShrink: 0, marginTop: 1 }} />
                      <div>
                        <strong>REJECTED PRE-MINT: Garbage-In Blocked</strong>
                        <div style={{ fontSize: '0.82rem', marginTop: 2 }}>
                          Forged document prevented from entering blockchain ledger. Minting
                          is locked.
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="stack-sm">
                    {scanResult.metrics.map((metric) => (
                      <div key={metric.id} className="forensic-metric-row">
                        <div className="row-between" style={{ fontSize: '0.82rem' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-navy)' }}>
                            {metric.label}
                          </span>
                          <span
                            className="mono"
                            style={{
                              fontWeight: 600,
                              color:
                                metric.status === 'valid'
                                  ? 'var(--valid-emerald)'
                                  : 'var(--danger-crimson)',
                            }}
                          >
                            {metric.detail}
                          </span>
                        </div>
                        <div className="progress-track">
                          <div
                            className={`progress-fill ${metric.status}`}
                            style={{ width: `${metric.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Visual Certificate Preview with Tamper Overlay */}
            {(selectedDoc.presetType === 'genuine' || selectedDoc.presetType === 'forged') && (
              <div
                className={`cert-preview-card ${
                  selectedDoc.presetType === 'forged' ? 'forged' : ''
                }`}
              >
                <div className="row-between">
                  <span className="kv-label">Visual Artifact Preview</span>
                  <span
                    className={`badge ${
                      selectedDoc.presetType === 'forged' ? 'badge-crimson' : 'badge-teal'
                    }`}
                  >
                    {selectedDoc.presetType === 'forged' ? 'Tamper Overlay' : 'Genuine Sample'}
                  </span>
                </div>

                <div className="cert-preview-inner-border">
                  <div className="cert-preview-header">
                    <div className="cert-issuer-name">{domain.issuerName}</div>
                    <span className="cert-doc-tag">{domain.shortLabel}</span>
                  </div>

                  <div className="cert-title">{domain.credentialTitle}</div>

                  <div className="cert-holder-row">
                    <span>
                      Holder: <strong>{domain.holderName}</strong>
                    </span>
                    <span className="mono">{domain.holderIdNumber}</span>
                  </div>

                  {/* Score / Attribute Region */}
                  <div className="cert-score-region">
                    <div className="cert-score-label">{domain.privateAttributeLabel}</div>
                    <div className="cert-score-value">{domain.privateAttributeValue}</div>

                    {selectedDoc.presetType === 'forged' && (
                      <div className="tamper-bbox" aria-label="Typography Kerning Mismatch 44%">
                        <span className="tamper-bbox-label">
                          Typography Kerning Mismatch · 44%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Footer & Official Seal Region */}
                  <div className="cert-footer-row">
                    <div className="cert-meta-lines">
                      <div>FILE: {selectedDoc.name}</div>
                      <div>DID: {truncateMiddle(domain.issuerDid, 14, 6)}</div>
                      <div>DATE: {domain.seededTimestamp}</div>
                    </div>

                    <div className="cert-seal-region">
                      <div
                        className={`cert-seal-badge ${
                          selectedDoc.presetType === 'forged' ? 'forged' : ''
                        }`}
                      >
                        <span>OFFICIAL</span>
                        <span>ISSUER</span>
                        <span>SEAL</span>
                      </div>

                      {selectedDoc.presetType === 'forged' && (
                        <div className="tamper-bbox" aria-label="Spliced Seal Region 31%">
                          <span className="tamper-bbox-label align-right">
                            Spliced Seal Region · 31%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Step C: Encrypt & Anchor to Polygon */}
      <section className="card stack-md">
        <div className="row-between">
          <div>
            <h3 className="card-title">
              <Database size={18} color="#0D9488" />
              Step C · Encrypt (AES-256) &amp; Anchor to Polygon Amoy
            </h3>
            <p className="card-subtitle">
              Encrypts the audited document client-side, pins ciphertext to IPFS, and
              anchors the W3C DID commitment on Polygon Amoy.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            disabled={!scanResult || scanResult.verdict !== 'GENUINE' || isMinting}
            onClick={handleEncryptAndMint}
          >
            {isMinting ? (
              <>
                <RefreshCw size={15} className="spin" />
                Pinning &amp; Anchoring...
              </>
            ) : (
              <>
                <Lock size={15} />
                Encrypt (AES-256) &amp; Anchor to Polygon
              </>
            )}
          </button>
        </div>

        {scanResult?.verdict === 'FORGED' && (
          <div className="alert-banner alert-crimson">
            <XCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Anchoring Disabled:</strong> Pre-mint AI forensics flagged this
              document as tampered. Load a genuine document to proceed.
            </div>
          </div>
        )}

        {mintReceipt && (
          <div className="stack-md fade-in">
            <div className="alert-banner alert-emerald">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <div className="row-between" style={{ width: '100%' }}>
                <div>
                  <strong>Credential Anchored On-Chain!</strong> Added to Credential Holder
                  Wallet and Admin Console Registry.
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('holder')}
                >
                  Open Holder Wallet
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <div className="kv-grid">
              <div className="kv-box">
                <div className="kv-label">AES-256 Encryption Status</div>
                <div className="kv-value" style={{ color: 'var(--valid-emerald)' }}>
                  Encrypted ({mintReceipt.encryption})
                </div>
              </div>
              <div className="kv-box">
                <div className="kv-label">Credential ID</div>
                <div className="kv-value mono">{mintReceipt.credentialId}</div>
              </div>
              <div className="kv-box">
                <div className="kv-label">IPFS Content Identifier (CID)</div>
                <div className="kv-value mono" style={{ fontSize: '0.8rem' }}>
                  {mintReceipt.ipfsCid}
                </div>
              </div>
              <div className="kv-box">
                <div className="kv-label">Polygon Amoy Tx Hash</div>
                <div className="row-between" style={{ marginTop: 4 }}>
                  <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                    {truncateMiddle(mintReceipt.txHash, 14, 10)}
                  </span>
                  <span className="badge badge-cyan">
                    Polygonscan
                    <ExternalLink size={11} />
                  </span>
                </div>
              </div>
              <div className="kv-box" style={{ gridColumn: '1 / -1' }}>
                <div className="kv-label">Issuer W3C DID Signature</div>
                <div className="kv-value mono" style={{ fontSize: '0.8rem' }}>
                  {mintReceipt.issuerDid} · ECDSA-secp256k1 Verified ({mintReceipt.anchoredAt})
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
