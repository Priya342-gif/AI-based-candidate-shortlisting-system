import "./Navbar.css";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-brand">
          <div className="brand-logo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div className="brand-title">TalentMatch</div>
            <div className="brand-sub">AI-Powered Candidate Shortlisting</div>
          </div>
        </div>
        <div className="navbar-right">
          <div className="ai-pill">
            <span className="ai-dot" />
            <span>OpenRouter AI</span>
          </div>
          <div className="model-pill">Gemma 4 · Free</div>
        </div>
      </div>
    </nav>
  );
}
