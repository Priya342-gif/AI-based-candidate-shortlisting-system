import { useState } from "react";
import { aiShortlist } from "../api";
import "./AIShortlist.css";

export default function AIShortlist() {
  const [form, setForm] = useState({ requiredSkills: "", preferredSkills: "", minExperience: "0" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(null); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null); setResult(null);
    try {
      const payload = {
        requiredSkills: form.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean),
        preferredSkills: form.preferredSkills.split(",").map((s) => s.trim()).filter(Boolean),
        minExperience: Number(form.minExperience),
      };
      const res = await aiShortlist(payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "AI shortlisting failed. Check your OpenRouter API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-page">
      {/* Info Banner */}
      <div className="ai-banner">
        <div className="ai-banner-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"/><path d="M12 6v6l4 2"/></svg>
        </div>
        <div>
          <div className="ai-banner-title">AI-Powered Analysis</div>
          <div className="ai-banner-desc">Uses Google Gemma 4 31B (free via OpenRouter) to intelligently rank candidates with detailed explanations — going beyond simple keyword matching.</div>
        </div>
        <div className="ai-banner-model">
          <span className="model-dot" />
          gemma-4-31b:free
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <div className="title-icon" style={{ background: "linear-gradient(135deg, #ede9fe, #ddd6fe)", color: "#5b21b6" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          Configure Job Requirements
        </div>

        {error && <div className="alert alert-error">✕ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="ai-form-grid">
            <div className="form-group">
              <label className="form-label">Required Skills</label>
              <input className="form-input" name="requiredSkills" value={form.requiredSkills} onChange={handleChange} placeholder="React, Node.js, MongoDB..." required />
            </div>
            <div className="form-group">
              <label className="form-label">Preferred Skills <span style={{ color: "var(--gray-400)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>optional</span></label>
              <input className="form-input" name="preferredSkills" value={form.preferredSkills} onChange={handleChange} placeholder="AWS, Docker, TypeScript..." />
            </div>
          </div>

          <div className="form-group" style={{ maxWidth: 200 }}>
            <label className="form-label">Min. Experience (years)</label>
            <input className="form-input" name="minExperience" type="number" min="0" step="0.5" value={form.minExperience} onChange={handleChange} />
          </div>

          <button className="btn btn-primary ai-submit-btn" type="submit" disabled={loading}>
            {loading ? (
              <><span className="spinner" /> AI is analyzing candidates...</>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                Run AI Shortlisting
              </>
            )}
          </button>
        </form>
      </div>

      {result && (
        <div className="ai-result-card card">
          <div className="ai-result-header">
            <div className="ai-result-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              AI Analysis
            </div>
            <div className="ai-result-meta">
              <span className="meta-chip">{result.totalCandidates} candidates analyzed</span>
              {result.modelUsed && <span className="meta-chip model-chip">{result.modelUsed.split("/")[1]}</span>}
            </div>
          </div>

          <div className="job-tags-row">
            <span className="job-tags-label">Job:</span>
            <div className="job-tags">
              {result.job.requiredSkills.map((s) => <span key={s} className="skill-tag">{s}</span>)}
              {result.job.preferredSkills?.map((s) => (
                <span key={s} className="skill-tag" style={{ background: "#ede9fe", color: "#5b21b6", borderColor: "#c4b5fd" }}>⭐ {s}</span>
              ))}
              <span className="exp-tag">≥ {result.job.minExperience}yr exp</span>
            </div>
          </div>

          <div className="ai-output">
            <pre className="ai-text">{result.aiAnalysis}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
