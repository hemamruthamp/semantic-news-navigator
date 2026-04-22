"""
routes/visualize.py — GET /visualize
Returns PCA-reduced 2D coordinates for every stored document.
"""
from fastapi import APIRouter, HTTPException
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import database as db
import pca as pca_mod

router = APIRouter()


@router.get("/visualize")
def visualize():
    all_data = db.get_all()
    if all_data is None or len(all_data["ids"]) < 2:
        raise HTTPException(
            status_code=400,
            detail="Need at least 2 documents to build a visualisation.",
        )

    coords = pca_mod.reduce_to_2d(all_data["embeddings"])  # (N, 2)

    points = []
    for i, doc_id in enumerate(all_data["ids"]):
        content = all_data["contents"][i]
        points.append({
            "id":      doc_id,
            "title":   all_data["titles"][i],
            "content": content[:300] + ("…" if len(content) > 300 else ""),
            "x":       float(coords[i, 0]),
            "y":       float(coords[i, 1]),
        })

    return {"success": True, "total": len(points), "points": points}
