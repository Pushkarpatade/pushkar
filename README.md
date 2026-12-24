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

## Engineering themes

The projects explore LLM provider integration, LangGraph workflows, tool routing, retrieval-augmented generation, vector embeddings, caching, and asynchronous work where calls are independent. These patterns are used only where appropriate in an individual project; they are not features of every repository. Performance claims should be backed by reproducible benchmarks. Production systems additionally need strong authentication and authorization, secret management, observability, privacy controls, evaluation, and tested failure handling.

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
