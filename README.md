# Pushkar Patade

Personal portfolio for my work across applied AI, cybersecurity, and software engineering.

The site is a lightweight, static portfolio with pages for my background, projects, certificates, and contact details. Its purpose is to make the work and the source repositories easy to explore.

## Selected projects

| Project | What it demonstrates |
| --- | --- |
| [SentinelAI](https://github.com/Pushkarpatade/sentinelai) | Defensive SOC prototype for event ingestion, alert correlation, and analyst-reviewed incident summaries |
| [VisionCheckout AI](https://github.com/Pushkarpatade/vision-auto-billing) | Camera-assisted retail checkout prototype with review gates for uncertain product matches |
| [TravelPilot](https://github.com/Pushkarpatade/travel-agent-final99) | LangGraph travel-planning prototype with itinerary research and disruption handling |
| [EngineerOS](https://github.com/Pushkarpatade/engineeros) | Modular engineering workspace with AI, authentication, chat, and billing services |
| [BharatAgentic MSME Navigator](https://github.com/Pushkarpatade/BHARAT-AGENTIC-2026) | AI-assisted scheme discovery and compliance-navigation demo |

These are projects at different stages, including prototypes and academic builds. Their READMEs describe current capabilities and limitations.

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
