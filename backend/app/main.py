import logging
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import get_db_connection, init_db_pool

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("deutschereading")

app = FastAPI(title="Deutsche Reading API", version="1.0.0")

# Setup CORS
origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET"],  # Restrict to GET as required for this MVP
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    # Warm up database pool
    init_db_pool()

@app.get("/api/texts")
def get_all_texts():
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                # Retrieve id and title of all texts
                cur.execute("SELECT id, title FROM texts ORDER BY id ASC;")
                rows = cur.fetchall()
                return [{"id": r[0], "title": r[1]} for r in rows]
    except Exception as e:
        logger.error(f"Error listing texts: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching the texts list."
        )

@app.get("/api/texts/{text_id}")
def get_text_by_id(text_id: int):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                # Retrieve the text matching the ID using parameterized queries
                cur.execute("SELECT id, title, content FROM texts WHERE id = %s;", (text_id,))
                row = cur.fetchone()
                if not row:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail=f"Text with ID {text_id} not found."
                    )
                return {
                    "id": row[0],
                    "title": row[1],
                    "content": row[2]
                }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching text {text_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while fetching the requested text."
        )
