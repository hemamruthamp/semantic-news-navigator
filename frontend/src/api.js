// api.js — Axios client for the FastAPI backend
import axios from 'axios';

const BASE = 'http://localhost:8000';

const client = axios.create({ baseURL: BASE });

/** Upload an array of { title, content } objects */
export const uploadDocuments = (documents) =>
  client.post('/upload', { documents });

/** Semantic search: returns top-k results sorted by similarity DESC */
export const searchDocuments = (query, k = 5) =>
  client.get('/search', { params: { q: query, k } });

/** PCA 2-D coordinates for every stored document */
export const getVisualization = () =>
  client.get('/visualize');

/** List all stored documents (truncated content) */
export const listDocuments = () =>
  client.get('/documents');

/** Delete all documents from ChromaDB */
export const clearDocuments = () =>
  client.delete('/documents');

/** Health / doc-count */
export const health = () =>
  client.get('/health');

export default client;
