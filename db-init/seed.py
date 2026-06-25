import os
import time
import json
import psycopg2

def get_db_connection():
    db_host = os.environ.get("DB_HOST", "db")
    db_port = os.environ.get("DB_PORT", "5432")
    db_name = os.environ.get("POSTGRES_DB", "deutschereading")
    db_user = os.environ.get("POSTGRES_USER", "postgres")
    db_password = os.environ.get("POSTGRES_PASSWORD", "postgres")

    print(f"Connecting to database at {db_host}:{db_port}...")
    
    # Retry logic
    retries = 10
    while retries > 0:
        try:
            conn = psycopg2.connect(
                host=db_host,
                port=db_port,
                database=db_name,
                user=db_user,
                password=db_password
            )
            print("Successfully connected to the database!")
            return conn
        except psycopg2.OperationalError as e:
            print(f"Database connection failed: {e}. Retrying in 2 seconds...")
            retries -= 1
            time.sleep(2)
    raise Exception("Could not connect to the database after several retries.")

def seed_database():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Create table if not exists (in case init.sql didn't run or to be safe)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS texts (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            content JSONB NOT NULL
        );
    """)

    # Check if table already has data
    cursor.execute("SELECT COUNT(*) FROM texts;")
    count = cursor.fetchone()[0]
    if count > 0:
        print("Database is already seeded. Skipping seeding.")
        cursor.close()
        conn.close()
        return

    # Sample song: O Tannenbaum (Oh Christmas Tree)
    # Structured sentence and word-level IDs
    content_data = [
        {
            "sentence_id": 1,
            "de": [
                {"id": "s1_w1", "text": "O"},
                {"id": "s1_w2", "text": "Tannenbaum,"},
                {"id": "s1_w3", "text": "o"},
                {"id": "s1_w4", "text": "Tannenbaum,"}
            ],
            "en": [
                {"id": "s1_w1", "text": "O"},
                {"id": "s1_w2", "text": "Christmas tree,"},
                {"id": "s1_w3", "text": "o"},
                {"id": "s1_w4", "text": "Christmas tree,"}
            ]
        },
        {
            "sentence_id": 2,
            "de": [
                {"id": "s2_w1", "text": "wie"},
                {"id": "s2_w2", "text": "grün"},
                {"id": "s2_w3", "text": "sind"},
                {"id": "s2_w4", "text": "deine"},
                {"id": "s2_w5", "text": "Blätter!"}
            ],
            "en": [
                {"id": "s2_w1", "text": "how"},
                {"id": "s2_w2", "text": "green"},
                {"id": "s2_w3", "text": "are"},
                {"id": "s2_w4", "text": "your"},
                {"id": "s2_w5", "text": "leaves!"}
            ]
        },
        {
            "sentence_id": 3,
            "de": [
                {"id": "s3_w1", "text": "Du"},
                {"id": "s3_w2", "text": "grünst"},
                {"id": "s3_w3", "text": "nicht"},
                {"id": "s3_w4", "text": "nur"},
                {"id": "s3_w5", "text": "zur"},
                {"id": "s3_w6", "text": "Sommerzeit,"}
            ],
            "en": [
                {"id": "s3_w1", "text": "You"},
                {"id": "s3_w2", "text": "are green"},
                {"id": "s3_w3", "text": "not"},
                {"id": "s3_w4", "text": "only"},
                {"id": "s3_w5", "text": "in the"},
                {"id": "s3_w6", "text": "summer time,"}
            ]
        },
        {
            "sentence_id": 4,
            "de": [
                {"id": "s4_w1", "text": "nein,"},
                {"id": "s4_w2", "text": "auch"},
                {"id": "s4_w3", "text": "im"},
                {"id": "s4_w4", "text": "Winter,"},
                {"id": "s4_w5", "text": "wenn"},
                {"id": "s4_w6", "text": "es"},
                {"id": "s4_w7", "text": "schneit."}
            ],
            "en": [
                {"id": "s4_w1", "text": "no,"},
                {"id": "s4_w2", "text": "also"},
                {"id": "s4_w3", "text": "in the"},
                {"id": "s4_w4", "text": "winter,"},
                {"id": "s4_w5", "text": "when"},
                {"id": "s4_w6", "text": "it"},
                {"id": "s4_w7", "text": "snows."}
            ]
        }
    ]

    cursor.execute(
        "INSERT INTO texts (title, content) VALUES (%s, %s);",
        ("O Tannenbaum", json.dumps(content_data))
    )
    conn.commit()
    print("Database successfully seeded with 'O Tannenbaum'!")
    
    cursor.close()
    conn.close()

if __name__ == "__main__":
    seed_database()
