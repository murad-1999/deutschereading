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

    # Create table if not exists
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS texts (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            content JSONB NOT NULL
        );
    """)

    # Clear existing data so we always get a fresh seed with the new texts
    cursor.execute("TRUNCATE TABLE texts RESTART IDENTITY CASCADE;")

    # Sample song: O Tannenbaum (Oh Christmas Tree)
    tannenbaum_content = [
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

    # Sample poem: Der Tiger (The Tyger) by William Blake
    tiger_content = [
        {
            "sentence_id": 1,
            "de": [
                {"id": "tiger_s1_w1", "text": "Tiger,"},
                {"id": "tiger_s1_w2", "text": "Tiger,"},
                {"id": "tiger_s1_w3", "text": "flammend"},
                {"id": "tiger_s1_w4", "text": "hell,"}
            ],
            "en": [
                {"id": "tiger_s1_w1", "text": "Tyger,"},
                {"id": "tiger_s1_w2", "text": "Tyger,"},
                {"id": "tiger_s1_w3", "text": "burning"},
                {"id": "tiger_s1_w4", "text": "bright,"}
            ]
        },
        {
            "sentence_id": 2,
            "de": [
                {"id": "tiger_s2_w1", "text": "In"},
                {"id": "tiger_s2_w2", "text": "den"},
                {"id": "tiger_s2_w3", "text": "Wäldern"},
                {"id": "tiger_s2_w4", "text": "der"},
                {"id": "tiger_s2_w5", "text": "Nacht,"}
            ],
            "en": [
                {"id": "tiger_s2_w1", "text": "In"},
                {"id": "tiger_s2_w2", "text": "the"},
                {"id": "tiger_s2_w3", "text": "forests"},
                {"id": "tiger_s2_w4", "text": "of the"},
                {"id": "tiger_s2_w5", "text": "night,"}
            ]
        },
        {
            "sentence_id": 3,
            "de": [
                {"id": "tiger_s3_w1", "text": "Welch"},
                {"id": "tiger_s3_w2", "text": "unsterblich'"},
                {"id": "tiger_s3_w3", "text": "Aug'"},
                {"id": "tiger_s3_w4", "text": "oder"},
                {"id": "tiger_s3_w5", "text": "Hand"}
            ],
            "en": [
                {"id": "tiger_s3_w1", "text": "What"},
                {"id": "tiger_s3_w2", "text": "immortal"},
                {"id": "tiger_s3_w5", "text": "hand"},
                {"id": "tiger_s3_w4", "text": "or"},
                {"id": "tiger_s3_w3", "text": "eye"}
            ]
        },
        {
            "sentence_id": 4,
            "de": [
                {"id": "tiger_s4_w1", "text": "kann"},
                {"id": "tiger_s4_w2", "text": "deine"},
                {"id": "tiger_s4_w3", "text": "furchtbare"},
                {"id": "tiger_s4_w4", "text": "Symmetrie"},
                {"id": "tiger_s4_w5", "text": "bauen?"}
            ],
            "en": [
                {"id": "tiger_s4_w1", "text": "Could"},
                {"id": "tiger_s4_w5", "text": "frame"},
                {"id": "tiger_s4_w2", "text": "thy"},
                {"id": "tiger_s4_w3", "text": "fearful"},
                {"id": "tiger_s4_w4", "text": "symmetry?"}
            ]
        }
    ]

    cursor.execute(
        "INSERT INTO texts (title, content) VALUES (%s, %s);",
        ("Der Tiger (The Tyger) - William Blake", json.dumps(tiger_content))
    )
    cursor.execute(
        "INSERT INTO texts (title, content) VALUES (%s, %s);",
        ("O Tannenbaum", json.dumps(tannenbaum_content))
    )
    conn.commit()
    print("Database successfully seeded!")
    
    cursor.close()
    conn.close()

if __name__ == "__main__":
    seed_database()
