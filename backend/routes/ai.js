const express = require("express");
const router = express.Router();
const fetch = require("node-fetch");
const Candidate = require("../models/Candidate");

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// Multiple free models as fallbacks — tries each one until one works
const FREE_MODELS = [
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "qwen/qwen3-next-80b-a3b-instruct:free",
  "minimax/minimax-m2.5:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "meta-llama/llama-3.2-3b-instruct:free",
  "nousresearch/hermes-3-llama-3.1-405b:free",
  "deepseek/deepseek-v4-flash:free",
];

async function callOpenRouter(prompt) {
  let lastError = null;

  for (const model of FREE_MODELS) {
    try {
      console.log(`Trying model: ${model}`);
      const res = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:5173",
          "X-Title": "Candidate Shortlisting System",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content:
                "You are a concise, professional technical recruiter assistant. Respond only with the requested output — no internal thinking, no filler text, no repetition. Be direct and structured.",
            },
            { role: "user", content: prompt },
          ],
          max_tokens: 1024,
          temperature: 0.5,
        }),
      });

      if (res.status === 429 || res.status === 503) {
        const text = await res.text();
        console.log(`Model ${model} rate-limited, trying next...`);
        lastError = `${model} rate-limited`;
        continue; // try next model
      }

      if (!res.ok) {
        const text = await res.text();
        console.log(`Model ${model} error ${res.status}, trying next...`);
        lastError = `OpenRouter error ${res.status}: ${text}`;
        continue;
      }

      const data = await res.json();
      const choice = data.choices[0];
      // DeepSeek thinking models put output in reasoning field when content is empty
      const content = choice.message.content || choice.message.reasoning || "";
      if (!content.trim()) {
        console.log(`Model ${model} returned empty content, trying next...`);
        lastError = `${model} returned empty response`;
        continue;
      }
      console.log(`✅ Success with model: ${model}`);
      return { content, model };
    } catch (err) {
      console.log(`Model ${model} threw error: ${err.message}, trying next...`);
      lastError = err.message;
      continue;
    }
  }

  throw new Error(`All free models failed. Last error: ${lastError}`);
}

// POST /api/ai/shortlist — AI-based candidate ranking
router.post("/shortlist", async (req, res) => {
  try {
    const { requiredSkills, preferredSkills = [], minExperience = 0 } = req.body;
    if (!requiredSkills || !Array.isArray(requiredSkills) || requiredSkills.length === 0)
      return res.status(400).json({ error: "requiredSkills array is required" });

    const candidates = await Candidate.find();
    if (candidates.length === 0)
      return res.json({ message: "No candidates found", aiAnalysis: "", totalCandidates: 0 });

    const candidateList = candidates
      .map(
        (c, i) =>
          `${i + 1}. ${c.name} | Skills: ${c.skills.join(", ")} | Experience: ${c.experience} years | Bio: ${c.bio || "N/A"}`
      )
      .join("\n");

    const prompt = `You are an expert technical recruiter. Analyze the following candidates for a job opening and rank them.

Job Requirements:
- Required Skills: ${requiredSkills.join(", ")}
- Preferred Skills: ${preferredSkills.length > 0 ? preferredSkills.join(", ") : "None"}
- Minimum Experience: ${minExperience} years

Candidates:
${candidateList}

Rank all candidates from best to worst fit. For each candidate give a brief explanation (1-2 sentences). Assign each a tier: High / Partial / Low.
Format: [Rank]. [Name] - [Tier] - [Explanation]`;

    const { content: aiAnalysis, model: usedModel } = await callOpenRouter(prompt);

    res.json({
      job: { requiredSkills, preferredSkills, minExperience },
      totalCandidates: candidates.length,
      aiAnalysis,
      modelUsed: usedModel,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/interview-questions
router.post("/interview-questions", async (req, res) => {
  try {
    const { candidateId, jobSkills = [] } = req.body;
    if (!candidateId) return res.status(400).json({ error: "candidateId is required" });

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ error: "Candidate not found" });

    const prompt = `Generate 5 targeted interview questions for this candidate.

Candidate: ${candidate.name}
Skills: ${candidate.skills.join(", ")}
Experience: ${candidate.experience} years
Bio: ${candidate.bio || "N/A"}
Job Requires: ${jobSkills.length > 0 ? jobSkills.join(", ") : "General technical skills"}

Generate 5 specific, practical interview questions. Mix technical and behavioral. Number them 1-5.`;

    const { content: questions, model: usedModel } = await callOpenRouter(prompt);

    res.json({
      candidate: { name: candidate.name, skills: candidate.skills },
      questions,
      modelUsed: usedModel,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
