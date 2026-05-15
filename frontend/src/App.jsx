import { useState } from "react";
import Navbar from "./components/Navbar";
import CandidateForm from "./components/CandidateForm";
import CandidateList from "./components/CandidateList";
import MatchForm from "./components/MatchForm";
import AIShortlist from "./components/AIShortlist";
import "./App.css";

const TABS = [
  { id: "candidates", label: "Candidates", icon: "👥" },
  { id: "match", label: "Match Jobs", icon: "🎯" },
  { id: "ai", label: "AI Shortlist", icon: "🤖" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("candidates");
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="app">
      <Navbar />

      <div className="tab-bar">
        <div className="container">
          <div className="tabs">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="main-content container">
        {activeTab === "candidates" && (
          <div className="two-col">
            <CandidateForm onAdded={() => setRefreshKey((k) => k + 1)} />
            <CandidateList key={refreshKey} />
          </div>
        )}
        {activeTab === "match" && (
          <div className="single-col">
            <MatchForm />
          </div>
        )}
        {activeTab === "ai" && (
          <div className="single-col">
            <AIShortlist />
          </div>
        )}
      </main>
    </div>
  );
}
