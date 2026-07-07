import React, { useEffect, useState } from "react";

import { api } from "../api/client";
import PlaqueCard from "../components/PlaqueCard";

const AWARDS = ["all","Param Vir Chakra","Ashoka Chakra","Maha Vir Chakra"];
const FORCES = ["all","Indian Army","Indian Air Force","Indian Navy","CRPF","Civilian"];

export default function Heroes() {
  const [heroes, setHeroes]       = useState([]);
  const [award, setAward]         = useState("all");
  const [force, setForce]         = useState("all");
  const [status, setStatus]       = useState("all");
  const [search, setSearch]       = useState("");
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (award  !== "all") params.award  = award;
    if (force  !== "all") params.force  = force;
    if (status !== "all") params.status = status;
    if (search.trim())    params.search = search.trim();
    const t = setTimeout(() => {
      api.heroes(params)
        .then(d => setHeroes(d.heroes))
        .catch(()=>{})
        .finally(()=>setLoading(false));
    }, 220);
    return ()=>clearTimeout(t);
  }, [award, force, status, search]);

  const pvcCount = heroes.filter(h=>h.award_category==="Param Vir Chakra").length;
  const acCount  = heroes.filter(h=>h.award_category==="Ashoka Chakra").length;
  const mvcCount = heroes.filter(h=>h.award_category==="Maha Vir Chakra").length;

  return (
    <div className="container page">
      <div className="pageHead">
        <div className="eyebrow">The Roll of Honour</div>
        <h1>Heroes of the Nation</h1>
        <p className="pageHead__sub">
          Verified recipients of India's three highest gallantry awards —
          Param Vir Chakra, Ashoka Chakra, and Maha Vir Chakra.
        </p>
      </div>

      {/* Award category tabs */}
      <div className="awardTabs">
        {AWARDS.map(a => (
          <button key={a}
            className={`awardTab ${award===a?"is-active":""}`}
            onClick={()=>setAward(a)}>
            {a==="all" ? `All (${heroes.length})` :
             a==="Param Vir Chakra" ? `PVC (${pvcCount})` :
             a==="Ashoka Chakra"    ? `AC (${acCount})` :
             `MVC (${mvcCount})`}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="filterBar">
        <input type="text" placeholder="Search by name, regiment, story…"
          value={search} onChange={e=>setSearch(e.target.value)}
          className="filterBar__search" />
        <select value={force}  onChange={e=>setForce(e.target.value)}>
          {FORCES.map(f=><option key={f} value={f}>{f==="all"?"All Forces":f}</option>)}
        </select>
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="Living">Living</option>
          <option value="Posthumous">Posthumous</option>
        </select>
      </div>

      {loading ? (
        <div className="emptyState">Loading the archive…</div>
      ) : heroes.length === 0 ? (
        <div className="emptyState">No heroes match these filters.</div>
      ) : (
        <div className="plaqueGrid plaqueGrid--wide">
          {heroes.map(h=><PlaqueCard key={h._id} hero={h} basePath="/heroes" />)}
        </div>
      )}
    </div>
  );
}
