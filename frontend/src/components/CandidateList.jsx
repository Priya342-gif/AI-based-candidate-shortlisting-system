import { useState, useEffect } from "react";
import { getCandidates, deleteCandidate } from "../api";
import "./CandidateList.css";

export default function CandidateList() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(null);

  const fetchCandidates = async (q = "") => {
    setLoading(true); setError(null);
    try {
      const res = await getCandidates(q);
      setCandidates(res.data);
    } catch {
      setError("Failed to load candidates. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCandidates(); }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearch(val);
    fetchCandidates(val);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name} from the system?`)) return;
    try {
      await deleteCandidate(id);
      setCandidates((prev) => prev.filter((c) => c._id !== id));
    } catch {
      alert("Failed to delete candidate");
    }
  };

  const COLORS = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6","#ef4444","#14b8a6"];

  return (
    <div className="card list-card">
      <div className="list-header">
        <div className="card-title" style={{ margin: 0 }}>
          <div className="title-icon title-icon--blue">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          Candidates
        </div>
        <span className="count-chip">{candidates.length}</span>
      </div>

      <div className="search-box">
        <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input className="search-input" placeholder="Search by name or skill..." value={search} onChange={handleSearch} />
      </div>

      {error && <div className="alert alert-error">✕ {error}</div>}

      {loading ? (
        <div className="loading-state">
          <div className="loading-dots"><span/><span/><span/></div>
          <p>Loading candidates...</p>
        </div>
      ) : candidates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <p>{search ? "No candidates match your search" : "No candidates yet — add your first one!"}</p>
        </div>
      ) : (
        <div className="candidate-list">
          {candidates.map((c, idx) => (
            <div key={c._id} className="candidate-card">
              <div className="candidate-header">
                <div className="candidate-avatar" style={{ background: COLORS[idx % COLORS.length] }}>
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div className="candidate-info">
                  <div className="candidate-name">{c.name}</div>
                  <div className="candidate-email">{c.email}</div>
                </div>
                <div className="candidate-actions">
                  <span className="exp-chip">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    {c.experience}yr
                  </span>
                  <button className="btn btn-danger" onClick={() => handleDelete(c._id, c.name)} title="Remove candidate">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                  </button>
                </div>
              </div>
              {c.bio && <div className="candidate-bio">{c.bio.slice(0, 80)}{c.bio.length > 80 ? "…" : ""}</div>}
              <div className="skills-wrap">
                {c.skills.map((s) => <span key={s} className="skill-tag">{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
