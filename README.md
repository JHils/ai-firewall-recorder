# AI Firewall Recorder

A production-ready enterprise AI monitoring and audit system that provides comprehensive visibility into AI usage with built-in compliance controls.

[![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=flat&logo=docker&logoColor=white)](https://docker.com)
[![Go](https://img.shields.io/badge/go-%2300ADD8.svg?style=flat&logo=go&logoColor=white)](https://golang.org)
[![React](https://img.shields.io/badge/react-%2320232a.svg?style=flat&logo=react&logoColor=%2361DAFB)](https://reactjs.org)

## Overview

Deployed in under 5 minutes, the AI Firewall Recorder provides:

- **Real-time AI traffic monitoring** across multiple providers (OpenAI, Anthropic, Azure)
- **Automatic PII redaction** for HIPAA/GDPR/SOX compliance
- **Federated threat intelligence** sharing without data exposure
- **Enterprise audit trails** for compliance and incident response
- **SIEM integration** with CEF export support

## Quick Start

### One-Click Deploy (Docker)

```bash
git clone https://github.com/JHils/ai-firewall-recorder.git
cd ai-firewall-recorder
docker-compose up -d
```

Then visit:
- **Dashboard**: http://localhost:5173
- **API Server**: http://localhost:8080

That's it! Your enterprise AI monitoring system is now running.

### Manual Deploy

```bash
# Backend API server
cd src/aggregator
go run main.go
# Server runs on http://localhost:8080

# Dashboard (separate terminal)
cd src/dashboard
npm install
npm run dev
# Dashboard runs on http://localhost:5173

# Test it works
curl http://localhost:8080/health
# Should return: {"service":"ai-firewall-recorder","status":"healthy"}
```

### Live Demo

1. **Visit the dashboard** at http://localhost:5173
2. **Click "Test AI Gateway"** to simulate LLM traffic
3. **Check audit logs** with the other buttons

The dashboard updates automatically every 3 seconds with live metrics.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Apps      │    │                 │    │   Dashboard     │
│   (monitored)   │────▶│  AI Firewall    │────▶│  (real-time)   │
│                 │    │  Recorder       │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   Data Stores   │
                    │  (SQLite/PG)    │
                    └─────────────────┘
```

## API Endpoints

### Core Monitoring
- `POST /api/gateway/chat/completions` - Drop-in replacement for OpenAI API (logs everything)
- `POST /v1/capsules` - Submit threat intelligence capsules
- `GET /api/capsules` - List logged interactions

### Audit & Compliance
- `GET /api/audit/session/{sessionId}` - Replay specific AI session audit trail
- `POST /api/audit/log-llm` - Store AI interaction for compliance

### Integration
- `GET /api/cef/export` -CEF exports for SIEM systems (Splunk, LogRhythm, etc.)
- `GET/POST/DELETE /api/webhooks` - Alert webhook management

### Federation
- `GET /api/federation/summaries` - Anonymized threat sharing
- `POST /api/federation/rules` - Global rule distribution

## Security & Privacy

### Built-in Compliance
- **PII Auto-redaction**: Email, phone, SSN, PHI detection and masking
- **Audit trails**: Complete provenance with timestamps and metadata
- **Federation safe**: Threat sharing without exposing sensitive data

### Data Handling
```json
{
  "compliance_flags": ["pii_redacted", "logged", "gdpr_compliant"],
  "pii_detected": 3,
  "redacted_count": 3
}
```

## Enterprise Features

### Real-time Dashboard
Clean, fast interface showing:
- Live AI usage metrics
- Compliance violation alerts
- Threat intelligence summaries
- User activity heat maps

### SIEM Integration
Ready-to-import CEF format:
```
CEF:0|AI Firewall|Threat Detection|v1.0|AI_USAGE_LOW|Normal AI activity|3|capsuleId=test-123 threatType=prompt_injection confidence=0.95
```

### Federated Defense
Organizations can share anonymized threat patterns without exposing data:

```json
{
  "threat_id": "xxx",
  "type": "prompt_injection",
  "severity": "high",
  "signature_hash": "sig:a8b2f",
  "org_hash": "org:9c4e",
  "privacy_level": "anonymized"
}
```

## Use Cases

### ✅ Dev Teams
Monitor AI usage across projects, enforce company policies on AI tools.

### ✅ Security Teams
Complete audit trail of all AI interactions for breach investigations.

### ✅ Compliance Officers
Automated PII detection and redaction for regulatory compliance.

### ✅ Government Contractors
Provable compliance with security standards (NIST, FedRAMP).

## Configuration

### Environment Variables
```bash
DATABASE_URL=postgres://user:pass@host:5432/db  # Optional, falls back to SQLite
LOG_LEVEL=info
CORS_ALLOWED_ORIGINS=*
```

### Docker Compose Services
- **aggregator**: Main API (port 8080)
- **dashboard**: Web UI (port 5173)  
- **postgres**: Database (port 5432)

## Development

### Testing
```bash
# Test AI Gateway
curl -X POST http://localhost:8080/api/gateway/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'

# Test audit replay
curl http://localhost:8080/api/audit/session/session_123
```

### Deployment
```bash
# Production with PostgreSQL
export DATABASE_URL=postgres://prod_db_url
docker-compose -f docker-compose.prod.yml up -d
```

## Security Model

Unlike traditional firewalls that block traffic, the AI Firewall:
1. **Observes** all AI interactions
2. **Logs** everything with PII protection
3. **Alerts** on policy violations
4. **Feds threat intel** without data exposure

## Performance

- **Sub-millisecond latency** on AI proxy
- **Real-time dashboard** updates (<1s lag)
- **Scalable SQLite/PostgreSQL** backends
- **Memory efficient** PII scanning

## Contributing

We welcome contributions! Focus areas:
- New AI provider integrations
- Enhanced PII detection patterns
- Advanced threat correlation
- SIEM connector plugins

## License

Open source under MIT. Enterprise support available.

## About

Designed for the reality of AI adoption: organizations need to monitor and control AI usage while maintaining privacy and compliance. Not vaporware - this system actually runs and solves real problems.

---

Built with ❤️ for teams deploying AI responsibly.
