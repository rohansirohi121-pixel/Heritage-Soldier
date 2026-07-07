import React, { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Leaders() {
  const [leaders, setLeaders] = useState([]);

  useEffect(() => {
    api.leaders().then((d) => setLeaders(d.leaders)).catch(() => {});
  }, []);

  return (
    <div className="container page">
      <div className="pageHead">
        <div className="eyebrow">Seventy-Eight Years of Office</div>
        <h1>Prime Ministers of India</h1>
        <p className="pageHead__sub">
          From Nehru's first address at midnight in 1947 to the present —
          every tenure, party, and defining decision.
        </p>
      </div>

      <div className="leaderList">
        {leaders.map((l, i) => (
          <div key={l._id} className="leaderRow">
            <div className="leaderRow__index">{String(i + 1).padStart(2, "0")}</div>
            <div className="leaderRow__main">
              <h3>{l.name}</h3>
              <div className="leaderRow__meta">
                <span className="tag tag--gold">{l.party}</span>
                <span className="leaderRow__tenure">
                  {fmtDate(l.tenure_start)} — {l.tenure_end ? fmtDate(l.tenure_end) : "Present"}
                </span>
              </div>
              <p className="leaderRow__bio">{l.bio}</p>
              {l.key_achievements && (
                <ul className="achList">
                  {l.key_achievements.slice(0, 3).map((a, ai) => (
                    <li key={ai}>{a}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function fmtDate(d) {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short" });
  } catch {
    return d;
  }
}
