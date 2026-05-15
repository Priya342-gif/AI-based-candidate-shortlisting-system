import { useState } from "react";
import { matchCandidates } from "../api";
import ShortlistResults from "./ShortlistResults";
import MatchChart from "./MatchChart";
import "./MatchForm.css";

export default function MatchForm() {
  const [form, setForm] = useState({ requiredSkills: "", preferredSkills: "", minExperience: "0" });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null); setResults(null);
    try {
      const payload = {
        requiredSkills: form.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean),
        preferredSkills: form.preferredSkills.split(",").map((s) => s.trim()).filter(Boolean),
        minExperience: Number(form.minExperience),
      };
      const res = await matchCandidates(payload);
      setResults(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Matching failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const jobSkills = form.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <div>
      <div className="card match-form-card">
        <div className="card-title">
          <div className="title-icon title-icon--purple">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          Job Requirement Matching
        </div>

        {error && <div className="alert alert-error">✕ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="match-form-grid">
            <div className="form-group">
              <label className="form-label">Required Skills</label>
              <input className="form-input" name="requiredSkills" value={form.requiredSkills} onChange={handleChange} placeholder="React, Node.js, MongoDB..." required />
              <div className="form-hint">Candidates must have these skills</div>
            </div>
            <div className="form-group">
              <label className="form-label">Preferred Skills <span style={{ color: "var(--gray-400)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>optional</span></label>
              <input className="form-input" name="preferredSkills" value={form.preferredSkills} onChange={handleChange} placeholder="AWS, Docker, TypeScript..." />
              <div className="form-hint">Bonus skills that improve ranking</div>
            </div>
          </div>

          <div className="form-group" style={{ maxWidth: 200 }}>
            <label className="form-label">Min. Experience (years)</label>
            <input className="form-input" name="minExperience" type="number" min="0" step="0.5" value={form.minExperience} onChange={handleChange} />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? <><span className="spinner" /> Finding matches...</> : <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              Find Best Matches
            </>}
          </button>
        </form>
      </div>

      {results && (
        <div className="results-section">
          {results.results.length > 0 && <MatchChart results={results.results} />}
          <ShortlistResults results={results} jobSkills={jobSkills} />
        </div>
      )}
    </div>
  );
}
