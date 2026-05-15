import { useState } from "react";
import { addCandidate } from "../api";
import "./CandidateForm.css";

export default function CandidateForm({ onAdded }) {
  const [form, setForm] = useState({ name: "", email: "", skills: "", experience: "", bio: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const skillsArray = form.skills.split(",").map((s) => s.trim()).filter(Boolean);
      await addCandidate({
        name: form.name.trim(),
        email: form.email.trim(),
        skills: skillsArray,
        experience: Number(form.experience),
        bio: form.bio.trim(),
      });
      setMessage({ type: "success", text: `${form.name} added successfully!` });
      setForm({ name: "", email: "", skills: "", experience: "", bio: "" });
      onAdded?.();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.error || "Failed to add candidate" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card form-card">
      <div className="card-title">
        <div className="title-icon title-icon--purple">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
        </div>
        Add Candidate
      </div>

      {message && (
        <div className={`alert alert-${message.type === "success" ? "success" : "error"}`}>
          {message.type === "success" ? "✓" : "✕"} {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Rahul Sharma" required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" name="email" type="email" value={form.email} onChange={handleChange} placeholder="e.g. rahul@gmail.com" required />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Skills</label>
          <input className="form-input" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Node.js, MongoDB, AWS..." required />
          <div className="form-hint">Separate skills with commas</div>
        </div>

        <div className="form-group">
          <label className="form-label">Experience (years)</label>
          <input className="form-input" name="experience" type="number" min="0" step="0.5" value={form.experience} onChange={handleChange} placeholder="e.g. 3" required />
        </div>

        <div className="form-group">
          <label className="form-label">Bio / Projects <span className="optional-label">optional</span></label>
          <textarea className="form-input" name="bio" value={form.bio} onChange={handleChange} placeholder="Brief background, notable projects..." rows={3} style={{ resize: "vertical", lineHeight: 1.6 }} />
        </div>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? <><span className="spinner" /> Adding...</> : <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Candidate
          </>}
        </button>
      </form>
    </div>
  );
}
