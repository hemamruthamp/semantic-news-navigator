"""
embedding.py — Singleton wrapper around SentenceTransformer.
We manage embeddings ourselves (numpy) so we have full control over
cosine-similarity ranking and can avoid ChromaDB's internal distance quirks.
"""
from sentence_transformers import SentenceTransformer
import numpy as np
from typing import List

_MODEL_NAME = "all-MiniLM-L6-v2"
_model: SentenceTransformer | None = None


def get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        print(f"[embedding] Loading model '{_MODEL_NAME}' …")
        _model = SentenceTransformer(_MODEL_NAME)
        print("[embedding] Model ready.")
    return _model


def encode(texts: List[str]) -> np.ndarray:
    """Return L2-normalised embeddings, shape (N, D)."""
    model = get_model()
    vecs = model.encode(texts, convert_to_numpy=True, normalize_embeddings=True, show_progress_bar=False)
    return vecs  # already unit-norm → dot product == cosine similarity


def cosine_similarity_matrix(query_vec: np.ndarray, doc_vecs: np.ndarray) -> np.ndarray:
    """
    Both inputs are assumed to be L2-normalised already.
    cosine_sim = dot(query, docᵢ)  (scalar per document)
    Returns 1-D array of shape (N,) with scores in [-1, 1].
    """
    # query_vec: (D,)  doc_vecs: (N, D)
    return doc_vecs @ query_vec  # (N,)
