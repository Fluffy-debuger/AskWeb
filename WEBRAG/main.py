from fastapi import FastAPI,Request
from fastapi.middleware.cors import CORSMiddleware
from routes.qa_engine import router as QAengine
app=FastAPI(
    docs_url=None,
    redoc_url=None,
    openapi_url=None
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(QAengine)


