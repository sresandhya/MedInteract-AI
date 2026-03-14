import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// HCP endpoints
export const fetchHCPs = () => api.get("/api/hcps");
export const fetchHCP = (id) => api.get(`/api/hcps/${id}`);
export const createHCP = (data) => api.post("/api/hcps", data);

// Product endpoints
export const fetchProducts = () => api.get("/api/products");

// Interaction endpoints
export const fetchInteractions = (params = {}) =>
  api.get("/api/interactions", { params });
export const fetchInteraction = (id) => api.get(`/api/interactions/${id}`);
export const createInteraction = (data) => api.post("/api/interactions", data);
export const updateInteraction = (id, data) =>
  api.put(`/api/interactions/${id}`, data);
export const deleteInteraction = (id) => api.delete(`/api/interactions/${id}`);

// Chat endpoint (LangGraph Agent)
export const sendChatMessage = (data) => api.post("/api/chat", data);

export default api;
