import React, { useEffect, useState } from "react";
import { api } from "../api/client";

const CATEGORIES = ["all","Cabinet Minister","Minister of State"];

export default function Ministers() {
  const [ministers, setMinisters] = useState([]);
  const [stats, setStats]         = useState(null);
  const [category, setCategory]   = useState("all");
  const [party, setParty]         = useState("all");
  const [search, setSearch]       = useState("");
  const [loading, setLoading]     = useState(true);

  useEffect(()=>{
    api.ministerStats().then(setStats).catch(()=>{});
  },[]);

  useEffect(()=>{
    setLoading(true);
    const params = {};
    if (category !== "all") params.category = category;
    if (party    !== "all") params.party     = party;
    if (search.trim())      params.search    = search.trim();
    const t = setTimeout(()=>{
      api.ministers(params)
        .then(d=>setMinisters(d.ministers))
        .catch(()=>{})
        .finally(()=>setLoading(false));
    },220);
    return ()=>clearTimeout(t);
  },[category, party, search]);

  const parties = stats ? stats.by_party.map(p=>p.party) : [];

  return (
    <div className="container page">
      <div className="pageHead">
        <div className="eyebrow">Council of Ministers · 2024</div>
        <h1>Union Cabinet of India</h1>
        <p className="pageHead__sub">
          The complete Modi Cabinet (3rd term, sworn in June 2024) —
          {stats && ` ${stats.cabinet_count} Cabinet Ministers and ${stats.mos_count} Ministers of State.`}
        </p>
      </div>

      {/* Stats bar */}
      {stats && (
        <div className="ministerStats">
          <div className="mStatBox">
            <div className="mStatN">{stats.total}</div>
            <div className="mStatL">Total Ministers</div>
          </div>
          <div className="mStatBox">
            <div className="mStatN">{stats.cabinet_count}</div>
            <div className="mStatL">Cabinet Ministers</div>
          </div>
          <div className="mStatBox">
            <div className="mStatN">{stats.mos_count}</div>
            <div className="mStatL">Ministers of State</div>
          </div>
          <div className="mStatBox">
            <div className="mStatN">{stats.by_party.length}</div>
            <div className="mStatL">Political Parties</div>
          </div>
        </div>
      )}

      {/* Party breakdown */}
      {stats && (
        <div className="partyBar">
          {stats.by_party.map(p=>(
            <div key={p.party} className="partyChip"
              style={{cursor:"pointer"}}
              onClick={()=>setParty(prev=>prev===p.party?"all":p.party)}>
              <span className="partyChip__name">{p.party}</span>
              <span className="partyChip__count">{p.count}</span>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="filterBar" style={{marginTop:24}}>
        <input type="text" placeholder="Search by name or ministry…"
          value={search} onChange={e=>setSearch(e.target.value)}
          className="filterBar__search"/>
        <select value={category} onChange={e=>setCategory(e.target.value)}>
          {CATEGORIES.map(c=><option key={c} value={c}>
            {c==="all"?"All Categories":c}
          </option>)}
        </select>
        <select value={party} onChange={e=>setParty(e.target.value)}>
          <option value="all">All Parties</option>
          {parties.map(p=><option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="emptyState">Loading ministers…</div>
      ) : ministers.length===0 ? (
        <div className="emptyState">No ministers match these filters.</div>
      ) : (
        <div className="ministerGrid">
          {ministers.map(m=><MinisterCard key={m._id} minister={m}/>)}
        </div>
      )}
    </div>
  );
}

function MinisterCard({minister:m}){
  const initials = m.name.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();
  const isCabinet = m.category==="Cabinet Minister";
  return (
    <div className={`mCard ${isCabinet?"mCard--cabinet":""}`}>
      <div className="mCard__avatar">
        {m.photo_url
          ? <img src={m.photo_url} alt={m.name}/>
          : <span>{initials}</span>}
      </div>
      <div className="mCard__body">
        <div className="mCard__category">{m.category}</div>
        <h3 className="mCard__name">{m.name}</h3>
        <div className="mCard__party">
          <span className="tag tag--gold">{m.party}</span>
          {m.state && <span className="mCard__state">{m.state}</span>}
        </div>
        <ul className="mCard__portfolios">
          {(m.portfolios||[]).slice(0,3).map((p,i)=>(
            <li key={i}>{p}</li>
          ))}
        </ul>
        {m.constituency && (
          <div className="mCard__const">📍 {m.constituency}</div>
        )}
      </div>
    </div>
  );
}
