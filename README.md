# 🇮🇳 Bharat Smaran — National Heritage Platform v2

A full-stack archive of India's gallantry heroes, ministers, wars, and leaders.

## What's Inside

| Collection | Count | Details |
|---|---|---|
| Heroes (PVC) | 21 | All Param Vir Chakra recipients 1947–2024 |
| Heroes (AC)  | 18 | Notable Ashoka Chakra recipients |
| Heroes (MVC) | 26 | Notable Maha Vir Chakra recipients |
| Ministers    | 70 | Modi Cabinet 2024 (Cabinet + MoS) |
| Wars         | 6  | 1947–48, 1962, 1965, 1971, Kargil 1999, Op Sindoor 2025 |
| Leaders      | 9  | Prime Ministers of India |
| States       | 12 | Border states + key historical states |

## Quick Start (no MongoDB needed)

```bash
# Terminal 1 — Backend
cd backend
pip install -r requirements.txt
python app.py
# → http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm install
npm start
# → http://localhost:3000
```

## API Endpoints

```
GET  /api/overview          — Stats summary
GET  /api/heroes            — All heroes (filter: award, force, status, search)
GET  /api/heroes/:id        — Single hero detail
GET  /api/ministers         — All ministers (filter: category, party, state)
GET  /api/ministers/stats   — Minister breakdown by party/state
GET  /api/ministers/:id     — Single minister detail
GET  /api/wars              — All wars
GET  /api/wars/:id          — War detail + related heroes
GET  /api/leaders           — Prime Ministers list
GET  /api/states            — States (border_only=true for filter)
GET  /api/search?q=         — Global search across all collections
GET  /api/quiz              — Auto-generated GK quiz questions
```

## Adding Photos

Each hero/minister has an empty `photo_url` field. Find verified photos on
Wikimedia Commons and paste the direct image URL into the JSON.
See `backend/seed_data/*.json` to edit entries.

## Connecting MongoDB Atlas (optional)

```bash
export MONGO_URI="mongodb+srv://user:pass@cluster.xxxxx.mongodb.net/"
python app.py  # auto-seeds all collections on first run
```
