import React from "react";
import { Link } from "react-router-dom";

const RANK_INITIALS = (rank) => {
  if (!rank) return "??";
  return rank.replace(/\(.*?\)/g,"").trim().split(" ")
    .slice(0,2).map(w=>w[0]).join("").toUpperCase();
};

const AWARD_COLOR = {
  "Param Vir Chakra": "#B8902E",
  "Ashoka Chakra":    "#1B4332",
  "Maha Vir Chakra":  "#8B2FC9",
};

export default function PlaqueCard({ hero, basePath="/heroes" }) {
  const slug    = hero.name.toLowerCase().replace(/\s+/g,"-").replace(/[^a-z0-9-]/g,"");
  const isLiving= hero.status && hero.status.toLowerCase().includes("living");
  const awardColor = AWARD_COLOR[hero.award_category] || AWARD_COLOR[hero.award] || "#1B4332";

  return (
    <Link to={`${basePath}/${hero._id || slug}`} className="plaque">
      <div className="plaque__medallion" style={{background:`linear-gradient(145deg,${awardColor},#102A20)`}}>
        {hero.photo_url
          ? <img src={hero.photo_url} alt={hero.name} onError={e=>{ e.target.style.display="none"; e.target.nextSibling.style.display="flex"; }}/>
          : null}
        <span className="plaque__initials" style={{display: hero.photo_url ? "none" : "flex"}}>
          {RANK_INITIALS(hero.rank)}
        </span>
        <span className={`plaque__statusDot ${isLiving?"is-living":"is-posthumous"}`}/>
      </div>

      <div className="plaque__body">
        <div className="plaque__rank">{hero.rank}</div>
        <h3 className="plaque__name">{hero.name}</h3>
        <div className="plaque__rule" style={{background: awardColor}}/>
        <div className="plaque__meta">
          <span className="plaque__award" style={{color: awardColor}}>
            {hero.award_category || hero.award}
          </span>
          {hero.war_or_operation && <>
            <span className="plaque__sep">·</span>
            <span className="plaque__op">{hero.war_or_operation}</span>
          </>}
        </div>
        {hero.native_state && (
          <div className="plaque__state">📍 {hero.native_state}</div>
        )}
      </div>

      <div className="plaque__corner" aria-hidden="true">⚜</div>
    </Link>
  );
}
