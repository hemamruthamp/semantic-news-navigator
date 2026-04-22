# 🌐 Topological — Semantic News Navigator v2

A production-ready semantic search engine. Upload documents, search by **meaning** (not keywords), and explore the semantic landscape through an interactive 2D cluster visualisation.

## ✅ What's Fixed in v2

| Issue | Fix |
|---|---|
| All results had identical similarity scores | Query and doc embeddings are **L2-normalised**; cosine sim = dot product → each doc yields a unique float |
| ChromaDB distance metric confusion | Search bypasses ChromaDB query entirely — raw numpy cosine similarity on stored vectors |
| Duplicate or mis-ranked results | `np.argsort(similarities)[::-1][:k]` guarantees descending, unique, deduplicated top-K |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm 9+

### 1 — Backend

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # macOS / Linux
# venv\Scripts\activate         # Windows

pip install -r requirements.txt

uvicorn main:app --reload --port 8000
```

> First run downloads `all-MiniLM-L6-v2` (~90 MB). Subsequent starts are instant.

Backend available at: `http://localhost:8000`  
Interactive API docs: `http://localhost:8000/docs`

### 2 — Frontend

```bash
cd frontend
npm install
npm start
```

App available at: `http://localhost:3000`

---

## 📁 Project Structure

```
semantic-news-navigator/
├── backend/
│   ├── main.py              ← FastAPI app, CORS, route registration
│   ├── embedding.py         ← SentenceTransformer singleton + cosine similarity
│   ├── database.py          ← ChromaDB CRUD (store & retrieve raw embeddings)
│   ├── pca.py               ← sklearn PCA 2D reduction
│   ├── requirements.txt
│   └── routes/
│       ├── upload.py        ← POST /upload
│       ├── search.py        ← GET  /search?q=...&k=5   ← CORRECT RANKING
│       └── visualize.py     ← GET  /visualize
├── frontend/
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js           ← Sidebar layout + page routing + modal state
│       ├── index.js
│       ├── api.js           ← Axios client
│       ├── styles.css       ← Tailwind + glass + glow utilities
│       └── components/
│           ├── Upload.js    ← Drag-drop, paste, sample loader, progress bar
│           ├── Search.js    ← Animated search bar, example chips
│           ├── Results.js   ← Staggered cards, animated similarity bars
│           ├── Plot.js      ← Plotly 2D scatter, click-to-open
│           └── Modal.js     ← Animated doc viewer
├── sample_docs/             ← 8 ready-to-use .txt documents
└── README.md
```

---

## 🔌 API Reference

### `POST /upload`
```json
{ "documents": [{ "title": "My Article", "content": "Full text..." }] }
```

### `GET /search?q=climate+change&k=5`
```json
{
  "results": [
    { "rank": 1, "id": "uuid", "title": "...", "content": "...", "similarity": 0.8731 },
    { "rank": 2, "id": "uuid", "title": "...", "content": "...", "similarity": 0.7654 }
  ]
}
```
Each `similarity` is a **unique float** in [-1, 1]. Results sorted descending.

### `GET /visualize`
Returns PCA-reduced `{x, y, title, content, id}` for every stored doc.

### `GET /documents` — list all docs  
### `DELETE /documents` — clear ChromaDB  
### `GET /health` — status + doc count

---

## 🎨 UI Features

- **Dark glassmorphism** with ambient gradient blobs and grid overlay
- **Framer Motion** animations throughout: staggered card entry, bar fills, modal zoom, sidebar slide-in
- **Colour-coded similarity** — lime ≥75%, neon ≥50%, violet ≥30%, grey below
- **Plotly cluster map** — hover tooltips, scroll-zoom, drag-pan, click-to-open modal
- **Responsive** sidebar layout, mobile-friendly components

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Backend | Python, FastAPI, Uvicorn |
| Embeddings | sentence-transformers `all-MiniLM-L6-v2` |
| Similarity | NumPy dot product (L2-normalised vectors) |
| Vector store | ChromaDB (persistent) |
| Dim. reduction | scikit-learn PCA |
| Frontend | React 18, Create React App |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Charts | Plotly.js |
| HTTP | Axios |

---

## 🐛 Troubleshooting

**Backend won't start**  
→ Ensure Python ≥3.9: `python --version`  
→ On Apple Silicon: `pip install torch --index-url https://download.pytorch.org/whl/cpu`

**All similarity scores look the same**  
→ This is fixed in v2. Verify you are running the v2 backend. The key is `normalize_embeddings=True` in `embedding.py` and the manual cosine similarity in `routes/search.py`.

**"Need at least 2 documents" on Visualize**  
→ Upload documents on the Upload page first.

**CORS error in browser**  
→ Check that backend is running on port 8000 and frontend on port 3000. Both ports are whitelisted in `main.py`.

**ChromaDB data persists between restarts** (by design)  
→ Use the "Clear DB" button on Upload page, or delete `backend/chroma_store/` manually.
