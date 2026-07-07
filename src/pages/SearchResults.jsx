import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../api/client";

const TYPE_ROUTE = {
  martyr: "/heroes/",
  war: "/wars/",
  leader: "/leaders/",
  state: "/map",
};

export default function SearchResults() {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    api.search(q).then((d) => setResults(d.results)).finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="container page">
      <div className="pageHead">
        <div className="eyebrow">Search Results</div>
        <h1>"{q}"</h1>
      </div>

      {loading ? (
        <div className="emptyState">Searching the archive…</div>
      ) : results.length === 0 ? (
        <div className="emptyState">
          No matches found. Try a different name, war, or state.
        </div>
      ) : (
        <div className="searchResults">
          {results.map((r, i) => (
            <Link key={i} to={`${TYPE_ROUTE[r.type]}${r.id}`} className="searchResult">
              <span className="searchResult__icon">{r.icon}</span>
              <div>
                <div className="searchResult__title">{r.title}</div>
                <div className="searchResult__subtitle">{r.subtitle}</div>
              </div>
              <span className="searchResult__type">{r.type}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
