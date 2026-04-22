"""
routes/search.py — GET /search?q=...&k=5

Critical correctness guarantees:
  1. Query embedding is L2-normalised (same space as stored docs).
  2. Cosine similarity = dot(query, docᵢ)  — gives a DIFFERENT float per doc.
  3. Results are sorted DESCENDING by similarity.
  4. Exactly min(k, total_docs) UNIQUE results are returned.
  5. No duplicates — each result corresponds to a distinct stored document.
"""
from fastapi import APIRouter, HTTPException, Query
import numpy as np
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import embedding as emb
import database as db

router = APIRouter()


@router.get("/search")
def search(
    q: str = Query(..., min_length=1, description="Natural-language search query"),
    k: int = Query(5,  ge=1, le=50, description="Number of top results to return"),
):
    if not q.strip():
        raise HTTPException(status_code=400, detail="Query string is empty.")

    total = db.count()
    if total == 0:
        return {"success": True, "query": q, "results": [], "total_docs": 0}

    # ── 1. Encode query (L2-normalised, shape (D,)) ──────────────────────────
    query_vec = emb.encode([q.strip()])[0]   # shape (D,)

    # ── 2. Load all stored embeddings ────────────────────────────────────────
    all_data = db.get_all()
    doc_vecs  = all_data["embeddings"]       # (N, D) L2-normalised
    ids       = all_data["ids"]
    titles    = all_data["titles"]
    contents  = all_data["contents"]

    # ── 3. Compute cosine similarities (one scalar per document) ─────────────
    #    Because both vectors are unit-norm: cos_sim = dot(q, dᵢ)
    similarities = emb.cosine_similarity_matrix(query_vec, doc_vecs)  # (N,)

    # ── 4. Sort descending, take top-k UNIQUE indices ─────────────────────────
    k_actual  = min(k, len(ids))
    top_idx   = np.argsort(similarities)[::-1][:k_actual]   # descending

    # ── 5. Build response ────────────────────────────────────────────────────
    results = []
    for rank, idx in enumerate(top_idx):
        score = float(similarities[idx])
        results.append({
            "rank":       rank + 1,
            "id":         ids[idx],
            "title":      titles[idx],
            "content":    contents[idx],
            "similarity": round(score, 6),   # e.g. 0.872341
        })

    return {
        "success":    True,
        "query":      q,
        "k":          k_actual,
        "total_docs": total,
        "results":    results,
    }
