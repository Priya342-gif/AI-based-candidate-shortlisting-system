import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Candidates
export const addCandidate = (data) => api.post("/candidates", data);
export const getCandidates = (search = "") =>
  api.get("/candidates", { params: search ? { search } : {} });
export const deleteCandidate = (id) => api.delete(`/candidates/${id}`);

// Matching
export const matchCandidates = (data) => api.post("/match", data);

// AI
export const aiShortlist = (data) => api.post("/ai/shortlist", data);
export const getInterviewQuestions = (data) => api.post("/ai/interview-questions", data);
