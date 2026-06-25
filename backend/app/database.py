import logging
from contextlib import contextmanager
from psycopg2 import pool
from app.config import settings

# Initialize logging
logger = logging.getLogger("deutschereading")

# Global connection pool placeholder
_connection_pool = None

def init_db_pool():
    global _connection_pool
    if _connection_pool is None:
        try:
            logger.info("Initializing database connection pool...")
            _connection_pool = pool.SimpleConnectionPool(
                minconn=1,
                maxconn=20,
                host=settings.db_host,
                port=settings.db_port,
                database=settings.postgres_db,
                user=settings.postgres_user,
                password=settings.postgres_password
            )
        except Exception as e:
            # Mask sensitive configuration details in the log
            logger.error("Failed to initialize database pool.")
            raise RuntimeError("Database connection setup failed.") from None

@contextmanager
def get_db_connection():
    if _connection_pool is None:
        init_db_pool()
    
    conn = None
    try:
        conn = _connection_pool.getconn()
        yield conn
    except Exception as e:
        logger.error(f"Error fetching connection from pool.")
        raise
    finally:
        if conn is not None:
            _connection_pool.putconn(conn)
