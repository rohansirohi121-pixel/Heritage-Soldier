import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const LINKS = [
  { to: "/heroes",    label: "Heroes" },
  { to: "/ministers", label: "Ministers" },
  { to: "/wars",      label: "Wars" },
  { to: "/map",       label: "Map" },
  { to: "/leaders",   label: "PMs" },
  { to: "/quiz",      label: "Quiz" },
];

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [open,  setOpen]  = useState(false);
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    if (query.trim().length > 1) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery(""); setOpen(false);
    }
  }

  return (
    <header className="nav">
      <div className="container nav__inner">
        <NavLink to="/" className="nav__brand">
          <span className="nav__brandMark">⚜</span>
          <span className="nav__brandText">Bharat <em>Smaran</em></span>
        </NavLink>

        <nav className={`nav__links ${open?"is-open":""}`}>
          {LINKS.map(l=>(
            <NavLink key={l.to} to={l.to}
              className={({isActive})=>`nav__link ${isActive?"is-active":""}`}
              onClick={()=>setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <form className="nav__search" onSubmit={handleSearch}>
          <input type="text" placeholder="Search heroes, wars, ministers…"
            value={query} onChange={e=>setQuery(e.target.value)}
            aria-label="Search"/>
          <button type="submit" aria-label="Search">⌕</button>
        </form>

        <button className="nav__burger" onClick={()=>setOpen(!open)} aria-label="Toggle menu">
          {open?"✕":"☰"}
        </button>
      </div>
    </header>
  );
}
