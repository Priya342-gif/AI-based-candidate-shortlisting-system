import { useState } from "react";
import { getInterviewQuestions } from "../api";
import "./ShortlistResults.css";

function ScoreBar({ score }) {
  const color = score >= 80 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div className="score-row">
      <div className="score-bar-wrap">
        <div className="score-bar-fill" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="score-pct" style={{ color }}>{score}%</span>
    </div>
  );
}

function CandidateResult({ candidate, jobSkills, rank }) {
  const [questions, setQuestions] = useState(null);
  const [loadingQ, setLoadingQ] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetchQuestions = async () => {
    setLoadingQ(true);
    try {
      const res = await getInterviewQuestions({ candidateId: candidate._id, jobSkills });
      setQuestions(res.data.questions);
    } catch {
      setQuestions("Failed to generate questions. Check your OpenRouter API key.");
    } finally {
      setLoadingQ(false);
    }
  };

  return (
    <div className={`result-card tier-left-${candidate.tier}`}>
      <div className="result-top">
        <div className="rank-badge">#{rank}</div>
        <div className="result-avatar">{candidate.name.charAt(0).toUpperCase()}</div>
        <div className="result-info">
          <div className="result-name">{candidate.name}</div>
          <div className="result-email">{candidate.email}</div>
        </div>
        <div className="result-meta">
          <span className={`tier-badge tier-${candidate.tier}`}>{candidate.tier}</span>
          <span className={`exp-badge-result ${candidate.meetsExperience ? "exp-ok" : "exp-fail"}`}>
            {candidate.meetsExperience ? "✓" : "✗"} {candidate.experience}yr
          </span>
        </div>
      </div>

      <div className="result-score-section">
        <div className="score-label-row">
          <span className="score-label-text">Required Skills Match</span>
        </div>
        <ScoreBar score={candidate.matchScore} />
      </div>

      <div className="result-skills">
        {candidate.matchedRequired.length > 0 && (
          <div className="skill-group">
            <span className="skill-group-label">Matched</span>
            <div className="skills-wrap">
              {candidate.matchedRequired.map((s) => <span key={s} className="skill-tag matched">✓ {s}</span>)}
            </div>
          </div>
        )}
        {candidate.matchedPreferred?.length > 0 && (
          <div className="skill-group">
            <span className="skill-group-label">Preferred</span>
            <div className="skills-wrap">
              {candidate.matchedPreferred.map((s) => (
                <span key={s} className="skill-tag" style={{ background: "#ede9fe", color: "#5b21b6", borderColor: "#c4b5fd" }}>⭐ {s}</span>
              ))}
            </div>
          </div>
        )}
        <div className="skill-group">
          <span className="skill-group-label">All Skills</span>
          <div className="skills-wrap">
            {candidate.skills.map((s) => <span key={s} className="skill-tag unmatched">{s}</span>)}
          </div>
        </div>
      </div>

      <div className="result-footer">
        <button className="btn btn-secondary interview-btn" onClick={fetchQuestions} disabled={loadingQ}>
          {loadingQ ? (
            <><span className="spinner" style={{ borderColor: "rgba(0,0,0,0.15)", borderTopColor: "var(--gray-600)" }} /> Generating...</>
          ) : (
            <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> Interview Questions</>
          )}
        </button>

        {questions && (
          <div className="questions-panel">
            <div className="questions-header">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Interview Questions for {candidate.name}
            </div>
            <pre className="questions-text">{questions}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShortlistResults({ results, jobSkills }) {
  if (!results) return null;
  const { total, results: candidates } = results;
  const high = candidates.filter((c) => c.tier === "High").length;
  const partial = candidates.filter((c) => c.tier === "Partial").length;
  const low = candidates.filter((c) => c.tier === "Low").length;

  return (
    <div className="shortlist-wrap">
      <div className="shortlist-header">
        <div className="shortlist-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          Shortlist Results
        </div>
        <div className="shortlist-stats">
          <span className="stat-chip stat-total"><strong>{total}</strong> total</span>
          <span className="stat-chip stat-high"><strong>{high}</strong> high</span>
          <span className="stat-chip stat-partial"><strong>{partial}</strong> partial</span>
          <span className="stat-chip stat-low"><strong>{low}</strong> low</span>
        </div>
      </div>

      {candidates.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-icon">🔍</div><p>No candidates in the database yet.</p></div></div>
      ) : (
        <div className="results-list">
          {candidates.map((c, i) => <CandidateResult key={c._id} candidate={c} jobSkills={jobSkills} rank={i + 1} />)}
        </div>
      )}
    </div>
  );
}
