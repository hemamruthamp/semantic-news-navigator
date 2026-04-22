"""
pca.py — Reduce high-dimensional embeddings to 2D for visualisation.
"""
from sklearn.decomposition import PCA
import numpy as np
from typing import List, Tuple


def reduce_to_2d(embeddings: np.ndarray) -> np.ndarray:
    """
    embeddings: (N, D) numpy array
    Returns:    (N, 2) numpy array
    """
    n, d = embeddings.shape
    n_components = min(2, n, d)
    pca = PCA(n_components=n_components, random_state=42)
    reduced = pca.fit_transform(embeddings)  # (N, n_components)

    if reduced.shape[1] == 1:
        # Edge case: only 1 component available → pad with zeros
        reduced = np.column_stack([reduced, np.zeros(n)])

    return reduced.astype(np.float64)
