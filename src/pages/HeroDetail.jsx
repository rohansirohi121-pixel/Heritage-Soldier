import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";

const AWARD_COLOR = {
  "Param Vir Chakra": "#B8902E",
  "Ashoka Chakra":    "#1B4332",
  "Maha Vir Chakra":  "#8B2FC9",
};

export default function HeroDetail() {
  const { id } = useParams();
  const [hero, setHero]   = useState(null);
  const [error, setError] = useState(false);

  useEffect(()=>{
    setHero(null); setError(false);
    api.heroDetail(id).then(setHero).catch(()=>setError(true));
  },[id]);

  if (error) return (
    <div className="container page">
      <div className="emptyState">Record not found. <Link to="/heroes">Return to archive →</Link></div>
    </div>
  );
  if (!hero) return <div className="container page"><div className="emptyState">Loading…</div></div>;

  const awardColor = AWARD_COLOR[hero.award_category] || AWARD_COLOR[hero.award] || "#1B4332";
  const initials   = hero.name.split(" ").slice(0,2).map(w=>w[0]).join("");
  const isLiving   = hero.status && hero.status.toLowerCase().includes("living");

  return (
    <div className="container page heroDetail">
      <Link to="/heroes" className="backLink">← Back to all heroes</Link>

      <div className="heroDetail__top">
        <div className="heroDetail__medallion"
          style={{background:`linear-gradient(145deg,${awardColor},#102A20)`}}>
          {hero.photo_url
            ? <img src={hero.photo_url} alt={hero.name}
                onError={e=>{ e.target.style.display="none"; e.target.nextSibling.style.display="flex"; }}/>
            : null}
          <span style={{display: hero.photo_url?"none":"flex",
            fontFamily:"var(--font-display)",fontSize:38,color:"var(--gold-soft)",
            alignItems:"center",justifyContent:"center"}}>{initials}</span>
        </div>
        <div>
          <div className="eyebrow">{hero.rank} · {hero.force}</div>
          <h1 className="heroDetail__name">{hero.name}</h1>
          <div className="heroDetail__tags">
            <span className="tag" style={{background:`${awardColor}22`,color:awardColor,borderColor:awardColor}}>
              {hero.award_category || hero.award}
            </span>
            {hero.war_or_operation && <span className="tag">{hero.war_or_operation}</span>}
            <span className={`tag ${isLiving?"tag--living":"tag--posthumous"}`}>{hero.status}</span>
          </div>
        </div>
      </div>

      <hr className="divider"/>

      <div className="heroDetail__grid">
        <div className="heroDetail__story">
          <h3>The Account</h3>
          <p>{hero.story}</p>
          {hero.famous_quote && (
            <blockquote className="quoteBlock">"{hero.famous_quote}"</blockquote>
          )}
          {hero.wiki_url && (
            <a href={hero.wiki_url} target="_blank" rel="noopener noreferrer"
              className="btn btn--outline" style={{marginTop:20,display:"inline-flex"}}>
              Read on Wikipedia →
            </a>
          )}
        </div>

        <aside className="heroDetail__facts">
          <h4>Service Record</h4>
          <dl>
            <Fact label="Regiment/Unit"   value={hero.regiment}/>
            <Fact label="Native State"    value={hero.native_state}/>
            <Fact label="Born"            value={hero.born}/>
            <Fact label="Force"           value={hero.force}/>
            <Fact label="Award"           value={hero.award_category || hero.award}/>
            <Fact label="Year Awarded"    value={hero.year_awarded}/>
            {hero.martyrdom_date && <Fact label="Date of Martyrdom" value={hero.martyrdom_date}/>}
            {hero.martyrdom_place && <Fact label="Place of Martyrdom" value={hero.martyrdom_place}/>}
            {hero.age_at_martyrdom && <Fact label="Age at Martyrdom" value={`${hero.age_at_martyrdom} years`}/>}
            {hero.operation && <Fact label="Operation" value={hero.operation}/>}
          </dl>
        </aside>
      </div>
    </div>
  );
}

function Fact({label, value}) {
  if (!value) return null;
  return (
    <div className="factRow">
      <dt>{label}</dt>
      <dd>{String(value)}</dd>
    </div>
  );
}
