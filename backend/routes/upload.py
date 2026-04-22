"""
routes/upload.py — POST /upload
Accepts a JSON body with a list of {title, content} objects,
generates embeddings, and stores them in ChromaDB.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import embedding as emb
import database as db

router = APIRouter()


class DocumentIn(BaseModel):
    title: str
    content: str


class UploadPayload(BaseModel):
    documents: List[DocumentIn]


@router.post("/upload")
def upload_documents(payload: UploadPayload):
    docs = payload.documents
    if not docs:
        raise HTTPException(status_code=400, detail="No documents provided.")
    if len(docs) > 200:
        raise HTTPException(status_code=400, detail="Maximum 200 documents per upload.")

    titles   = [d.title   for d in docs]
    contents = [d.content for d in docs]

    # Generate L2-normalised embeddings
    vecs = emb.encode(contents)          # (N, D) numpy float32

    # Persist to ChromaDB
    ids = db.add_documents(titles, contents, vecs)

    return {
        "success": True,
        "message": f"Stored {len(docs)} document(s).",
        "count":   len(docs),
        "ids":     ids,
    }
