import React from 'react';
import {
  ShieldCheck,
  Layers,
  FileCheck2,
  KeyRound,
  Terminal,
  Globe,
} from 'lucide-react';
import { DOMAIN_PRESETS } from '../data/mockProtocolData';

export default function Navbar({
  activeTab,
  onSelectTab,
  selectedDomain,
  onSelectDomain,
  credentialsCount,
  revokedCount,
  hasProof,
}) {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: Layers },
    { id: 'issuer', label: 'Issuer Portal', icon: FileCheck2 },
    {
      id: 'holder',
      label: 'Credential Holder',
      icon: KeyRound,
      count: hasProof ? 'π Ready' : `${credentialsCount}`,
    },
    { id: 'verifier', label: 'Verifier Portal', icon: ShieldCheck },
    {
      id: 'revocation',
      label: 'Admin Console',
      icon: Terminal,
      count: revokedCount > 0 ? `${revokedCount} Revoked` : `${credentialsCount} Anchored`,
    },
  ];

  return (
    <header className="navbar-header">
      <div className="navbar-top-row">
        <div className="brand-lockup">
          <div className="brand-icon-box" aria-hidden="true">
            <ShieldCheck size={22} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-title-row">
              <span className="brand-name">CredenSync</span>
              <span className="brand-version">ZK-SNARK · POLYGON</span>
            </div>
            <div className="brand-subtitle">
              Privacy-Preserving Blockchain Credential Authentication
            </div>
          </div>
        </div>

        <div className="navbar-controls">
          <div
            className="segmented-control"
            role="group"
            aria-label="Domain Preset Switcher"
          >
            {Object.values(DOMAIN_PRESETS).map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`segmented-btn ${selectedDomain === preset.id ? 'active' : ''}`}
                onClick={() => onSelectDomain(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="network-pill" title="Polygon Amoy Testnet & IPFS Pinning">
            <span className="pulse-dot" />
            <Globe size={14} />
            <span>Polygon Amoy · Live</span>
          </div>
        </div>
      </div>

      <nav className="navbar-tabs-row" aria-label="Protocol Views">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`nav-tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => onSelectTab(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="nav-tab-count">{tab.count}</span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
