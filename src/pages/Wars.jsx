import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function Wars() {
  const [wars, setWars] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => {
    api.wars().then((d) => {
      setWars(d.wars);
      if (d.wars.length) setActive(d.wars[0]._id);
    }).catch(() => {});
  }, []);

  const activeWar = wars.find((w) => w._id === active);

  return (
    <div className="container page">
      <div className="pageHead">
        <div className="eyebrow">A Chronological Reckoning</div>
        <h1>Wars & Conflicts</h1>
        <p className="pageHead__sub">
          From the first Kashmir war to the most recent counter-terror
          operation — the conflicts that drew the modern map.
        </p>
      </div>

      <div className="timelineLayout">
        <div className="timelineRail">
          {wars.map((w) => (
            <button
              key={w._id}
              className={`timelineRail__item ${active === w._id ? "is-active" : ""}`}
              onClick={() => setActive(w._id)}
            >
              <span className="timelineRail__year">{w.year_start}</span>
              <span className="timelineRail__name">{w.short_name}</span>
            </button>
          ))}
        </div>

        {activeWar && (
          <div className="warDetail">
            <div className="eyebrow">{activeWar.date_range}</div>
            <h2>{activeWar.name}</h2>
            <div className="warDetail__countries">
              {activeWar.countries_involved.map((c) => (
                <span key={c} className="tag">{c}</span>
              ))}
            </div>

            <div className="warDetail__block">
              <h4>Cause</h4>
              <p>{activeWar.cause}</p>
            </div>

            <div className="warDetail__block">
              <h4>Outcome</h4>
              <p>{activeWar.outcome}</p>
            </div>

            {activeWar.key_battles && activeWar.key_battles.length > 0 && (
              <div className="warDetail__block">
                <h4>Key Battles</h4>
                <ul className="battleList">
                  {activeWar.key_battles.map((b, i) => (
                    <li key={i}>
                      <strong>{b.name}</strong> — {b.location}
                      <span className="battleList__result"> · {b.result}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="warDetail__resultBanner">
              <span className="eyebrow">Result</span>
              <p>{activeWar.result_summary}</p>
            </div>

            <Link to={`/wars/${activeWar._id}`} className="btn btn--outline">
              View related heroes →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
