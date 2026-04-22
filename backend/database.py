"""
database.py — ChromaDB wrapper.

We store raw embeddings ourselves so that search is done via our own
cosine-similarity function (embedding.py), which guarantees correct
ranking with diverse scores.  ChromaDB is used purely as a persistent
key-value store here.
"""
import chromadb
from chromadb.config import Settings
import uuid
from typing import List, Dict, Any, Optional
import numpy as np

_COLLECTION = "snav_documents"

_client: chromadb.Client | None = None
_collection = None


def _get_collection():
    global _client, _collection
    if _collection is None:
        _client = chromadb.Client(
            Settings(
                anonymized_telemetry=False,
                is_persistent=True,
                persist_directory="./chroma_store",
            )
        )
        _collection = _client.get_or_create_collection(
            name=_COLLECTION,
            # We store raw float embeddings; distance metric doesn't matter
            # because we query manually.
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


# ──────────────────────────────────────────────────────────────────────────────
# Write
# ──────────────────────────────────────────────────────────────────────────────

def add_documents(titles: List[str], contents: List[str], embeddings: np.ndarray):
    """
    Persist documents + their L2-normalised embeddings.
    embeddings: numpy array (N, D)
    """
    col = _get_collection()
    ids = [str(uuid.uuid4()) for _ in titles]
    metadatas = [{"title": t} for t in titles]
    col.add(
        ids=ids,
        documents=contents,
        embeddings=embeddings.tolist(),
        metadatas=metadatas,
    )
    return ids


# ──────────────────────────────────────────────────────────────────────────────
# Read
# ──────────────────────────────────────────────────────────────────────────────

def get_all() -> Optional[Dict[str, Any]]:
    """Return every document + embedding stored in ChromaDB."""
    col = _get_collection()
    count = col.count()
    if count == 0:
        return None
    result = col.get(include=["documents", "metadatas", "embeddings"])
    return {
        "ids": result["ids"],
        "titles": [m.get("title", "Untitled") for m in result["metadatas"]],
        "contents": result["documents"],
        "embeddings": np.array(result["embeddings"], dtype=np.float32),  # (N, D)
    }


def count() -> int:
    return _get_collection().count()


# ──────────────────────────────────────────────────────────────────────────────
# Delete
# ──────────────────────────────────────────────────────────────────────────────

def clear():
    global _collection
    _client.delete_collection(_COLLECTION)
    _collection = _client.get_or_create_collection(
        name=_COLLECTION,
        metadata={"hnsw:space": "cosine"},
    )
