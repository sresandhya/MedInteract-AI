# AI-First CRM — HCP Module (LogInteractionScreen)

An AI-powered Customer Relationship Management system for pharmaceutical field representatives, focused on Healthcare Professional (HCP) engagement tracking.

## Tech Stack

| Layer           | Technology                                                                     |
| --------------- | ------------------------------------------------------------------------------ |
| Frontend        | React 18 + Redux Toolkit                                                       |
| Backend         | Python + FastAPI                                                               |
| AI Agent        | LangGraph (StateGraph with ReAct pattern)                                      |
| LLM             | Cerebras `llama3.1-8b` (default) / Groq `llama-3.3-70b-versatile` (switchable) |
| Database        | SQLite (default) / PostgreSQL (switchable)                                     |
| Package Manager | uv (Python) + npm (Node)                                                       |
| Font            | Google Inter                                                                   |

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   React + Redux  │◄───►│  FastAPI Server   │◄───►│  SQLite / PgSQL  │
│   (Port 3000)    │     │  (Port 8000)      │     │                  │
└─────────────────┘     └────────┬───────────┘     └──────────────────┘
                                 │
                        ┌────────▼───────────┐
                        │  LangGraph Agent    │
                        │  (ReAct Pattern)    │
                        │  ┌───────────────┐  │
                        │  │ 5 Tools       │  │
                        │  │ + LLM Brain   │  │
                        │  └───────────────┘  │
                        └─────────────────────┘
```

### Agent Flow (LangGraph StateGraph)

```
START → agent_node (LLM + 5 tools bound)
          │
          ▼
     should_continue?
      ├── tool_calls exist → tool_node (execute tool) → back to agent_node
      └── no tool_calls   → END (return response to user)
```

## LangGraph Agent — 5 Tools

| #   | Tool                      | Description                                                                        |
| --- | ------------------------- | ---------------------------------------------------------------------------------- |
| 1   | `log_interaction`         | Log new HCP interactions. Auto-extracts entities, computes sentiment at save time. |
| 2   | `edit_interaction`        | Modify previously logged interaction fields. Maintains audit trail.                |
| 3   | `suggest_next_action`     | AI-recommended next best action based on interaction history.                      |
| 4   | `analyze_sentiment`       | Deep sentiment analysis of interaction notes. Saves result back to DB.             |
| 5   | `get_interaction_summary` | Executive briefing of all interactions with an HCP.                                |

## Features

- **Dual-Mode Interaction Logging**: Toggle between structured form and AI conversational chat on the same page
- **AI Chat Interface**: Natural language interaction logging via LangGraph agent
- **Structured Form**: Traditional form with HCP selector, interaction type, products, notes
- **Auto Sentiment Analysis**: Sentiment computed on every interaction at save time
- **Next Best Action Suggestions**: Data-driven recommendations for field reps
- **HCP Directory**: Card grid view of all healthcare professionals
- **Interaction History**: Searchable/filterable list with sentiment badges
- **Analytics Dashboard**: KPIs, interaction type breakdown, sentiment distribution, top HCPs
- **Toast Notifications**: Success/error feedback on all operations
- **Responsive Design**: Works on desktop, tablet, and mobile

---

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- [uv](https://docs.astral.sh/uv/) — Python package manager
- A Cerebras API key **or** a Groq API key

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd crm
```

### 2. Backend Setup

```bash
cd backend

# Copy env file and configure it (see "Environment Variables" section below)
cp .env.example .env

# Install all Python dependencies
uv sync

# Start the backend server
uv run task serve
```

The backend runs at **http://localhost:8000**. Tables and seed data are auto-created on first run.

### 3. Frontend Setup

```bash
cd frontend

# Install all Node dependencies
npm install

# Start the React dev server
npm start
```

The frontend runs at **http://localhost:3000**.

---

## Environment Variables

Edit `backend/.env`:

```env
# ==================== DATABASE ====================
# Option 1: SQLite (default — zero setup)
DATABASE_URL=sqlite:///./crm_hcp.db

# Option 2: Local PostgreSQL — uncomment below, comment SQLite above
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/crm_hcp

# ==================== LLM PROVIDER ====================
# Set to "cerebras" or "groq"
LLM_PROVIDER=cerebras

# Cerebras (used when LLM_PROVIDER=cerebras)
CEREBRAS_API_KEY=csk-your-key-here

# Groq (used when LLM_PROVIDER=groq)
# GROQ_API_KEY=gsk_your-key-here

# ==================== FRONTEND ====================
FRONTEND_URL=http://localhost:3000
```

### Switching Database: SQLite ↔ PostgreSQL

| To use               | Change in `.env`                                                     |
| -------------------- | -------------------------------------------------------------------- |
| **SQLite** (default) | `DATABASE_URL=sqlite:///./crm_hcp.db`                                |
| **Local PostgreSQL** | `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/crm_hcp` |

For local PostgreSQL, first create the database:

```sql
CREATE DATABASE crm_hcp;
```

Then change the `DATABASE_URL` line in `.env` and restart the backend. Tables are auto-created on startup.

**How it works internally** — `backend/database/connection.py` reads `DATABASE_URL` and auto-detects the DB engine:

```python
# connection.py
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}   # SQLite needs this
# Otherwise → PostgreSQL mode (no special args)

engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)
```

SQLAlchemy handles both engines transparently. `Base.metadata.create_all(engine)` in `main.py` auto-creates all tables on startup, so no manual migration is needed.

### Switching LLM: Cerebras ↔ Groq

| To use                 | Change in `.env`                                 |
| ---------------------- | ------------------------------------------------ |
| **Cerebras** (default) | `LLM_PROVIDER=cerebras` + set `CEREBRAS_API_KEY` |
| **Groq**               | `LLM_PROVIDER=groq` + set `GROQ_API_KEY`         |

Example — switch to **Groq**:

```env
LLM_PROVIDER=groq
GROQ_API_KEY=gsk_your-groq-key-here
```

Example — switch to **Cerebras**:

```env
LLM_PROVIDER=cerebras
CEREBRAS_API_KEY=csk-your-cerebras-key-here
```

**How it works internally** — `backend/agent/graph.py` reads `LLM_PROVIDER` and selects the right config:

```python
# graph.py
if settings.LLM_PROVIDER.lower() == "groq":
    llm = ChatOpenAI(
        model="llama-3.3-70b-versatile",                      # Groq model
        api_key=settings.GROQ_API_KEY,
        base_url="https://api.groq.com/openai/v1",
    )
else:
    llm = ChatOpenAI(
        model="llama3.1-8b",                       # Cerebras model
        api_key=settings.CEREBRAS_API_KEY,
        base_url="https://api.cerebras.ai/v1",
    )
```

Both Cerebras and Groq expose an **OpenAI-compatible API**, so LangChain's `ChatOpenAI` works for both — only the `base_url`, `model`, and `api_key` change. No code modifications needed.

### How to Apply Any Switch

```
1. Edit backend/.env          (change 1-2 lines)
2. Stop backend               (Ctrl+C)
3. uv run task serve          (restart)
4. Done — new DB / LLM is active
```

No code changes required. Just env vars + restart.

---

## Run Commands Summary

| What                      | Command             | Directory   |
| ------------------------- | ------------------- | ----------- |
| **Start backend**         | `uv run task serve` | `backend/`  |
| **Start frontend**        | `npm start`         | `frontend/` |
| **Seed database**         | `uv run task seed`  | `backend/`  |
| **Install backend deps**  | `uv sync`           | `backend/`  |
| **Install frontend deps** | `npm install`       | `frontend/` |
| **Build frontend**        | `npm run build`     | `frontend/` |

---

## API Reference

### HCPs

| Method | Endpoint         | Description                       |
| ------ | ---------------- | --------------------------------- |
| `GET`  | `/api/hcps`      | List all healthcare professionals |
| `GET`  | `/api/hcps/{id}` | Get a single HCP by ID            |
| `POST` | `/api/hcps`      | Create a new HCP                  |

### Products

| Method | Endpoint        | Description                      |
| ------ | --------------- | -------------------------------- |
| `GET`  | `/api/products` | List all pharmaceutical products |

### Interactions

| Method   | Endpoint                 | Description                                     |
| -------- | ------------------------ | ----------------------------------------------- |
| `GET`    | `/api/interactions`      | List interactions (query: `?hcp_id=1&limit=50`) |
| `GET`    | `/api/interactions/{id}` | Get a single interaction                        |
| `POST`   | `/api/interactions`      | Create interaction (structured form mode)       |
| `PUT`    | `/api/interactions/{id}` | Update interaction fields                       |
| `DELETE` | `/api/interactions/{id}` | Delete an interaction                           |

#### POST `/api/interactions` — Request Body

```json
{
  "hcp_id": 1,
  "interaction_type": "visit",
  "rep_name": "Field Rep",
  "notes_raw": "Discussed Cardiolex efficacy. Doctor was very interested.",
  "products_discussed": ["Cardiolex"],
  "follow_up_date": "2026-03-27T00:00:00"
}
```

### AI Chat (LangGraph Agent)

| Method | Endpoint    | Description                              |
| ------ | ----------- | ---------------------------------------- |
| `POST` | `/api/chat` | Send a message to the LangGraph AI agent |

#### POST `/api/chat` — Request Body

```json
{
  "message": "I just visited Dr. Sharma and discussed Cardiolex. He was very receptive.",
  "hcp_id": null
}
```

#### Response

```json
{
  "response": "Interaction #1 logged successfully with Dr. Rajesh Sharma. Sentiment: positive.",
  "tool_calls": [
    { "tool": "log_interaction", "args": { "hcp_id": 1, "notes": "..." } }
  ]
}
```

### Health Check

| Method | Endpoint      | Description                            |
| ------ | ------------- | -------------------------------------- |
| `GET`  | `/api/health` | Backend health + DB connectivity check |

---

## Chat Examples (for demoing all 5 tools)

```
"I just visited Dr. Rajesh Sharma and discussed Cardiolex. He was very interested."
→ Calls: log_interaction

"Edit interaction #1 notes to add that he also asked for sample packs"
→ Calls: edit_interaction

"Analyze the sentiment of interaction #1"
→ Calls: analyze_sentiment

"Give me a summary of all interactions with Dr. Rajesh Sharma"
→ Calls: get_interaction_summary

"What should I do next with Dr. Priya Patel?"
→ Calls: suggest_next_action
```

---

## Project Structure

```
crm/
├── backend/
│   ├── main.py                    # FastAPI entry point + CORS
│   ├── config.py                  # Settings (DB, LLM provider, keys)
│   ├── pyproject.toml             # Python deps + taskipy commands
│   ├── .env                       # Environment config (git-ignored)
│   ├── .env.example               # Template for .env
│   ├── database/
│   │   ├── connection.py          # SQLAlchemy engine (SQLite/PgSQL)
│   │   ├── models.py             # ORM: HCP, Interaction, InteractionEdit, Product
│   │   └── seed.py               # Seeds 5 HCPs + 5 Products
│   ├── routers/
│   │   ├── hcps.py               # HCP CRUD endpoints
│   │   ├── interactions.py       # Interaction CRUD + auto sentiment
│   │   └── chat.py               # POST /api/chat → LangGraph agent
│   ├── agent/
│   │   ├── graph.py              # LangGraph StateGraph (ReAct loop)
│   │   ├── state.py              # AgentState TypedDict
│   │   └── tools/
│   │       ├── log_interaction.py
│   │       ├── edit_interaction.py
│   │       ├── suggest_next_action.py
│   │       ├── sentiment_analysis.py
│   │       └── interaction_summary.py
│   └── schemas/
│       └── interaction.py        # Pydantic models
├── frontend/
│   ├── package.json
│   ├── public/index.html
│   └── src/
│       ├── App.js                # Router (4 pages)
│       ├── index.js              # Redux Provider + Toast
│       ├── index.css             # Full design system
│       ├── store/
│       │   ├── store.js          # Redux store config
│       │   ├── hcpSlice.js       # HCP + Products state
│       │   ├── interactionSlice.js # Interaction CRUD state
│       │   └── chatSlice.js      # Chat messages state
│       ├── components/
│       │   ├── Layout/
│       │   │   ├── Sidebar.jsx
│       │   │   └── Header.jsx
│       │   ├── LogInteraction/
│       │   │   ├── LogInteractionScreen.jsx  # Main page (Form + Chat toggle)
│       │   │   ├── StructuredForm.jsx
│       │   │   ├── ChatInterface.jsx
│       │   │   └── InteractionCard.jsx
│       │   ├── HCPDirectory/
│       │   │   └── HCPDirectory.jsx
│       │   ├── InteractionHistory/
│       │   │   └── InteractionHistory.jsx
│       │   └── Analytics/
│       │       └── AnalyticsDashboard.jsx
│       └── services/
│           └── api.js            # Axios HTTP layer
└── README.md
```

## Database Schema

| Table               | Key Columns                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `hcps`              | id, first_name, last_name, specialty, organization, email, phone                                                                 |
| `interactions`      | id, hcp_id, rep_name, type, date, notes_raw, notes_summary, sentiment_label, sentiment_score, products_discussed, follow_up_date |
| `interaction_edits` | id, interaction_id, field_changed, old_value, new_value, edited_at                                                               |
| `products`          | id, name, category, description                                                                                                  |

---

## Example Workflow: A Day in the Life of a Pharma Field Rep

**Representative:** Rahul Mehta (Field Sales Rep, Mumbai territory)

**His job:** Visit doctors, present drugs, track their interest, and follow up. This CRM helps him log everything and get AI-powered insights.

### Scenario: Rahul promotes Cardiolex to a cardiologist

**Step 1 — Log via Structured Form:**

- HCP: Dr. Rajesh Sharma (Cardiologist, Apollo Hospitals)
- Type: In-Person Visit
- Rep Name: Rahul Mehta
- Products: Cardiolex
- Follow-up: 2026-03-27
- Notes:
  > "Visited Dr. Sharma at Apollo Hospital OPD. Presented Cardiolex Phase 3 trial data showing 23% reduction in post-MI mortality. He was very impressed and asked for 20 sample packs. He currently prescribes a competitor drug but is open to switching for his high-risk patients. Wants to see real-world evidence data before fully committing."

**Result:** Interaction saved with **sentiment: positive** (auto-detected from "impressed", "open to switching", "asked for sample packs")

---

**Step 2 — Log a phone call via AI Chat:**

```
Rahul types: "Just had a quick phone call with Dr. Priya Patel about OncoShield.
She's concerned about the hepatotoxicity data in elderly patients and wants
me to send the updated safety profile from the latest ASCO presentation."
```

AI agent automatically:

- Calls `log_interaction` tool
- Extracts: HCP = Dr. Priya Patel (ID 2), type = call, product = OncoShield
- Detects **sentiment: negative** ("concerned", "hepatotoxicity")
- Saves to DB

---

**Step 3 — Edit a past interaction:**

```
Rahul types: "Edit interaction #1 notes to add that Dr. Sharma also mentioned
he'd like to attend our upcoming CME event on cardiac care"
```

AI calls `edit_interaction` → Updates the notes, logs the edit in the audit trail.

---

**Step 4 — Analyze sentiment:**

```
Rahul types: "Analyze the sentiment of interaction #2"
```

AI calls `analyze_sentiment` → Returns:

> Sentiment: **negative** (score: 0.35). Key phrases: "expressed concern", "concerns about side effects". The analysis is saved to the database.

---

**Step 5 — Get next best action:**

```
Rahul types: "What should I do next with Dr. Rajesh Sharma?"
```

AI calls `suggest_next_action` → Responds:

> _"Based on your recent visit, Dr. Sharma showed strong interest in Cardiolex but wants real-world evidence. Recommended: (1) Send the RWE study PDF within 2 days, (2) Schedule follow-up before March 27, (3) Arrange 20 sample packs delivery, (4) Invite him to the upcoming CME."_

---

**Step 6 — Get a summary before next visit:**

```
Rahul types: "Summarize all my interactions with Dr. Sharma"
```

AI calls `get_interaction_summary` → Returns a full briefing: total visits, products discussed, sentiment trend, key talking points, and outstanding follow-ups.

---

### Why This Project is Useful

| Without this CRM                              | With this AI-first CRM                              |
| --------------------------------------------- | --------------------------------------------------- |
| Reps write notes in a diary or Excel          | Structured DB with searchable history               |
| Manager has no visibility into field activity | Real-time analytics dashboard                       |
| Rep forgets what was discussed months ago     | AI generates instant briefings before visits        |
| No way to track doctor sentiment over time    | Auto-sentiment scoring on every interaction         |
| Rep guesses what to do next                   | AI suggests data-driven next best actions           |
| Logging takes 10 min of form filling          | Chat mode: describe in 1 sentence, AI does the rest |

**The key value:** A field rep can say one natural sentence, and the AI extracts the HCP, interaction type, products, sentiment, and follow-up — saving it all to the database automatically. That's the "AI-first" approach.
