"""
main.py — FastAPI application entry point.

Run:
    uvicorn main:app --reload --port 8000
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.upload    import router as upload_router
from routes.search    import router as search_router
from routes.visualize import router as visualize_router
import database as db

app = FastAPI(
    title="Semantic News Navigator API",
    version="2.0.0",
    description="Correct cosine-similarity search over embedded documents.",
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(upload_router)
app.include_router(search_router)
app.include_router(visualize_router)


# ── Utility endpoints ─────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "doc_count": db.count()}


@app.get("/documents")
def list_documents():
    data = db.get_all()
    if not data:
        return {"documents": [], "count": 0}
    docs = [
        {
            "id":      data["ids"][i],
            "title":   data["titles"][i],
            "content": data["contents"][i][:200] + "…",
        }
        for i in range(len(data["ids"]))
    ]
    return {"documents": docs, "count": len(docs)}


@app.delete("/documents")
def delete_all():
    db.clear()
    return {"success": True, "message": "All documents deleted."}
