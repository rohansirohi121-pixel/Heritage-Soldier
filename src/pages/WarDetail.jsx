import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";
import PlaqueCard from "../components/PlaqueCard";

export default function WarDetail() {
  const { id } = useParams();
  const [war, setWar] = useState(null);

  useEffect(() => {
    api.warDetail(id).then(setWar).catch(() => {});
  }, [id]);

  if (!war) return <div className="container page"><div className="emptyState">Loading…</div></div>;

  return (
    <div className="container page">
      <Link to="/wars" className="backLink">← Back to all conflicts</Link>

      <div className="pageHead">
        <div className="eyebrow">{war.date_range}</div>
        <h1>{war.name}</h1>
      </div>

      <div className="warDetail__block">
        <h4>Cause</h4>
        <p>{war.cause}</p>
      </div>
      <div className="warDetail__block">
        <h4>Outcome</h4>
        <p>{war.outcome}</p>
      </div>

      {war.related_martyrs && war.related_martyrs.length > 0 && (
        <>
          <hr className="divider divider--gold" style={{ margin: "40px 0 28px" }} />
          <h3 style={{ marginBottom: 18 }}>Heroes of this Conflict</h3>
          <div className="plaqueGrid plaqueGrid--wide">
            {war.related_martyrs.map((m) => (
              <PlaqueCard key={m._id} hero={m} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
