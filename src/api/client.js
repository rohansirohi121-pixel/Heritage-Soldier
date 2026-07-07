const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

async function request(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  overview:      () => request("/api/overview"),
  heroes:        (p={}) => request(`/api/heroes?${new URLSearchParams(p)}`),
  heroDetail:    (id) => request(`/api/heroes/${id}`),
  ministers:     (p={}) => request(`/api/ministers?${new URLSearchParams(p)}`),
  ministerStats: () => request("/api/ministers/stats"),
  ministerDetail:(id) => request(`/api/ministers/${id}`),
  wars:          () => request("/api/wars"),
  warDetail:     (id) => request(`/api/wars/${id}`),
  timeline:      () => request("/api/timeline"),
  leaders:       (p={}) => request(`/api/leaders?${new URLSearchParams(p)}`),
  leaderDetail:  (id) => request(`/api/leaders/${id}`),
  states:        (p={}) => request(`/api/states?${new URLSearchParams(p)}`),
  stateDetail:   (id) => request(`/api/states/${id}`),
  search:        (q) => request(`/api/search?q=${encodeURIComponent(q)}`),
  quiz:          () => request("/api/quiz"),
};
