import React, { useState, useMemo } from 'react';
import Navbar from './components/Navbar';
import OverviewTab from './components/OverviewTab';
import IssuerPortalTab from './components/IssuerPortalTab';
import HolderWalletTab from './components/HolderWalletTab';
import VerifierPortalTab from './components/VerifierPortalTab';
import RevocationConsoleTab from './components/RevocationConsoleTab';
import ActivityDrawer from './components/ActivityDrawer';
import {
  INITIAL_MERKLE_ROOT,
  createInitialCredentials,
  computeNextMerkleRoot,
  truncateMiddle,
} from './data/mockProtocolData';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDomain, setSelectedDomain] = useState('academic');
  const [credentials, setCredentials] = useState(() => createInitialCredentials());
  const [latestScanStatus, setLatestScanStatus] = useState(null);
  const [latestGeneratedProof, setLatestGeneratedProof] = useState(null);
  const [revocationMerkleRoot, setRevocationMerkleRoot] = useState(INITIAL_MERKLE_ROOT);
  const [telemetryEntries, setTelemetryEntries] = useState([]);

  const appendTelemetry = ({ category, tone = 'teal', message }) => {
    const timestamp = new Date().toISOString().slice(11, 19) + ' UTC';
    setTelemetryEntries((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp,
        category,
        tone,
        message,
      },
      ...prev.slice(0, 49),
    ]);
  };

  const revokedIds = useMemo(() => {
    const ids = new Set();
    for (const cred of credentials) {
      if (cred.status === 'REVOKED') {
        ids.add(cred.credentialId);
      }
    }
    return ids;
  }, [credentials]);

  const handleMintCredential = (newCred) => {
    setCredentials((prev) => [newCred, ...prev]);
    appendTelemetry({
      category: 'CID ANCHOR',
      tone: 'cyan',
      message: `${newCred.credentialId} → IPFS ${truncateMiddle(newCred.ipfsCid, 8, 6)} · Polygon Tx ${truncateMiddle(newCred.txHash, 8, 6)}`,
    });
  };

  const handleProofGenerated = (proof) => {
    setLatestGeneratedProof(proof);
    appendTelemetry({
      category: 'GROTH16 PROVE',
      tone: 'teal',
      message: `${proof.credentialId} · Claim "${proof.claimPredicate}" → Proof generated`,
    });
  };

  const handleRevokeCredential = (credentialId) => {
    const nextRoot = computeNextMerkleRoot(revocationMerkleRoot, credentialId);
    const revokedTimestamp =
      new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

    setRevocationMerkleRoot(nextRoot);
    setCredentials((prev) =>
      prev.map((cred) =>
        cred.credentialId === credentialId
          ? { ...cred, status: 'REVOKED', revokedAt: revokedTimestamp }
          : cred
      )
    );
    appendTelemetry({
      category: 'MERKLE REVOKE',
      tone: 'amber',
      message: `${credentialId} revoked · Root → ${truncateMiddle(nextRoot, 10, 8)}`,
    });
    return nextRoot;
  };

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        selectedDomain={selectedDomain}
        onSelectDomain={setSelectedDomain}
        credentialsCount={credentials.length}
        revokedCount={revokedIds.size}
        hasProof={Boolean(latestGeneratedProof)}
      />

      <main className="main-container">
        {activeTab === 'overview' && (
          <OverviewTab
            selectedDomain={selectedDomain}
            credentials={credentials}
            latestScanStatus={latestScanStatus}
            latestGeneratedProof={latestGeneratedProof}
            revocationMerkleRoot={revocationMerkleRoot}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'issuer' && (
          <IssuerPortalTab
            key={selectedDomain}
            selectedDomain={selectedDomain}
            onScanComplete={setLatestScanStatus}
            onMintCredential={handleMintCredential}
            onNavigate={setActiveTab}
            onLogTelemetry={appendTelemetry}
          />
        )}

        {activeTab === 'holder' && (
          <HolderWalletTab
            key={selectedDomain}
            selectedDomain={selectedDomain}
            credentials={credentials}
            revocationMerkleRoot={revocationMerkleRoot}
            latestGeneratedProof={latestGeneratedProof}
            onProofGenerated={handleProofGenerated}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'verifier' && (
          <VerifierPortalTab
            latestGeneratedProof={latestGeneratedProof}
            revokedIds={revokedIds}
            revocationMerkleRoot={revocationMerkleRoot}
            onLogTelemetry={appendTelemetry}
          />
        )}

        {activeTab === 'revocation' && (
          <RevocationConsoleTab
            credentials={credentials}
            revocationMerkleRoot={revocationMerkleRoot}
            onRevokeCredential={handleRevokeCredential}
            onNavigate={setActiveTab}
          />
        )}
      </main>

      <ActivityDrawer
        entries={telemetryEntries}
        onClear={() => setTelemetryEntries([])}
      />
    </div>
  );
}
