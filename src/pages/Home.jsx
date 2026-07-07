import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import PlaqueCard from "../components/PlaqueCard";

export default function Home() {
  const [overview,  setOverview]  = useState(null);
  const [featured,  setFeatured]  = useState([]);

  useEffect(()=>{
    api.overview().then(setOverview).catch(()=>{});
    api.heroes().then(d=>setFeatured(d.heroes.slice(0,3))).catch(()=>{});
  },[]);

  return (
    <div className="home">
      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="container hero__inner">
          <div className="eyebrow">An Archive of National Sacrifice</div>
          <h1 className="hero__headline">
            Every name<br/>
            carried <em>a country</em><br/>
            on its shoulders.
          </h1>
          <p className="hero__sub">
            Bharat Smaran gathers the soldiers, leaders, and conflicts that
            shaped India — verified against primary sources and built to be
            searched the way memory works: by person, by place, by war.
          </p>
          <div className="hero__cta">
            <Link to="/heroes"    className="btn btn--primary">Enter the Archive →</Link>
            <Link to="/ministers" className="btn btn--outline">View Cabinet</Link>
          </div>
        </div>

        {overview && (
          <div className="hero__tally container">
            <TallyItem n={overview.pvc_count}         label="Param Vir Chakra"/>
            <TallyItem n={overview.ac_count}          label="Ashoka Chakra"/>
            <TallyItem n={overview.mvc_count}         label="Maha Vir Chakra"/>
            <TallyItem n={overview.total_ministers}   label="Cabinet Ministers"/>
            <TallyItem n={overview.total_wars}        label="Conflicts Recorded"/>
            <TallyItem n={overview.border_states}     label="Border States"/>
          </div>
        )}
      </section>

      <hr className="divider divider--gold"/>

      {/* ── AWARD LEGEND ─────────────────────────────────────────── */}
      <section className="container section">
        <div className="section__head">
          <div>
            <div className="eyebrow">Gallantry Awards</div>
            <h2>Three Tiers of Honour</h2>
          </div>
          <Link to="/heroes" className="section__more">View all heroes →</Link>
        </div>
        <div className="awardLegend">
          <AwardBadge color="#B8902E" label="Param Vir Chakra"
            desc="India's highest wartime military honour — 21 recipients since 1947, of whom 14 were awarded posthumously."
            link="/heroes?award=Param+Vir+Chakra"/>
          <AwardBadge color="#1B4332" label="Ashoka Chakra"
            desc="India's highest peacetime gallantry award — given for acts of bravery not in the face of the enemy."
            link="/heroes?award=Ashoka+Chakra"/>
          <AwardBadge color="#8B2FC9" label="Maha Vir Chakra"
            desc="India's second-highest wartime military decoration — awarded for acts of conspicuous gallantry in battle."
            link="/heroes?award=Maha+Vir+Chakra"/>
        </div>
      </section>

      {/* ── FEATURED HEROES ──────────────────────────────────────── */}
      <section className="container section" style={{paddingTop:0}}>
        <div className="section__head">
          <div>
            <div className="eyebrow">From the Archive</div>
            <h2>Notable Heroes</h2>
          </div>
          <Link to="/heroes" className="section__more">See all {overview?.total_heroes || ""} heroes →</Link>
        </div>
        <div className="plaqueGrid">
          {featured.map(h=><PlaqueCard key={h._id} hero={h}/>)}
        </div>
      </section>

      {/* ── ABOUT STRIP ──────────────────────────────────────────── */}
      <section className="aboutStrip">
        <div className="container aboutStrip__inner">
          <div>
            <h3>Why this exists</h3>
            <p>History scatters across textbooks, plaques and old newspaper
            clippings. This project pulls verified facts — gallantry awards,
            war timelines, leadership tenures, cabinet portfolios — into one
            searchable place.</p>
          </div>
          <div>
            <h3>How it's built</h3>
            <p>A Flask API serves data from MongoDB; this interface is React.
            Every entry traces back to verifiable sources — Ministry of Defence
            citations, Lok Sabha records, and contemporaneous reporting.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function TallyItem({n, label}) {
  return (
    <div className="tally">
      <div className="tally__n">{n ?? "—"}</div>
      <div className="tally__label">{label}</div>
    </div>
  );
}

function AwardBadge({color, label, desc, link}) {
  return (
    <Link to={link} className="awardBadge">
      <div className="awardBadge__dot" style={{background:color}}/>
      <div>
        <div className="awardBadge__label" style={{color}}>{label}</div>
        <p className="awardBadge__desc">{desc}</p>
      </div>
    </Link>
  );
}
