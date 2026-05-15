const express = require("express");
const router = express.Router();
const Candidate = require("../models/Candidate");

function matchCandidates(candidates, job) {
  const { requiredSkills = [], preferredSkills = [], minExperience = 0 } = job;

  return candidates
    .map((candidate) => {
      const cSkills = candidate.skills.map((s) => s.toLowerCase());
      const reqLower = requiredSkills.map((s) => s.toLowerCase());
      const prefLower = preferredSkills.map((s) => s.toLowerCase());

      const matchedRequired = reqLower.filter((s) => cSkills.includes(s));
      const matchedPreferred = prefLower.filter((s) => cSkills.includes(s));

      const requiredScore = reqLower.length > 0 ? matchedRequired.length / reqLower.length : 1;
      const meetsExperience = candidate.experience >= minExperience;

      // Tier logic from document: High ≥80% + exp, Partial ≥50%, Low otherwise
      let tier;
      if (requiredScore >= 0.8 && meetsExperience) tier = "High";
      else if (requiredScore >= 0.5) tier = "Partial";
      else tier = "Low";

      return {
        _id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        skills: candidate.skills,
        experience: candidate.experience,
        bio: candidate.bio,
        matchedRequired: matchedRequired.map((s) =>
          candidate.skills.find((cs) => cs.toLowerCase() === s) || s
        ),
        matchedPreferred: matchedPreferred.map((s) =>
          candidate.skills.find((cs) => cs.toLowerCase() === s) || s
        ),
        matchScore: Math.round(requiredScore * 100),
        tier,
        meetsExperience,
      };
    })
    .sort((a, b) => {
      const order = { High: 0, Partial: 1, Low: 2 };
      if (order[a.tier] !== order[b.tier]) return order[a.tier] - order[b.tier];
      return b.matchScore - a.matchScore;
    });
}

// POST /api/match
router.post("/", async (req, res) => {
  try {
    const { requiredSkills, preferredSkills, minExperience } = req.body;
    if (!requiredSkills || !Array.isArray(requiredSkills) || requiredSkills.length === 0)
      return res.status(400).json({ error: "requiredSkills array is required" });

    const candidates = await Candidate.find();
    const results = matchCandidates(candidates, { requiredSkills, preferredSkills, minExperience });

    res.json({ total: results.length, job: { requiredSkills, preferredSkills, minExperience }, results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
