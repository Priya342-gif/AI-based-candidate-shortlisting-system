import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import "./MatchChart.css";

const TIER_COLORS = { High: "#10b981", Partial: "#f59e0b", Low: "#ef4444" };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const tier = payload[0]?.payload?.tier;
    return (
      <div className="chart-tooltip">
        <div className="tooltip-name">{label}</div>
        <div className="tooltip-score" style={{ color: TIER_COLORS[tier] }}>{payload[0].value}% match</div>
        <div className={`tooltip-tier tier-${tier}`}>{tier}</div>
      </div>
    );
  }
  return null;
};

export default function MatchChart({ results }) {
  const data = results.slice(0, 10).map((c) => ({
    name: c.name.split(" ")[0],
    score: c.matchScore,
    tier: c.tier,
  }));

  return (
    <div className="card chart-card">
      <div className="card-title">
        <div className="title-icon title-icon--blue">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
        </div>
        Match Score Overview
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8", fontFamily: "Inter" }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8", fontFamily: "Inter" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(99,102,241,0.05)", radius: 6 }} />
          <Bar dataKey="score" radius={[5, 5, 0, 0]} maxBarSize={48}>
            {data.map((entry, i) => (
              <Cell key={i} fill={TIER_COLORS[entry.tier] || "#6366f1"} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="chart-legend">
        {Object.entries(TIER_COLORS).map(([tier, color]) => (
          <span key={tier} className="legend-item">
            <span className="legend-dot" style={{ background: color }} />
            {tier} Match
          </span>
        ))}
      </div>
    </div>
  );
}
