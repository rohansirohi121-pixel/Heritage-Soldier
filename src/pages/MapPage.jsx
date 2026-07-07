import React, { useEffect, useState } from "react";
import { api } from "../api/client";

export default function MapPage() {
  const [states, setStates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [borderOnly, setBorderOnly] = useState(true);

  useEffect(() => {
    api.states({ border_only: borderOnly ? "true" : "false" })
      .then((d) => setStates(d.states))
      .catch(() => {});
  }, [borderOnly]);

  return (
    <div className="container page">
      <div className="pageHead">
        <div className="eyebrow">The Frontier Line</div>
        <h1>States & Borders</h1>
        <p className="pageHead__sub">
          The states that share a frontier with another nation carry a
          different kind of history — click any marker to read it.
        </p>
      </div>

      <div className="mapToggle">
        <button
          className={borderOnly ? "is-active" : ""}
          onClick={() => setBorderOnly(true)}
        >
          Border States Only
        </button>
        <button
          className={!borderOnly ? "is-active" : ""}
          onClick={() => setBorderOnly(false)}
        >
          All States
        </button>
      </div>

      <div className="mapLayout">
        <div className="mapCanvas">
          <IndiaMapSVG states={states} onSelect={setSelected} selected={selected} />
        </div>

        <div className="mapDetail">
          {selected ? (
            <StateDetailCard state={selected} />
          ) : (
            <div className="mapDetail__empty">
              <p>Select a marker on the map to read that state's history.</p>
            </div>
          )}
        </div>
      </div>

      <div className="stateList">
        {states.map((s) => (
          <button
            key={s._id}
            className={`stateChip ${selected?._id === s._id ? "is-active" : ""}`}
            onClick={() => setSelected(s)}
          >
            {s.state_name}
          </button>
        ))}
      </div>
    </div>
  );
}

function StateDetailCard({ state }) {
  return (
    <div className="stateCard">
      <div className="eyebrow">{state.type}</div>
      <h3>{state.state_name}</h3>
      <p className="stateCard__capital">Capital: {state.capital}</p>

      {state.bordering_countries && state.bordering_countries.length > 0 && (
        <div className="stateCard__borders">
          <span className="factLabel">Shares a border with</span>
          <div className="tagRow">
            {state.bordering_countries.map((c) => (
              <span key={c} className="tag tag--ember">{c}</span>
            ))}
          </div>
        </div>
      )}

      {state.note && <p className="stateCard__note">{state.note}</p>}
    </div>
  );
}

/* ── A schematic, non-geographic SVG layout ──────────────────────────
   Rather than attempt a pixel-accurate India outline (which would
   need real GeoJSON), this renders states as positioned nodes on a
   stylised lattice — deliberately diagrammatic, like a war-room map. */
function IndiaMapSVG({ states, onSelect, selected }) {
  return (
    <svg viewBox="0 0 400 460" className="indiaMap">
      <rect x="0" y="0" width="400" height="460" fill="var(--stone-dim)" rx="8" />
      {/* schematic outline hint */}
      <path
        d="M 80 60 L 320 50 L 340 140 L 300 250 L 260 380 L 180 430 L 120 360 L 60 220 Z"
        fill="none"
        stroke="var(--line)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      {states.map((s) => (
        <g
          key={s._id}
          transform={`translate(${s.geo_coordinates?.lng ? mapLng(s.geo_coordinates.lng) : 200}, ${s.geo_coordinates?.lat ? mapLat(s.geo_coordinates.lat) : 200})`}
          onClick={() => onSelect(s)}
          style={{ cursor: "pointer" }}
        >
          <circle
            r={selected?._id === s._id ? 9 : 6}
            fill={s.is_border_state ? "var(--ember)" : "var(--pine)"}
            stroke="var(--plaque)"
            strokeWidth="2"
          />
          <text
            x="0"
            y="-12"
            textAnchor="middle"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fill="var(--ink)"
          >
            {s.state_name.length > 14 ? s.state_name.slice(0, 12) + "…" : s.state_name}
          </text>
        </g>
      ))}
    </svg>
  );
}

// Rough linear projection — purely for visual layout, not cartographic accuracy
function mapLng(lng) { return ((lng - 68) / (97 - 68)) * 340 + 30; }
function mapLat(lat) { return 440 - ((lat - 8) / (37 - 8)) * 400; }
