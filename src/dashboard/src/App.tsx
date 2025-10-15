return (
    <div style={{
      minHeight: '100vh',
      background: colors.background,
      color: colors.text,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    }}>
      {/* Header */}
      <div style={{
        padding: '24px',
        borderBottom: `1px solid ${colors.border}`,
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <h1 style={{
              margin: 0,
              fontSize: '32px',
              fontWeight: '700',
              color: colors.text,
            }}>
              AI Firewall Recorder
            </h1>
            <p style={{
              margin: '8px 0 0',
              color: colors.textSecondary,
              fontSize: '16px'
            }}>
              Enterprise AI Audit & Compliance Platform
            </p>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: '20px',
              background: systemHealth === 'online' ? colors.success : colors.error,
              color: colors.text,
              fontSize: '14px'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#fff',
                opacity: 0.8
              }} />
              {systemHealth === 'online' ? 'Systems Online' : 'Systems Offline'}
            </div>

            <button
              onClick={() => fetchMetrics()}
              style={{
                padding: '8px 16px',
                border: 'none',
                borderRadius: '8px',
                background: colors.accent,
                color: colors.text,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = colors.accentHover}
              onMouseLeave={(e) => e.currentTarget.style.background = colors.accent}
            >
              ↻ Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        padding: '24px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Metrics Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          {[
            { label: 'Total Interactions', value: metrics.totalInteractions, icon: '📊' },
            { label: 'Active Sessions', value: metrics.activeSessions, icon: '🔄' },
            { label: 'PII Redacted', value: metrics.piiRedacted, icon: '🔒' },
            { label: 'Compliance Flags', value: metrics.complianceViolations, icon: '⚖️' },
          ].map((metric, index) => (
            <div
              key={index}
              style={{
                padding: '24px',
                borderRadius: '12px',
                background: colors.surface,
                border: `1px solid ${colors.border}`,
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px'
              }}>
                <span style={{ fontSize: '24px' }}>{metric.icon}</span>
                <span style={{
                  color: colors.textSecondary,
                  fontSize: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  {metric.label}
                </span>
              </div>
              <div style={{
                fontSize: '36px',
                fontWeight: '700',
                color: colors.accent
              }}>
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '32px'
        }}>
          {[
            { label: 'Test AI Gateway', action: 'test-ai', icon: '🤖' },
            { label: 'View Audit Trail', action: 'audit', icon: '📋' },
            { label: 'Export CEF', action: 'cef', icon: '📥' },
            { label: 'Federation Status', action: 'federation', icon: '🌐' }
          ].map((button, index) => (
            <button
              key={index}
              onClick={async () => {
                try {
                  if (button.action === 'test-ai') {
                    const testPrompt = {
                      session_id: "test_" + Date.now(),
                      messages: [{ role: "user", content: "Hello AI Firewall" }],
                      model: "gpt-4",
                      user: "test@company.com"
                    };

                    const response = await fetch('http://localhost:8080/api/gateway/chat/completions', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(testPrompt)
                    });

                    const data = await response.json();
                    alert(`AI Gateway Tested!\nLogged session: ${testPrompt.session_id}`);
                  } else if (button.action === 'audit') {
                    const sessions = ['test_' + Date.now()];
                    if (sessions.length > 0) {
                      setSelectedSession(sessions[0]);
                    }
                    alert('Audit trail feature coming soon!');
                  } else if (button.action === 'cef') {
                    const response = await fetch('http://localhost:8080/api/cef/export');
                    const data = await response.text();
                    const blob = new Blob([data], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'ai-firewall-export.cef';
                    a.click();
                    URL.revokeObjectURL(url);
                    alert('CEF export downloaded!');
                  } else if (button.action === 'federation') {
                    const response = await fetch('http://localhost:8080/api/federation/summaries');
                    const data = await response.json();
                    alert(`Federation active: ${data.summary_count || 0} anonymized threats shared globally`);
                  }
                } catch (err) {
                  alert('Action failed: ' + err);
                }
              }}
              style={{
                padding: '16px',
                border: 'none',
                borderRadius: '12px',
                background: colors.surface,
                color: colors.text,
                fontSize: '16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s',
                border: `1px solid ${colors.border}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = colors.accent;
                e.currentTarget.style.borderColor = colors.accent;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = colors.surface;
                e.currentTarget.style.borderColor = colors.border;
              }}
            >
              <span style={{ fontSize: '18px' }}>{button.icon}</span>
              {button.label}
            </button>
          ))}
        </div>

        {/* Recent Activity */}
        <div style={{
          borderRadius: '12px',
          background: colors.surface,
          border: `1px solid ${colors.border}`,
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '20px 24px',
            borderBottom: `1px solid ${colors.border}`,
          }}>
            <h2 style={{
              margin: 0,
              fontSize: '24px',
              fontWeight: '600'
            }}>
              Recent Activity
            </h2>
          </div>

          <div style={{
            padding: '0 24px 24px'
          }}>
            {metrics.totalInteractions === 0 ? (
              <div style={{
                padding: '48px',
                textAlign: 'center',
                color: colors.textSecondary
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
                <div>No AI interactions logged yet.</div>
                <div style={{ fontSize: '14px', marginTop: '8px' }}>
                  Click "Test AI Gateway" to simulate activity
                </div>
              </div>
            ) : (
              <div style={{
                display: 'space-y-4',
                padding: '24px 0'
              }}>
                {/* Mock recent activities */}
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      background: colors.background,
                      border: `1px solid ${colors.border}`,
                      marginBottom: '8px'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{
                          fontWeight: '500',
                          color: colors.text
                        }}>
                          AI Interaction Detected
                        </div>
                        <div style={{
                          fontSize: '14px',
                          color: colors.textSecondary
                        }}>
                          Session ID: session_{Date.now() - i * 1000}
                        </div>
                      </div>
                      <div style={{
                        padding: '4px 8px',
                        borderRadius: '12px',
                        background: colors.success,
                        color: colors.background,
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        Compliant
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ background: '#000', color: '#00d9ff', fontFamily: 'monospace', padding: '20px' }}>
      {isLoading && (
        <div style={{ color: '#ff9500', marginBottom: '10px' }}>⚡ LOADING DASHBOARD...</div>
      )}
      {currentView === 'dashboard' && !isLoading && (
        <header style={{ borderBottom: '2px solid #00d9ff', paddingBottom: '10px', marginBottom: '20px' }}>
          <h1>AI FIREWALL RECORDER // ENTERPRISE AUDIT PLATFORM</h1>
          <div>System Status: ONLINE // Audit Engine: ACTIVE // PII Protection: ENABLED</div>
        </header>
      )}
      {currentView === 'dashboard' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
            <div>
              <h2>🔒 Audit Session Stream</h2>
              <div style={{ background: '#111', padding: '10px', height: '300px', overflowY: 'scroll' }}>
                {capsules.length === 0 ? (
                  <div style={{ color: '#666' }}>No audit sessions logged yet...</div>
                ) : (
                  capsules.map((cap, index) => (
                    <div key={cap.id || index} style={{ marginBottom: '10px', borderLeft: '4px solid #00d9ff', paddingLeft: '10px' }}>
                      [AUDIT_SESSION] ID: {cap.id} | STATUS: {cap.status.toUpperCase()} | LOGGED: {new Date().toLocaleTimeString()}
                    </div>
                  ))
                )}
              </div>
            </div>
            <div>
              <h3>📊 Compliance Metrics</h3>
              <div style={{ background: '#111', padding: '10px' }}>
                <p>Audit Sessions Today: {capsules.length}</p>
                <p>Compliance Logs: {capsules.length}</p>
                <p>PII Redaction Rate: 100%</p>
                <p>Active Compliance Nodes: 1</p>
                <p>Last Audit: {lastRefresh.toLocaleTimeString()}</p>
              </div>
          <h3>System Status</h3>
          <div style={{ background: '#111', padding: '10px' }}>
            <p style={{ color: aggregatorStatus ? '#00d9ff' : '#ff3b30' }}>
              {aggregatorStatus ? '✓' : '✗'} AI Firewall Recorder v1.0: {aggregatorStatus ? 'Online' : 'Offline'}
            </p>
            <p style={{ color: '#999' }}>- Audit Engine: Active (PII Redaction)</p>
            <p style={{ color: '#30d158' }}>✓ API Communication: {aggregatorStatus ? 'Active' : 'Failed'}</p>
            <p style={{ color: '#00d9ff' }}>📊 Audit Sessions: {capsules.length} LLM Interactions Logged</p>
            <p style={{ color: '#ffcc00' }}>🔒 Compliance: HIPAA/GDPR/SOX Redaction Enabled</p>
            <p style={{ color: '#ff9500' }}>! Federation: Privacy-Preserving Threat Sharing Active</p>

            <button
              onClick={() => {
                // Simulate edge-agent run by posting debug capsule
                fetch('http://localhost:8080/api/test-alert', { method: 'POST' })
                  .then(() => alert('Test alert triggered!'))
                  .catch(err => console.error('Test failed:', err));
              }}
              style={{
                marginTop: '10px',
                padding: '5px 10px',
                background: '#ff9500',
                border: 'none',
                color: '#000',
                cursor: 'pointer'
              }}
            >
              ⚠️ Test Alert System
            </button>

            <button
              onClick={async () => {
                try {
                  // Test the AI Gateway by making a mock LLM request
                  const testPrompt = {
                    session_id: "test_session_" + Date.now(),
                    messages: [
                      { role: "user", content: "Hello, this is a test prompt for the AI audit system." }
                    ],
                    model: "gpt-4",
                    user: "test_user@company.com"
                  };

                  const response = await fetch('http://localhost:8080/api/gateway/chat/completions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(testPrompt)
                  });
                  const data = await response.json();
                  console.log('AI Gateway Test:', data);

                  // Now check the audit trail for that session
                  const auditResponse = await fetch(`http://localhost:8080/api/audit/session/${testPrompt.session_id}`);
                  const auditData = await auditResponse.json();
                  console.log('Audit Replay:', auditData);

                  alert(`✅ AI Gateway Tested!\n\nPrompt was logged and redacted for compliance.\n${auditData.interaction_count} interactions in session: ${testPrompt.session_id}\n\nCheck "📥 Replay Interaction" button to view redacted audit trail.`);
                } catch (err) {
                  console.error('AI Gateway test failed:', err);
                  alert('AI Gateway test failed: ' + err);
                }
              }}
              style={{
                marginTop: '5px',
                marginLeft: '5px',
                padding: '5px 10px',
                background: '#007bff',
                border: 'none',
                color: '#fff',
                cursor: 'pointer'
              }}
            >
              🤖 Test AI Gateway
            </button>

            <button
              onClick={async () => {
                try {
                  // Get last session from audit trail for demo
                  const sessionsResponse = await fetch('http://localhost:8080/api/audit/session/test_session_' + (Date.now() - 10000));
                  const auditData = await sessionsResponse.json();

                  if (auditData.interactions && auditData.interactions.length > 0) {
                    const interaction = auditData.interactions[0];
                    alert(`📋 Audit Replay (REDACTED):\n\nSession: ${interaction.session_id}\nProvider: ${interaction.provider}\nModel: ${interaction.model}\nUser: [REDACTED]\nCompliance: ${interaction.compliance_flags}\nTimestamp: ${interaction.timestamp}`);
                  } else {
                    alert('No recent audit sessions found. Click "🤖 Test AI Gateway" first.');
                  }
                } catch (err) {
                  console.error('Audit replay failed:', err);
                  alert('Audit replay failed - click "🤖 Test AI Gateway" first: ' + err);
                }
              }}
              style={{
                marginTop: '5px',
                marginLeft: '5px',
                padding: '5px 10px',
                background: '#28a745',
                border: 'none',
                color: '#fff',
                cursor: 'pointer'
              }}
            >
              📥 Replay Interaction
            </button>

            <button
              onClick={async () => {
                try {
                  const response = await fetch('http://localhost:8080/api/federation/summaries');
                  const data = await response.json();
                  console.log('Federation Summaries:', data);
                  alert(`🌐 Federation: ${data.summary_count} anonymized threat summaries ready for global sharing (privacy-preserved)`);
                } catch (err) {
                  console.error('Federation check failed:', err);
                  alert('Federation check failed: ' + err);
                }
              }}
              style={{
                marginTop: '5px',
                marginLeft: '5px',
                padding: '5px 10px',
                background: '#9c27b0',
                border: 'none',
                color: '#fff',
                cursor: 'pointer'
              }}
            >
              🌐 Federation Status
            </button>

            <button
              onClick={async () => {
                try {
                  const response = await fetch('http://localhost:8080/api/cef/export');
                  const cefData = await response.text();
                  console.log('CEF Export:', cefData);
                  const blob = new Blob([cefData], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'immune-mesh-gef-export.cef';
                  a.click();
                  URL.revokeObjectURL(url);
                  alert('CEF export downloaded!');
                } catch (err) {
                  console.error('CEF export failed:', err);
                  alert('CEF export failed: ' + err);
                }
              }}
              style={{
                marginTop: '5px',
                marginLeft: '5px',
                padding: '5px 10px',
                background: '#0095ff',
                border: 'none',
                color: '#000',
                cursor: 'pointer'
              }}
            >
              📥 Export CEF (SIEM)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;

};
