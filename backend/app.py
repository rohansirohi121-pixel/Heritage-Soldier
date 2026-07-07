"""
╔══════════════════════════════════════════════════════════════╗
║  Bharat Smaran — Flask Backend v2                           ║
║  65 heroes (PVC+AC+MVC) + 70 ministers + wars + leaders     ║
║  Falls back to local JSON if no MONGO_URI configured         ║
╚══════════════════════════════════════════════════════════════╝
"""

import os, json, random
from flask import Flask, jsonify, request
from flask_cors import CORS

BASE     = os.path.dirname(os.path.abspath(__file__))
SEED_DIR = os.path.join(BASE, "seed_data")

MONGO_URI         = os.environ.get("MONGO_URI", "")
DB_NAME           = "heritage_platform"
USE_LOCAL_FALLBACK = not MONGO_URI

app = Flask(__name__)
CORS(app)

db         = None
local_data = {}

# ── JSON collections to load ──────────────────────────────────────────────────
COLLECTIONS = {
    "heroes":    "heroes_all.json",    # 65 PVC+AC+MVC heroes
    "ministers": "ministers_2024.json", # 70 Modi cabinet 2024
    "wars":      "wars.json",
    "leaders":   "leaders.json",
    "states":    "states.json",
    "martyrs":   "martyrs.json",       # legacy — kept for backward compat
}

# ── Local JSON fallback ───────────────────────────────────────────────────────
def load_local_json():
    global local_data
    for key, filename in COLLECTIONS.items():
        path = os.path.join(SEED_DIR, filename)
        if os.path.exists(path):
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
            for i, item in enumerate(data):
                item.setdefault("_id", str(i))
            local_data[key] = data
        else:
            local_data[key] = []
    print(f"[App] Local JSON loaded — "
          f"heroes:{len(local_data['heroes'])} "
          f"ministers:{len(local_data['ministers'])} "
          f"wars:{len(local_data['wars'])} "
          f"leaders:{len(local_data['leaders'])}")

def connect_db():
    global db
    if USE_LOCAL_FALLBACK:
        print("[App] No MONGO_URI — using local JSON fallback.")
        load_local_json()
        return None
    try:
        from pymongo import MongoClient
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        client.admin.command("ping")
        _db = client[DB_NAME]
        for key, filename in COLLECTIONS.items():
            if _db[key].count_documents({}) == 0:
                path = os.path.join(SEED_DIR, filename)
                if os.path.exists(path):
                    with open(path, encoding="utf-8") as f:
                        data = json.load(f)
                    _db[key].insert_many(data)
                    print(f"[App] Auto-seeded {key}: {len(data)}")
        print("[App] ✅ MongoDB Atlas connected")
        return _db
    except Exception as e:
        print(f"[App] MongoDB failed ({e}) — local JSON fallback")
        load_local_json()
        return None

db = connect_db()

def jresp(data): return jsonify(data)

def serialize(doc):
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc

def get_col(name):
    if db is not None:
        return [serialize(d) for d in db[name].find({})]
    return list(local_data.get(name, []))

# ══════════════════════════════════════════════════════════════════════════════
#  HEALTH
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/health")
def health():
    return jresp({
        "status": "ok",
        "mode": "mongodb" if db else "local_json",
        "collections": {k: len(get_col(k)) for k in COLLECTIONS}
    })

# ══════════════════════════════════════════════════════════════════════════════
#  OVERVIEW
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/overview")
def api_overview():
    heroes    = get_col("heroes")
    ministers = get_col("ministers")
    wars      = get_col("wars")
    leaders   = get_col("leaders")
    states    = get_col("states")
    return jresp({
        "total_heroes":    len(heroes),
        "pvc_count":       len([h for h in heroes if h.get("award_category") == "Param Vir Chakra"]),
        "mvc_count":       len([h for h in heroes if h.get("award_category") == "Maha Vir Chakra"]),
        "ac_count":        len([h for h in heroes if h.get("award_category") == "Ashoka Chakra"]),
        "living_heroes":   len([h for h in heroes if h.get("status","").lower() == "living"]),
        "posthumous":      len([h for h in heroes if "posthumous" in h.get("status","").lower()]),
        "total_ministers": len(ministers),
        "cabinet_ministers": len([m for m in ministers if m.get("category") == "Cabinet Minister"]),
        "mos_count":       len([m for m in ministers if "Minister of State" in m.get("category","")]),
        "total_wars":      len(wars),
        "total_leaders":   len(leaders),
        "border_states":   len([s for s in states if s.get("is_border_state")]),
    })

# ══════════════════════════════════════════════════════════════════════════════
#  HEROES — PVC + AC + MVC combined
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/heroes")
def api_heroes():
    heroes = get_col("heroes")
    award_filter  = request.args.get("award")    # PVC / AC / MVC
    force_filter  = request.args.get("force")    # Indian Army / IAF / Navy
    status_filter = request.args.get("status")   # Living / Posthumous
    state_filter  = request.args.get("state")
    war_filter    = request.args.get("war")
    search        = request.args.get("search","").lower().strip()

    if award_filter and award_filter != "all":
        heroes = [h for h in heroes if h.get("award_category") == award_filter]
    if force_filter and force_filter != "all":
        heroes = [h for h in heroes if force_filter.lower() in h.get("force","").lower()]
    if status_filter and status_filter != "all":
        heroes = [h for h in heroes if status_filter.lower() in h.get("status","").lower()]
    if state_filter and state_filter != "all":
        heroes = [h for h in heroes if h.get("native_state") == state_filter]
    if war_filter and war_filter != "all":
        heroes = [h for h in heroes if war_filter.lower() in h.get("war_or_operation","").lower()]
    if search:
        heroes = [h for h in heroes if
                  search in h.get("name","").lower() or
                  search in h.get("story","").lower() or
                  search in h.get("regiment","").lower()]

    return jresp({"heroes": heroes, "count": len(heroes)})

@app.route("/api/heroes/<hero_id>")
def api_hero_detail(hero_id):
    heroes = get_col("heroes")
    for h in heroes:
        slug = h.get("name","").lower().replace(" ","  -")
        if h.get("_id") == hero_id or slug == hero_id.lower():
            return jresp(h)
    # fallback: partial name match
    for h in heroes:
        if hero_id.lower() in h.get("name","").lower():
            return jresp(h)
    return jresp({"error": "Hero not found"}), 404

# ══════════════════════════════════════════════════════════════════════════════
#  MINISTERS — Modi Cabinet 2024
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/ministers")
def api_ministers():
    ministers = get_col("ministers")
    category  = request.args.get("category")  # Cabinet Minister / Minister of State
    party     = request.args.get("party")
    state     = request.args.get("state")
    search    = request.args.get("search","").lower().strip()

    if category and category != "all":
        ministers = [m for m in ministers if category.lower() in m.get("category","").lower()]
    if party and party != "all":
        ministers = [m for m in ministers if m.get("party","").upper() == party.upper()]
    if state and state != "all":
        ministers = [m for m in ministers if m.get("state") == state]
    if search:
        ministers = [m for m in ministers if
                     search in m.get("name","").lower() or
                     any(search in p.lower() for p in m.get("portfolios",[]))]

    return jresp({"ministers": ministers, "count": len(ministers)})

@app.route("/api/ministers/<minister_id>")
def api_minister_detail(minister_id):
    ministers = get_col("ministers")
    for m in ministers:
        slug = m.get("name","").lower().replace(" ","-")
        if m.get("_id") == minister_id or slug == minister_id.lower():
            return jresp(m)
    for m in ministers:
        if minister_id.lower() in m.get("name","").lower():
            return jresp(m)
    return jresp({"error": "Minister not found"}), 404

@app.route("/api/ministers/stats")
def api_minister_stats():
    ministers = get_col("ministers")
    parties   = {}
    states    = {}
    for m in ministers:
        p = m.get("party","Unknown")
        parties[p] = parties.get(p, 0) + 1
        s = m.get("state","Unknown")
        states[s]  = states.get(s, 0) + 1
    return jresp({
        "total": len(ministers),
        "by_party": sorted([{"party":k,"count":v} for k,v in parties.items()], key=lambda x:-x["count"]),
        "by_state": sorted([{"state":k,"count":v} for k,v in states.items()], key=lambda x:-x["count"]),
        "cabinet_count": len([m for m in ministers if m.get("category")=="Cabinet Minister"]),
        "mos_count": len([m for m in ministers if "State" in m.get("category","")]),
    })

# ══════════════════════════════════════════════════════════════════════════════
#  WARS
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/wars")
def api_wars():
    wars = get_col("wars")
    wars.sort(key=lambda w: w.get("year_start", 0))
    return jresp({"wars": wars, "count": len(wars)})

@app.route("/api/wars/<war_id>")
def api_war_detail(war_id):
    wars   = get_col("wars")
    heroes = get_col("heroes")
    for w in wars:
        slug = w.get("short_name","").lower().replace(" ","-")
        if w.get("_id") == war_id or slug == war_id.lower():
            # Attach heroes from this war
            w["related_heroes"] = [
                h for h in heroes
                if w.get("short_name","").lower() in h.get("war_or_operation","").lower()
                or h.get("war_or_operation","").lower() in w.get("short_name","").lower()
            ]
            return jresp(w)
    return jresp({"error": "Not found"}), 404

@app.route("/api/timeline")
def api_timeline():
    wars = get_col("wars")
    events = [{"year": w.get("year_start"), "title": w.get("name"),
               "short_name": w.get("short_name"), "summary": w.get("result_summary"),
               "countries": w.get("countries_involved",[])} for w in wars]
    events.sort(key=lambda e: e["year"] or 0)
    return jresp({"timeline": events})

# ══════════════════════════════════════════════════════════════════════════════
#  LEADERS (Prime Ministers)
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/leaders")
def api_leaders():
    leaders = get_col("leaders")
    search  = request.args.get("search","").lower()
    party   = request.args.get("party")
    if party and party != "all":
        leaders = [l for l in leaders if l.get("party") == party]
    if search:
        leaders = [l for l in leaders if search in l.get("name","").lower()]
    leaders.sort(key=lambda l: l.get("tenure_start") or "")
    return jresp({"leaders": leaders, "count": len(leaders)})

@app.route("/api/leaders/<leader_id>")
def api_leader_detail(leader_id):
    leaders = get_col("leaders")
    for l in leaders:
        slug = l.get("name","").lower().replace(" ","-")
        if l.get("_id") == leader_id or slug == leader_id.lower():
            return jresp(l)
    return jresp({"error": "Not found"}), 404

# ══════════════════════════════════════════════════════════════════════════════
#  STATES
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/states")
def api_states():
    states = get_col("states")
    if request.args.get("border_only") == "true":
        states = [s for s in states if s.get("is_border_state")]
    return jresp({"states": states, "count": len(states)})

@app.route("/api/states/<state_id>")
def api_state_detail(state_id):
    states = get_col("states")
    wars   = get_col("wars")
    heroes = get_col("heroes")
    for s in states:
        slug = s.get("state_name","").lower().replace(" ","-")
        if s.get("_id") == state_id or slug == state_id.lower():
            s["heroes_from_state"] = [h for h in heroes if h.get("native_state") == s.get("state_name")]
            return jresp(s)
    return jresp({"error": "Not found"}), 404

# ══════════════════════════════════════════════════════════════════════════════
#  SEARCH — across all collections
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/search")
def api_search():
    q = request.args.get("q","").lower().strip()
    if not q or len(q) < 2:
        return jresp({"results": []})

    results = []

    for h in get_col("heroes"):
        if q in h.get("name","").lower() or q in h.get("story","").lower():
            results.append({
                "type": "hero", "id": h.get("_id"),
                "title": h.get("name"),
                "subtitle": f"{h.get('award_category','')} · {h.get('war_or_operation','')}",
                "icon": "🎖️"
            })

    for m in get_col("ministers"):
        if q in m.get("name","").lower() or any(q in p.lower() for p in m.get("portfolios",[])):
            results.append({
                "type": "minister", "id": m.get("_id"),
                "title": m.get("name"),
                "subtitle": " · ".join(m.get("portfolios",[])[:2]),
                "icon": "🏛️"
            })

    for w in get_col("wars"):
        if q in w.get("name","").lower() or q in w.get("cause","").lower():
            results.append({
                "type": "war", "id": w.get("_id"),
                "title": w.get("name"),
                "subtitle": w.get("date_range",""),
                "icon": "⚔️"
            })

    for l in get_col("leaders"):
        if q in l.get("name","").lower():
            results.append({
                "type": "leader", "id": l.get("_id"),
                "title": l.get("name"),
                "subtitle": l.get("role",""),
                "icon": "🇮🇳"
            })

    for s in get_col("states"):
        if q in s.get("state_name","").lower():
            results.append({
                "type": "state", "id": s.get("_id"),
                "title": s.get("state_name"),
                "subtitle": s.get("capital",""),
                "icon": "🗺️"
            })

    return jresp({"results": results[:25], "count": len(results)})

# ══════════════════════════════════════════════════════════════════════════════
#  QUIZ — auto-generated from live data
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/quiz")
def api_quiz():
    heroes   = get_col("heroes")
    wars     = get_col("wars")
    leaders  = get_col("leaders")
    ministers= get_col("ministers")

    questions = []
    pvc = [h for h in heroes if h.get("award_category") == "Param Vir Chakra"]
    ac  = [h for h in heroes if h.get("award_category") == "Ashoka Chakra"]

    # Q type 1: Which war did this PVC hero fight in?
    for h in random.sample(pvc, min(2, len(pvc))):
        other_wars = list({w.get("short_name") for w in wars
                           if w.get("short_name") != h.get("war_or_operation")})[:3]
        options = other_wars + [h.get("war_or_operation")]
        random.shuffle(options)
        questions.append({
            "question": f"{h['name']} received the Param Vir Chakra for actions during which conflict?",
            "options": [o for o in options if o],
            "answer": h.get("war_or_operation"),
            "category": "Heroes"
        })

    # Q type 2: Which force did this hero serve?
    for h in random.sample(heroes, min(2, len(heroes))):
        forces = ["Indian Army", "Indian Air Force", "Indian Navy", "CRPF"]
        other_forces = [f for f in forces if f != h.get("force","")][:3]
        options = other_forces + [h.get("force","Indian Army")]
        random.shuffle(options)
        if h.get("force"):
            questions.append({
                "question": f"In which armed force did {h['name']} serve?",
                "options": options,
                "answer": h.get("force"),
                "category": "Heroes"
            })

    # Q type 3: Which PM served in which year?
    for l in random.sample(leaders, min(2, len(leaders))):
        others = [ld["name"] for ld in leaders if ld["name"] != l["name"]]
        options = random.sample(others, min(3, len(others))) + [l["name"]]
        random.shuffle(options)
        year = (l.get("tenure_start") or "")[:4]
        if year:
            questions.append({
                "question": f"Who was the Prime Minister of India in {year}?",
                "options": options,
                "answer": l["name"],
                "category": "Leaders"
            })

    # Q type 4: Which ministry does this minister hold?
    cabinet = [m for m in ministers if m.get("category") == "Cabinet Minister" and m.get("portfolios")]
    for m in random.sample(cabinet, min(2, len(cabinet))):
        portfolio = m["portfolios"][0]
        other_ports = [om["portfolios"][0] for om in cabinet
                       if om["portfolios"] and om["portfolios"][0] != portfolio]
        options = random.sample(other_ports, min(3, len(other_ports))) + [portfolio]
        random.shuffle(options)
        questions.append({
            "question": f"Which ministry does {m['name']} currently head?",
            "options": options,
            "answer": portfolio,
            "category": "Ministers"
        })

    random.shuffle(questions)
    return jresp({"questions": questions[:8]})

# ══════════════════════════════════════════════════════════════════════════════
#  MARTYRS (legacy backward-compat endpoint)
# ══════════════════════════════════════════════════════════════════════════════
@app.route("/api/martyrs")
def api_martyrs():
    martyrs = get_col("martyrs")
    return jresp({"martyrs": martyrs, "count": len(martyrs)})

# ══════════════════════════════════════════════════════════════════════════════
if __name__ == "__main__":
    print("\n" + "="*55)
    print("  🇮🇳  BHARAT SMARAN — National Heritage Platform v2")
    print("  http://localhost:5000")
    print("  Heroes: PVC+AC+MVC | Ministers: Modi Cabinet 2024")
    print("="*55+"\n")
    app.run(debug=True, port=5000, host="0.0.0.0")
