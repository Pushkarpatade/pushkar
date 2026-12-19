"""Verified knowledge graph, live Render portals, IJCRT author profile, and certificate vault."""

from typing import Dict, List, Any

IJCRT_AUTHOR_URL = "https://ijcrt.org/author_details.php?name=Pushkar%20Patade&slot=3"

PROFILE_SUMMARY = {
    "name": "Pushkar Manohar Patade",
    "role": "Cybersecurity & SOC Analyst, AI/ML, Agentic AI, LLM Security & Applied Data Science Engineer",
    "tagline": "Architecting production AI agents, LLM security guardrails, automated AI evaluation harnesses, and sub-5ms distributed inference pipelines.",
    "focus": (
        "Core specialization in AI/ML, Agentic AI Workflows (LangGraph, Multi-Agent DAGs), LLM Security & Guardrails "
        "(prompt-injection firewall, Zero-Trust IAM risk ensembles, ZKP identity), AI Evaluation (faithfulness, groundedness, benchmark suites), "
        "and Production Scalability / P99 Latency Reduction (dual-layer Redis + in-memory caching, parallel async fan-out, fast-path routing)."
    ),
    "problems_i_solve": [
        "Slashing LLM & API P99 latency (from multi-second cold calls to <5ms cached/fast-path hits) using Redis + in-memory semantic caches and asyncio parallel retrieval.",
        "Hardening enterprise LLM & Agentic workflows against prompt injection, hallucination, and credential leaks with LangGraph deterministic guardrails & evaluation suites.",
        "Deploying end-to-end production AI systems—combining FastAPI microservices, React UIs, RAG vector stores (Qdrant), and automated CI/Render pipelines.",
        "Bridging ML anomaly scoring (Random Forest / Isolation Forest) and privacy-preserving identity (FedID ZKP) into practical enterprise defenses.",
    ],
    "location": "Pune, Maharashtra, India",
    "email": "pushkarpatade97@gmail.com",
    "phone": "+91 87883 24519",
    "github": "https://github.com/Pushkarpatade",
    "ijcrt_author": IJCRT_AUTHOR_URL,
    "cgpa": "7.28 / 10.0",
    "university": "MIT Art, Design & Technology University (MIT ADT), Pune (B.Tech CSE Cybersecurity, 2023-2027, Graduating 2027)",
    "class_12": {
        "saved_score": "69.9%",
        "official_marksheet": "69.2% (346 / 500)",
        "board": "CBSE Senior School Certificate Examination, 2023",
        "school": "Modern English School, Belhe / Pune, Maharashtra (Code 30427)",
        "roll_no": "15622916",
        "subjects": "English Core: 70, Physics: 73, Chemistry: 64, Mathematics: 54, Physical Education: 85",
    },
    "class_10": {
        "score": "91.4% (457 / 500)",
        "board": "CBSE Secondary School Examination, 2021",
        "school": "Kukadi Valley Public School (KVPS), Junnar, Pune (Code 30186)",
        "roll_no": "15156550",
        "subjects": "English: 93, Hindi: 95, Mathematics Standard: 87, Science: 87, Social Science: 95",
    },
    "internships": [
        "Machine Learning Intern — Alpha Innovation (05 Jul 2025 – 01 Sep 2025, Certificate ID: NhdIEJDg33, UID: ALPH07ML068)",
        "MERN Stack Intern — Vidhyashala / upGrad (15 Jun 2025 – 15 Jul 2025, Certificate No: VID24564)",
    ],
    "research": (
        "Published 2 peer-reviewed research papers in IJCRT (Author Profile: https://ijcrt.org/author_details.php?name=Pushkar%20Patade&slot=3), "
        "including 'AI-Driven Zero-Trust Identity Risk & Adaptive Access Engine' combining FastAPI, Random Forest & Isolation Forest alongside SIEM/OCSF."
    ),
}

CERTIFICATES: Dict[str, Dict[str, Any]] = {
    "resume": {
        "id": "resume",
        "title": "Pushkar Patade — Updated Resume (AI/ML, Agentic AI & Security)",
        "category": "education",
        "type": "pdf",
        "url": "/Pushkar_Patade_Resume.pdf",
        "thumb": "/assets/projects/engineeros_ai.jpg",
        "issuer": "MIT ADT University Candidate Dossier",
        "date": "2026",
        "keywords": ["resume", "cv", "bio", "download resume", "pdf"],
        "analysis": (
            "Master resume covering B.Tech CSE (7.28 CGPA), Alpha Innovation ML & Vidhyashala upGrad MERN internships, "
            "6 live deployed AI/Agentic/Security systems, 2 IJCRT research publications, SQL Top 2% Distinction, and Power BI certs."
        ),
    },
    "class_12": {
        "id": "class_12",
        "title": "CBSE Class 12th Marksheet (2023) — 69.9% Noted / 69.2% Official (346/500)",
        "category": "education",
        "type": "image",
        "url": "/assets/certificates/vault/cbse_12th_marksheet_2023.jpg",
        "thumb": "/assets/certificates/vault/cbse_12th_marksheet_2023.jpg",
        "issuer": "CBSE • Modern English School (Roll No: 15622916)",
        "date": "12 May 2023",
        "keywords": ["12", "12th", "hsc", "twelve", "class 12", "69.9", "69.2", "senior secondary", "marksheet"],
        "analysis": (
            "Official CBSE Class 12th 2023 transcript (Regn: E223/30427/0016). "
            "Saved score: 69.9% (official sum 346/500 = 69.2%: English 70, Physics 73, Chemistry 64, Maths 54, PE 85; Result: PASS)."
        ),
    },
    "class_10": {
        "id": "class_10",
        "title": "CBSE Class 10th Marksheet (2021) — 91.4% (457/500)",
        "category": "education",
        "type": "image",
        "url": "/assets/certificates/vault/cbse_10th_marksheet_2021.jpg",
        "thumb": "/assets/certificates/vault/cbse_10th_marksheet_2021.jpg",
        "issuer": "CBSE • Kukadi Valley Public School, Junnar (Roll No: 15156550)",
        "date": "03 Aug 2021",
        "keywords": ["10", "10th", "ssc", "ten", "class 10", "91.4", "kvps", "secondary", "marksheet"],
        "analysis": (
            "91.4% (457/500) in CBSE Class 10th: English 93 (A1), Hindi 95 (A1), Social Science 95 (A1), Maths Standard 87 (A2), Science 87 (A2)."
        ),
    },
    "alpha_ml": {
        "id": "alpha_ml",
        "title": "Machine Learning Internship Certificate — Alpha Innovation",
        "category": "internship",
        "type": "image",
        "url": "/assets/certificates/vault/alpha_innovation_ml_internship.jpg",
        "thumb": "/assets/certificates/vault/alpha_innovation_ml_internship.jpg",
        "issuer": "Alpha Innovation (ID: NhdIEJDg33 • UID: ALPH07ML068)",
        "date": "Jul – Sep 2025",
        "keywords": ["alpha", "machine learning", "ml intern", "nhdiejdg33"],
        "analysis": (
            "Verified ML internship (05/07/25 to 01/09/25) focused on production model evaluation, feature engineering & inference tuning."
        ),
    },
    "vidhyashala_mern": {
        "id": "vidhyashala_mern",
        "title": "MERN Stack Internship Certificate — Vidhyashala (upGrad)",
        "category": "internship",
        "type": "image",
        "url": "/assets/certificates/vault/vidhyashala_upgrad_mern_internship.jpg",
        "thumb": "/assets/certificates/vault/vidhyashala_upgrad_mern_internship.jpg",
        "issuer": "Vidhyashala & upGrad (Cert No: VID24564)",
        "date": "Jun – Jul 2025",
        "keywords": ["vidhyashala", "upgrad", "mern", "vid24564"],
        "analysis": (
            "ISO-9001 certified full-stack React, Node.js, Express & MongoDB engineering internship powering scalable AI interfaces."
        ),
    },
    "ijcrt": {
        "id": "ijcrt",
        "title": "IJCRT Published Research Papers (2 Publications — Author Profile)",
        "category": "internship",
        "type": "pdf",
        "url": "/assets/certificates/Pushkar_Patade_Research_Paper_Certificate.pdf",
        "thumb": "/assets/certificates/ijcrt_research_certificate.png",
        "issuer": "International Journal of Creative Research Thoughts (IJCRT)",
        "date": "2026",
        "keywords": ["ijcrt", "research", "paper", "publication", "zero trust", "isolation forest"],
        "analysis": (
            "2 peer-reviewed IJCRT publications (https://ijcrt.org/author_details.php?name=Pushkar%20Patade&slot=3), "
            "including AI-Driven Zero-Trust Identity Risk & Adaptive Access Engine with FastAPI, Random Forest & Isolation Forest."
        ),
    },
    "sql_pbi": {
        "id": "sql_pbi",
        "title": "SQL Top 2% Distinction (100%) & Power BI Certified (HD PDF)",
        "category": "technical",
        "type": "pdf",
        "url": "/assets/certificates/Pushkar_Patade_SQL_and_PowerBI_Certificates_HD.pdf",
        "thumb": "/assets/projects/engineeros_ai.jpg",
        "issuer": "Science of Apps (SOA-SQL-V8KZ-DKBK) & insiderOne (IO-PBI-DLT4KEZM)",
        "date": "2025–2026",
        "keywords": ["sql", "power bi", "powerbi", "top 2%", "100%", "soa-sql"],
        "analysis": (
            "Top 2% Distinction with 100% score in SQL Fundamentals + insiderOne Power BI Certification—proving strong relational query optimization & BI pipelines."
        ),
    },
    "ciphathon": {
        "id": "ciphathon",
        "title": "Ciphathon ’26 — 24-Hr National Cybersecurity Hackathon & CTF",
        "category": "hackathon",
        "type": "image",
        "url": "/assets/certificates/vault/ciphathon_26_mit_wpu.jpg",
        "thumb": "/assets/certificates/vault/ciphathon_26_mit_wpu.jpg",
        "issuer": "MIT World Peace University (MIT-WPU), Pune • HackX & IEEE",
        "date": "27–28 Mar 2026",
        "keywords": ["ciphathon", "ctf", "cyberhackathon", "mit wpu"],
        "analysis": (
            "24-hour intensive National-level Cybersecurity Hackathon & CTF validating real-time threat modeling and exploit defense."
        ),
    },
    "ignisia": {
        "id": "ignisia",
        "title": "Ignisia ’26 — National Level AI Hackathon (Team ADT Automators)",
        "category": "hackathon",
        "type": "image",
        "url": "/assets/certificates/vault/ignisia_26_mit_wpu.jpg",
        "thumb": "/assets/certificates/vault/ignisia_26_mit_wpu.jpg",
        "issuer": "Unstop • MIT World Peace University, Pune",
        "date": "03 Nov 2026",
        "keywords": ["ignisia", "automators", "unstop"],
        "analysis": "National Level AI Hackathon engineering autonomous agent workflows.",
    },
    "mit_adt_grand": {
        "id": "mit_adt_grand",
        "title": "MIT-ADT AI Grand Challenge 2026 (Team Neural Nexus)",
        "category": "hackathon",
        "type": "image",
        "url": "/assets/certificates/vault/mit_adt_ai_grand_challenge_2026.jpg",
        "thumb": "/assets/certificates/vault/mit_adt_ai_grand_challenge_2026.jpg",
        "issuer": "MIT ADT University, Pune • Unstop",
        "date": "2026",
        "keywords": ["grand challenge", "neural nexus", "mit adt"],
        "analysis": "Flagship university-wide AI competition representing Team Neural Nexus.",
    },
    "agentic_ai_nov": {
        "id": "agentic_ai_nov",
        "title": "Agentic AI Hackathon (Product Space — Nov 2026)",
        "category": "hackathon",
        "type": "image",
        "url": "/assets/certificates/vault/unstop_agentic_ai_nov26.jpg",
        "thumb": "/assets/certificates/vault/unstop_agentic_ai_nov26.jpg",
        "issuer": "Product Space • Unstop",
        "date": "04 Nov 2026",
        "keywords": ["product space", "nov"],
        "analysis": "Agentic AI Hackathon validating autonomous multi-step tool calling & stateful reflection workflows.",
    },
    "agentic_ai_oct": {
        "id": "agentic_ai_oct",
        "title": "Agentic AI Hackathon — Team SYNC (Product Space — Oct 2026)",
        "category": "hackathon",
        "type": "image",
        "url": "/assets/certificates/vault/unstop_agentic_ai_oct26.jpg",
        "thumb": "/assets/certificates/vault/unstop_agentic_ai_oct26.jpg",
        "issuer": "Product Space • Unstop",
        "date": "05 Oct 2026",
        "keywords": ["sync", "oct"],
        "analysis": "Collaborative Agentic AI sprint focused on evaluation benchmarks and LLM guardrails.",
    },
    "sih_25": {
        "id": "sih_25",
        "title": "Smart India Hackathon (SIH ’25) Pitch Deck — VisionCheckout AI",
        "category": "hackathon",
        "type": "pdf",
        "url": "/assets/hackathon/SIH_2025_Vision_Auto_Billing_ThunderForge.pdf",
        "thumb": "/assets/projects/visioncheckout.jpg",
        "issuer": "SIH 2025 • Team Thunder Forge",
        "date": "2025",
        "keywords": ["sih", "smart india", "visioncheckout", "thunder forge", "pitch deck"],
        "analysis": (
            "YOLOv8 + OpenCV real-time multi-product retail billing system with IoU occlusion anti-tampering and sub-100ms edge inference."
        ),
    },
}

PROJECTS_CATALOG = [
    {
        "id": "engineeros",
        "name": "EngineerOS — Distributed Multi-Agent Orchestrator & LLM Gateway",
        "domain": "Agentic AI, LLM Guardrails, Redis Latency & Eval",
        "tech_stack": ["Node.js", "Express", "LangGraph DAG", "Upstash Redis", "LLM Guardrails", "React + Vite"],
        "summary": "Production multi-agent gateway combining LangGraph DAG routing, Upstash Redis semantic caching for P99 latency reduction, prompt-injection guardrails, and telemetry observability.",
        "live_url": "https://engineeros-web.onrender.com/",
        "github_url": "https://github.com/Pushkarpatade/engineeros",
        "image": "/assets/projects/engineeros_ai.jpg",
    },
    {
        "id": "bharat_msme",
        "name": "BharatAgentic MSME AgentOS — Sovereign Enterprise RAG",
        "domain": "Autonomous Multi-Agent AI, Qdrant RAG & Evaluation",
        "tech_stack": ["Python", "Groq Inference", "Qdrant RAG", "LangGraph", "Eval Suite", "Streamlit"],
        "summary": "Production multi-agent architecture automating MSME scheme eligibility & GST compliance using Groq low-latency inference, Qdrant vector RAG, and self-correcting verification.",
        "live_url": "https://bharat-msme-agentos.onrender.com/",
        "github_url": "https://github.com/Pushkarpatade/BHARAT-AGENTIC-2026",
        "image": "/assets/projects/sentinel_agents.jpg",
    },
    {
        "id": "sentinel",
        "name": "SentinelAI — Autonomous AI SOC & Threat Telemetry",
        "domain": "AI-Driven Cybersecurity, LangGraph & LLM Guardrails",
        "tech_stack": ["FastAPI", "LangGraph SOC", "Suricata / Wazuh", "VirusTotal API", "Qdrant RAG", "React 18"],
        "summary": "Real-time autonomous SOC triage ingesting Suricata/Wazuh alerts with LangGraph investigation workflows, VirusTotal enrichment, and Qdrant runbook RAG.",
        "live_url": "https://sentinelai-soc.onrender.com/",
        "github_url": "https://github.com/Pushkarpatade/sentinelai",
        "image": "/assets/projects/sentinel_agents.jpg",
    },
    {
        "id": "visioncheckout",
        "name": "VisionCheckout AI — Retail Smart Self-Checkout (SIH ’25)",
        "domain": "Real-Time Computer Vision, Sensor Fusion & Edge Inference",
        "tech_stack": ["YOLOv8", "OpenCV", "FastAPI", "PyTorch", "IoU Occlusion", "Sensor Fusion"],
        "summary": "Automated grocery & retail checkout using multi-product YOLOv8 + OpenCV detection, spatial IoU occlusion loss prevention, and sensor fusion.",
        "live_url": "https://vision-auto-billing.onrender.com/",
        "github_url": "https://github.com/Pushkarpatade/vision-auto-billing",
        "image": "/assets/projects/visioncheckout.jpg",
    },
    {
        "id": "travel_agent",
        "name": "TravelPilot — Multi-Agent Execution & API Planner",
        "domain": "Autonomous Tool-Calling & Constraints Routing",
        "tech_stack": ["Python", "LangGraph", "Structured Tooling", "Async APIs", "Redis Cache"],
        "summary": "Stateful multi-agent orchestration engine solving constrained real-time routing and tool-execution pipelines.",
        "live_url": "https://travel-agent-final99.onrender.com/",
        "github_url": "https://github.com/Pushkarpatade/travel-agent-final99",
        "image": "/assets/projects/engineeros_ai.jpg",
    },
    {
        "id": "fedid",
        "name": "FedID — Privacy-Preserving Zero-Knowledge Identity",
        "domain": "Zero-Knowledge Proofs, Investor: Sarang & Cryptography",
        "tech_stack": ["Zero-Knowledge Proofs", "Solidity", "React", "Node.js", "Express", "MongoDB"],
        "summary": "Decentralized ZKP verification platform (credentialed with investor backing from Sarang) validating trust scores via React, Node.js, Solidity & MongoDB without exposing raw PII.",
        "live_url": "/projects/fed-identity/index.html",
        "github_url": "https://github.com/Pushkarpatade/fed-idnetity",
        "image": "/assets/projects/fedid_zkp.jpg",
    },
    {
        "id": "ijcrt",
        "name": "AI-Driven Zero-Trust Identity Risk Engine (IJCRT Research)",
        "domain": "Applied ML Anomaly Scoring & Adaptive IAM",
        "tech_stack": ["FastAPI", "Random Forest", "Isolation Forest", "Zero-Trust IAM", "SIEM / OCSF"],
        "summary": "FastAPI risk engine pairing Random Forest & Isolation Forest anomaly ensembles to revoke compromised sessions in real time.",
        "live_url": IJCRT_AUTHOR_URL,
        "github_url": "https://github.com/Pushkarpatade/PBL-AI-driven-identity-risk-and-adaptive-access-engine",
        "image": "/assets/certificates/ijcrt_research_certificate.png",
    },
]

EVAL_PILLARS = (
    "Production Architecture Approach: End-to-end ownership combining LangGraph Multi-Agent Orchestration, "
    "LLM Security Guardrails, Automated AI Evaluation (faithfulness, groundedness, latency telemetry), Redis + Parallel Async Caching, and Full-Stack Deployment. "
    "Note on Scale: All portfolio systems are active, continuously evolving live builds (some running on free-tier cloud hosting where cold starts or occasional edge errors may occur while scaling toward full enterprise load)."
)


def find_matching_attachments(query: str, max_items: int = 2) -> List[Dict[str, str]]:
    """Return directly embeddable PDF/image proof cards AND live clickable project cards when relevant."""
    q = query.lower()
    matches: List[Dict[str, str]] = []

    project_triggers = {
        "engineeros": ["engineeros", "engineer os"],
        "visioncheckout": ["visioncheckout", "vision checkout", "billing", "grocery"],
        "bharat_msme": ["bharat", "msme"],
        "sentinel": ["sentinel", "soc", "siem", "suricata", "wazuh"],
        "travel_agent": ["travel", "travelpilot"],
        "fedid": ["fedid", "fed id", "fed-id", "zkp", "sarang"],
    }
    for pid, kws in project_triggers.items():
        if any(kw in q for kw in kws):
            proj = next((p for p in PROJECTS_CATALOG if p["id"] == pid), None)
            if proj:
                matches.append({
                    "id": proj["id"],
                    "title": proj["name"],
                    "type": "web",
                    "url": proj["live_url"],
                    "thumb": proj["image"],
                    "issuer": f"Live Working App • {proj['domain']}",
                })

    doc_triggers = ["cert", "certificate", "marksheet", "pdf", "proof", "resume", "cv", "show", "image", "score", "marks"]
    explicit_ids = ["ijcrt", "ciphathon", "ignisia", "alpha", "vidhyashala", "upgrad", "sih", "sql", "power bi", "powerbi", "12th", "10th", "grand challenge"]
    if any(t in q for t in doc_triggers + explicit_ids):
        for cert in CERTIFICATES.values():
            if len(matches) >= max_items:
                break
            if any(kw in q for kw in cert["keywords"]):
                matches.append({
                    "id": cert["id"],
                    "title": cert["title"],
                    "type": cert["type"],
                    "url": cert["url"],
                    "thumb": cert["thumb"],
                    "issuer": cert["issuer"],
                })

    return matches[:max_items]
