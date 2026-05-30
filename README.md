# Agentic AI Customer Service Automation

Phase 1 — UI skeleton. Phase 2 — Whisper speech-to-text on audio upload.

## Tech Stack

| Layer    | Stack                          |
|----------|--------------------------------|
| Frontend | React, Vite, Tailwind CSS, React Router |
| Backend  | FastAPI, Uvicorn               |

## Project Structure

```
agentic-ai/
├── frontend/
│   ├── src/
│   │   ├── components/     # Sidebar, Navbar
│   │   ├── layouts/        # MainLayout
│   │   ├── pages/          # Dashboard, Upload, Tickets, Routing
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── app.py
│   ├── routes/             # upload, tickets, routing
│   ├── services/           # mock_data
│   └── requirements.txt
└── README.md
```

## Setup

### Prerequisites

- Node.js 18+
- Python 3.10+
- [FFmpeg](https://ffmpeg.org/download.html) on PATH (required by Whisper)

### Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt

# If whisper fails to build on Windows:
# pip install "setuptools<82" && pip install --no-build-isolation openai-whisper==20240930

uvicorn app:app --reload --port 8000
```

Optional env vars (backend):

| Variable | Default | Description |
|----------|---------|-------------|
| `WHISPER_MODEL` | `base` | Whisper model: `tiny`, `base`, `small`, `medium`, `large` |
| `MAX_AUDIO_BYTES` | `26214400` | Max upload size (25MB) |
| `GROQ_API_KEY` | — | Groq API key (required for transcript analysis) |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | Llama 3 model on Groq |

First transcription downloads the model and may take 1–2 minutes.

API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

## API Endpoints (Mock)

| Method | Endpoint        | Description              |
|--------|-----------------|--------------------------|
| GET    | `/`             | API info                 |
| GET    | `/health`       | Health check             |
| GET    | `/dashboard`    | Dashboard stats          |
| POST   | `/upload-audio` | Upload audio → Whisper transcript JSON |
| GET    | `/tickets`      | List tickets             |
| GET    | `/tickets/{id}` | Single ticket            |
| GET    | `/route-status` | Routing status list      |
| POST   | `/analyze-transcript` | Groq Llama 3 transcript analysis |

## Pages

- **Dashboard** — metrics overview
- **Upload Audio** — local file upload, progress UI, Whisper transcript viewer
- **Ticket List** — support tickets table
- **Routing Status** — intent classification results

## Phase 2 — Transcription

**POST `/upload-audio`** response:

```json
{
  "success": true,
  "filename": "call.wav",
  "content_type": "audio/wav",
  "message": "Transcription complete",
  "transcript": "Full text...",
  "language": "en",
  "duration_seconds": 42.5,
  "segments": [{ "start": 0.0, "end": 3.2, "text": "..." }]
}
```

Verify FFmpeg: `ffmpeg -version`

Copy `backend/.env.example` to `backend/.env` and set `GROQ_API_KEY`.

**POST `/analyze-transcript`** body: `{ "transcript": "..." }`

## Phase 5 — Auth & Tickets

**Login:** `POST /login` with `{ "username": "admin", "password": "admin123" }` → `{ "token": "..." }`

Protected APIs require header: `Authorization: Bearer <token>`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/create-ticket` | POST | Save workflow ticket |
| `/get-tickets` | GET | List saved tickets |

Tickets stored in `backend/data/tickets.json`.

## Phase 3 (Planned)

- LLM intent classification
- Automated department routing
- Real ticket persistence
