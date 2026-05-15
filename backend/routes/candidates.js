const express = require("express");
const router = express.Router();
const Candidate = require("../models/Candidate");

// POST /api/candidates — Add candidate
router.post("/", async (req, res) => {
  try {
    const { name, email, skills, experience, bio } = req.body;
    if (!name || !email || !skills || experience === undefined)
      return res.status(400).json({ error: "name, email, skills, and experience are required" });

    const candidate = new Candidate({ name, email, skills, experience, bio });
    await candidate.save();
    res.status(201).json({ message: "Candidate added successfully", candidate });
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ error: "A candidate with this email already exists" });
    res.status(500).json({ error: err.message });
  }
});

// GET /api/candidates — Get all (with optional ?search=)
router.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { skills: { $elemMatch: { $regex: search, $options: "i" } } },
          ],
        }
      : {};
    const candidates = await Candidate.find(query).sort({ createdAt: -1 });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/candidates/:id
router.get("/:id", async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ error: "Candidate not found" });
    res.json(candidate);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/candidates/:id
router.delete("/:id", async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) return res.status(404).json({ error: "Candidate not found" });
    res.json({ message: "Candidate deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
