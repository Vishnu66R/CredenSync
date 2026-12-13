import React, { useState } from 'react';
import { Terminal, ChevronUp, ChevronDown, Trash2 } from 'lucide-react';

export default function ActivityDrawer({ entries, onClear }) {
  const [isOpen, setIsOpen] = useState(false);
  const latest = entries[0] || null;

  return (
    <aside className="telemetry-drawer" aria-label="Live Protocol Telemetry Log">
      <div
        className="telemetry-bar"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
      >
        <div className="telemetry-bar-left">
          <span className="pulse-dot" aria-hidden="true" />
          <Terminal size={15} color="#0D9488" style={{ flexShrink: 0 }} />
          <span className="telemetry-title">Live Protocol Telemetry Log</span>
          <span className="badge badge-teal">
            {entries.length} {entries.length === 1 ? 'event' : 'events'}
          </span>
          {!isOpen && latest && (
            <span className="telemetry-latest-preview">
              [{latest.timestamp}] {latest.category}: {latest.message}
            </span>
          )}
        </div>

        <div className="telemetry-bar-actions">
          {entries.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                onClear?.();
              }}
              title="Clear telemetry log"
            >
              <Trash2 size={13} />
              Clear
            </button>
          )}
          <span className="btn btn-secondary btn-sm" aria-hidden="true">
            {isOpen ? (
              <>
                Collapse <ChevronDown size={14} />
              </>
            ) : (
              <>
                Expand <ChevronUp size={14} />
              </>
            )}
          </span>
        </div>
      </div>

      {isOpen && (
        <div className="telemetry-panel">
          <div className="telemetry-log-list">
            {entries.length === 0 ? (
              <div className="telemetry-log-item" style={{ color: '#94A3B8' }}>
                Awaiting protocol events — run an AI audit, anchor a CID, generate or
                verify a Groth16 proof, or trigger a Merkle revocation.
              </div>
            ) : (
              entries.map((entry) => (
                <div key={entry.id} className="telemetry-log-item">
                  <span className="telemetry-ts">{entry.timestamp}</span>
                  <span className={`telemetry-tag ${entry.tone || 'teal'}`}>
                    {entry.category}
                  </span>
                  <span className="telemetry-msg">{entry.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
