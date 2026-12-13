import React, { useState } from 'react';
import {
  Terminal,
  Ban,
  CheckCircle2,
  ShieldAlert,
  Copy,
  Check,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { truncateMiddle } from '../data/mockProtocolData';

export default function RevocationConsoleTab({
  credentials,
  revocationMerkleRoot,
  onRevokeCredential,
  onNavigate,
}) {
  const [copiedRoot, setCopiedRoot] = useState(false);
  const [lastRevokedBanner, setLastRevokedBanner] = useState(null);

  const activeCount = credentials.filter((c) => c.status === 'ACTIVE').length;
  const revokedCount = credentials.filter((c) => c.status === 'REVOKED').length;

  const handleCopyRoot = () => {
    navigator.clipboard?.writeText(revocationMerkleRoot);
    setCopiedRoot(true);
    setTimeout(() => setCopiedRoot(false), 1600);
  };

  const handleRevoke = (cred) => {
    const newRoot = onRevokeCredential(cred.credentialId);
    setLastRevokedBanner({
      credentialId: cred.credentialId,
      newRoot,
    });
  };

  return (
    <div className="stack-lg fade-in">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Admin Console · O(1) Revocation</div>
          <h2 className="section-title">Dynamic Merkle Accumulator &amp; CID Registry</h2>
          <p className="section-desc">
            Manage anchored credential commitments on Polygon Amoy. Revoking a
            credential updates the single <span className="mono">bytes32</span> Merkle
            root in constant <span className="mono">O(1)</span> gas, immediately
            invalidating all associated Groth16 proofs.
          </p>
        </div>
      </div>

      {/* On-Chain Accumulator Status Banner */}
      <section className="card stack-md">
        <div className="row-between">
          <div className="row-wrap">
            <Terminal size={18} color="#0D9488" />
            <span style={{ fontWeight: 700, fontSize: '0.96rem' }}>
              Smart Contract State: <span className="mono">CredenSyncRegistry.sol</span>
            </span>
          </div>
          <span className="badge badge-cyan">
            <Activity size={13} />
            ~26,400 gas · O(1) Constant Time vs. O(n) Blacklist
          </span>
        </div>

        <div className="kv-box" style={{ background: '#0F172A', borderColor: '#1E293B' }}>
          <div className="row-between">
            <div>
              <div className="kv-label" style={{ color: '#94A3B8' }}>
                bytes32 public revocationMerkleRoot
              </div>
              <div
                className="mono"
                style={{
                  color: '#5EEAD4',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  marginTop: 4,
                  wordBreak: 'break-all',
                }}
              >
                {revocationMerkleRoot}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCopyRoot}
              style={{
                background: '#1E293B',
                color: '#F8FAFC',
                borderColor: '#334155',
              }}
            >
              {copiedRoot ? <Check size={14} color="#5EEAD4" /> : <Copy size={14} />}
              {copiedRoot ? 'Copied' : 'Copy Root'}
            </button>
          </div>
        </div>

        <div className="grid-3">
          <div className="kv-box">
            <div className="kv-label">Total Anchored CIDs</div>
            <div className="kv-value mono">{credentials.length}</div>
          </div>
          <div className="kv-box">
            <div className="kv-label">Active Credentials</div>
            <div className="kv-value mono" style={{ color: 'var(--valid-emerald)' }}>
              {activeCount}
            </div>
          </div>
          <div className="kv-box">
            <div className="kv-label">Revoked Credentials</div>
            <div className="kv-value mono" style={{ color: 'var(--danger-crimson)' }}>
              {revokedCount}
            </div>
          </div>
        </div>
      </section>

      {lastRevokedBanner && (
        <div className="alert-banner alert-crimson fade-in">
          <ShieldAlert size={19} style={{ flexShrink: 0, marginTop: 1 }} />
          <div className="row-between" style={{ width: '100%' }}>
            <div>
              <strong>
                Merkle Root Updated — {lastRevokedBanner.credentialId} Revoked
              </strong>
              <div style={{ fontSize: '0.82rem', marginTop: 2 }}>
                New root{' '}
                <span className="mono">
                  {truncateMiddle(lastRevokedBanner.newRoot, 14, 10)}
                </span>{' '}
                committed. Any Groth16 proof for this credential will now immediately fail
                in the Verifier Portal.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('verifier')}
            >
              Test in Verifier Portal
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Anchored Credentials Registry Table */}
      <section className="card stack-md">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <h3 className="card-title">Anchored Credentials Registry</h3>
            <p className="card-subtitle">
              Real-time state synchronized with Holder Wallet and Verifier Portal.
            </p>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Credential ID</th>
                <th>Domain</th>
                <th>IPFS CID</th>
                <th>Anchored Tx</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {credentials.map((cred) => {
                const isRevoked = cred.status === 'REVOKED';
                return (
                  <tr key={cred.credentialId}>
                    <td>
                      <div className="mono" style={{ fontWeight: 600 }}>
                        {cred.credentialId}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {cred.issuerName}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{cred.domainLabel}</span>
                    </td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>
                      {truncateMiddle(cred.ipfsCid, 10, 6)}
                    </td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>
                      {truncateMiddle(cred.txHash, 10, 6)}
                    </td>
                    <td>
                      {isRevoked ? (
                        <div className="stack-sm" style={{ gap: 3 }}>
                          <span className="badge badge-crimson">
                            <Ban size={12} />
                            Revoked
                          </span>
                          {cred.revokedAt && (
                            <span
                              className="mono"
                              style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}
                            >
                              {cred.revokedAt}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="badge badge-emerald">
                          <CheckCircle2 size={12} />
                          Active
                        </span>
                      )}
                    </td>
                    <td>
                      {isRevoked ? (
                        <span
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-muted)',
                            fontWeight: 600,
                          }}
                        >
                          Root Invalidated
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => handleRevoke(cred)}
                        >
                          <Ban size={14} />
                          Revoke (O(1) Merkle Update)
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
