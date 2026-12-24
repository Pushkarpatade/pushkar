# Pushkar Patade

Personal portfolio for my work across applied AI, cybersecurity, and software engineering.

The site is a lightweight, static portfolio with pages for my background, projects, certificates, and contact details. Its purpose is to make the work and the source repositories easy to explore.

## End-to-end projects (recommended starting order)

| Order | Project | Current scope |
| --- | --- | --- |
| 1 | [EngineerOS](https://github.com/Pushkarpatade/engineeros) | Modular React/Express engineering workspace with agent, auth, chat, and billing services |
| 2 | [TravelPilot](https://github.com/Pushkarpatade/travel-agent-final99) | Full-stack travel-planning prototype with research, itinerary generation, and disruption workflows |
| 3 | [SentinelAI](https://github.com/Pushkarpatade/sentinelai) | Defensive SOC prototype for event ingestion, alert correlation, and analyst-reviewed AI summaries |
| 4 | [VisionCheckout AI](https://github.com/Pushkarpatade/vision-auto-billing) | Camera-assisted checkout prototype with catalog lookup and review gates for uncertain matches |
| 5 | [BharatAgentic MSME Navigator](https://github.com/Pushkarpatade/MSMSE-AI-AGENT) | Streamlit demo for sample-profile extraction, illustrative checks, scheme discovery, and draft outputs |

These are prototypes at different stages, not claims of production readiness. Each project README describes implemented capabilities, setup requirements, and limitations.

## Earlier snapshots and focused experiments

- [PBL-SENTINEL-AI](https://github.com/Pushkarpatade/PBL-SENTINEL-AI) is a Phase 1 snapshot; [sentinelai](https://github.com/Pushkarpatade/sentinelai) is the fuller maintained build.
- [BHARAT-AGENTIC-2026](https://github.com/Pushkarpatade/BHARAT-AGENTIC-2026) is an earlier MSME demo snapshot; use [MSMSE-AI-AGENT](https://github.com/Pushkarpatade/MSMSE-AI-AGENT) for the fuller prototype.
- [TRAVEL-AGENT](https://github.com/Pushkarpatade/TRAVEL-AGENT) is a Phase 1 deployment/configuration snapshot; the complete source is in [travel-agent-final99](https://github.com/Pushkarpatade/travel-agent-final99).
- [FedID](https://github.com/Pushkarpatade/fed-idnetity) is an identity-verification UI concept, not a production identity or ZKP service.

## Architecture patterns in the projects

- **EngineerOS:** LangGraph state routing and specialized agents, a Redis-backed result cache with TTL/telemetry, and an embeddings-to-Qdrant retrieval path.
- **TravelPilot:** A LangGraph planning workflow that composes search, weather, maps, budget, and conflict-checking tools.
- **SentinelAI:** Security-event ingestion, rule-based checks and correlation, incident records, and analyst-reviewed AI summaries; response execution is disabled.
- **VisionCheckout:** Visual product candidates flow through a catalog and review gate; uncertain matches are not treated as verified SKUs.
- **BharatAgentic:** Sample-document extraction, illustrative checks, scheme retrieval, and generated drafts; no government portal integration.

These are project-specific implementations, not features of every repository. Use bounded timeouts and retries for external services, parallelize only independent work, and measure end-to-end p95/p99 latency before claiming performance. Production systems also need tested authentication and authorization, secret management, privacy controls, observability, evaluation, and failure handling.

## Site architecture

- `index.html`, `about.html`, `projects.html`, `certificates.html`, and `contact.html` provide the portfolio pages.
- `styles.css`, `app.js`, and `ai-widget.js` provide styling and browser-side interactions.
- `server.js` serves the static site through Express.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000`. The server uses the `PORT` environment variable when provided.
