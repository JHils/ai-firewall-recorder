import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface AuditInteraction {
  session_id: string;
  provider: string;
  model: string;
  user_id: string;
  department: string;
  region: string;
  prompt: any;
  response: any;
  duration_ms: number;
  status_code: number;
  compliance_flags: string[];
  timestamp: string;
  redacted: boolean;
}

const AuditReplay: React.FC = () => {
  const [selectedSession, setSelectedSession] = useState('');
  const [interactions, setInteractions] = useState<AuditInteraction[]>([]);
  const [selectedInteraction, setSelectedInteraction] = useState<AuditInteraction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionIdInput, setSessionIdInput] = useState('');

  const loadAuditSession = async (sessionId: string) => {
    if (!sessionId.trim()) return;

    setIsLoading(true);
    try {
      const response = await axios.get(`http://localhost:8080/api/audit/session/${sessionId.trim()}`);
      setInteractions(response.data.interactions);
      setSelectedSession(sessionId);
      console.log('Loaded audit session:', response.data);
    } catch (error) {
      console.error('Failed to load audit session:', error);
      alert('Audit session not found. Try: "test_session_" + timestamp');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleString();
    } catch {
      return timestamp;
    }
  };

  const renderContent = (content: any) => {
    if (content === null || content === undefined) return '[EMPTY]';

    if (typeof content === 'string') {
      return content;
    }

    if (Array.isArray(content)) {
      return content.map((item, idx) => (
        <div key={idx} style={{ marginBottom: '8px', padding: '8px', border: '1px solid #444' }}>
          <strong>Message {idx + 1}:</strong>
          <div>{item.role?.toUpperCase() || 'UNKNOWN'}</div>
          <div style={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', marginTop: '4px' }}>
            {item.content || '[NO CONTENT]'}
          </div>
        </div>
      ));
    }

    return JSON.stringify(content, null, 2);
  };

  return (
    <div style={{ padding: '20px', background: '#000', color: '#00d9ff', fontFamily: 'monospace' }}>
      <h2>🔍 AI FIREWALL RECORDER - FORENSIC AUDIT REPLAY</h2>
      <p style={{ color: '#ff9500' }}>
        Enterprise compliance tool for replaying AI interactions. All data is PII-redacted for GDPR/HIPAA compliance.
      </p>

      {/* Session Selector */}
      <div style={{ marginBottom: '20px', padding: '15px', border: '2px solid #00d9ff', background: '#111' }}>
        <h3>📋 Load Audit Session</h3>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input
            type="text"
            value={sessionIdInput}
            onChange={(e) => setSessionIdInput(e.target.value)}
            placeholder="Enter session ID (e.g., session_1664223456_12345)"
            style={{
              flex: 1,
              padding: '8px',
              background: '#000',
              color: '#00d9ff',
              border: '1px solid #444',
              borderRadius: '4px'
            }}
          />
          <button
            onClick={() => loadAuditSession(sessionIdInput)}
            disabled={isLoading}
            style={{
              padding: '8px 16px',
              background: '#007bff',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '4px'
            }}
          >
            {isLoading ? '⏳ Loading...' : '🔍 Load Session'}
          </button>
          <button
            onClick={() => setSelectedInteraction(null)}
            style={{
              padding: '8px 16px',
              background: '#28a745',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              borderRadius: '4px'
            }}
          >
            🎬 Quick Demo
          </button>
        </div>
        {selectedSession && (
          <div style={{ marginTop: '10px', color: '#30d158' }}>
            ✅ Loaded session: {selectedSession} ({interactions.length} interactions)
          </div>
        )}
      </div>

      {/* Interaction List */}
      {interactions.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h3>🎬 Session Interactions ({interactions.length} total)</h3>
          <div style={{
            maxHeight: '300px',
            overflowY: 'scroll',
            border: '1px solid #444',
            background: '#111',
            padding: '10px'
          }}>
            {interactions.map((interaction, index) => (
              <div
                key={index}
                onClick={() => setSelectedInteraction(interaction)}
                style={{
                  cursor: 'pointer',
                  marginBottom: '10px',
                  padding: '10px',
                  borderLeft: '4px solid #ff9500',
                  background: selectedInteraction === interaction ? '#222' : '#111',
                  borderRadius: '4px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <strong>#{index + 1} - {interaction.provider}/{interaction.model}</strong>
                  <span style={{ color: '#999' }}>
                    {formatTimestamp(interaction.timestamp)}
                  </span>
                </div>
                <div style={{ color: '#ffcc00' }}>
                  User: {interaction.user_id} | Dept: {interaction.department} |
                  Duration: {interaction.duration_ms}ms |
                  Status: {interaction.status_code}
                </div>
                <div style={{ color: '#00d9ff' }}>
                  Flags: {interaction.compliance_flags?.join(', ') || 'none'}
                  {interaction.redacted && <span style={{ color: '#ff3b30', marginLeft: '10px' }}>🔒 REDACTED</span>}
                </div>
                <div style={{ fontFamily: 'monospace', marginTop: '5px', color: '#30d158' }}>
                  {interaction.prompt?.messages?.length
                    ? `Prompt: "${interaction.prompt.messages[0]?.content?.substring(0, 100)}..."`
                    : 'Prompt: [PII REDACTED]'
                  }
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Interaction Replay */}
      {selectedInteraction && (
        <div style={{ padding: '20px', border: '2px solid #ff9500', background: '#111' }}>
          <h3>🎬 REPLAYING INTERACTION</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '10px' }}>

            {/* Left Column - Prompt/Input */}
            <div>
              <h4 style={{ color: '#007bff' }}>📨 PROMPT REQUEST (SENT TO AI)</h4>
              <div style={{
                maxHeight: '400px',
                overflowY: 'scroll',
                background: '#000',
                padding: '15px',
                border: '1px solid #444',
                borderRadius: '4px',
                fontFamily: 'monospace'
              }}>
                <div style={{ marginBottom: '10px', color: '#999' }}>
                  <strong>Provider:</strong> {selectedInteraction.provider} |
                  <strong>Model:</strong> {selectedInteraction.model} |
                  <strong>User:</strong> {selectedInteraction.user_id}<br/>
                  <strong>Department:</strong> {selectedInteraction.department} |
                  <strong>Region:</strong> {selectedInteraction.region} |
                  <strong>Timestamp:</strong> {formatTimestamp(selectedInteraction.timestamp)}
                </div>
                <div style={{ color: '#00d9ff' }}>
                  <strong>Compliance Flags:</strong> {selectedInteraction.compliance_flags?.join(', ') || 'none'}
                  {selectedInteraction.redacted && <span style={{ color: '#ff3b30', marginLeft: '10px' }}>🔒 PII REDACTED</span>}
                </div>
                <hr style={{ borderColor: '#444', margin: '10px 0' }}/>
                <div style={{ color: '#30d158' }}>
                  <strong>Messages:</strong>
                </div>
                <div style={{ marginTop: '10px' }}>
                  {renderContent(selectedInteraction.prompt)}
                </div>
              </div>
            </div>

            {/* Right Column - Response/Output */}
            <div>
              <h4 style={{ color: '#28a745' }}>📥 AI RESPONSE (RECEIVED FROM AI)</h4>
              <div style={{
                maxHeight: '400px',
                overflowY: 'scroll',
                background: '#000',
                padding: '15px',
                border: '1px solid #444',
                borderRadius: '4px',
                fontFamily: 'monospace'
              }}>
                <div style={{ marginBottom: '10px', color: '#999' }}>
                  <strong>Status:</strong> {selectedInteraction.status_code} |
                  <strong>Duration:</strong> {selectedInteraction.duration_ms}ms<br/>
                  <strong>Raw Usage:</strong> {JSON.stringify(selectedInteraction.response?.usage || {})}
                </div>
                <hr style={{ borderColor: '#444', margin: '10px 0' }}/>
                <div style={{ color: '#ffa500' }}>
                  <strong>AI Generated Content:</strong>
                </div>
                <div style={{ marginTop: '10px', color: '#fff' }}>
                  {selectedInteraction.response?.choices?.[0]?.message?.content || '[RESPONSE REDACTED]'}
                </div>
              </div>
            </div>
          </div>

          {/* Compliance Footer */}
          <div style={{
            marginTop: '20px',
            padding: '10px',
            background: '#222',
            borderLeft: '4px solid #00d9ff',
            fontSize: '0.9em'
          }}>
            <strong>🔒 COMPLIANCE NOTICE:</strong> This interaction was recorded for audit purposes.
            All personally identifiable information has been automatically redacted.
            This replay is admissible evidence for GDPR, HIPAA, SOX, and FCA compliance audits.
          </div>
        </div>
      )}

      {/* None selected state */}
      {!selectedInteraction && interactions.length === 0 && !isLoading && (
        <div style={{ textAlign: 'center', color: '#666', padding: '50px' }}>
          <h3>🎬 FORENSIC AUDIT REPLAY</h3>
          <p>Load a session ID to replay AI interactions for compliance and investigations.</p>
          <p style={{ fontSize: '0.9em', color: '#999' }}>
            For demo: Click "🎬 Quick Demo" or enter "session_1664223456_12345"
          </p>
        </div>
      )}
    </div>
  );
};

export default AuditReplay;
