import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

def get_db():
    """Returns a new MySQL database connection."""
    return pymysql.connect(
        host=os.getenv('DB_HOST', 'localhost'),
        user=os.getenv('DB_USER', 'root'),
        password=os.getenv('DB_PASSWORD', ''),
        database=os.getenv('DB_NAME', 'taskmanager'),
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True
    )

def init_db():
    """Initialize database by running schema.sql."""
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            schema_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'schema.sql')
            with open(schema_path, 'r') as f:
                # Execute each statement separately
                statements = [s.strip() for s in f.read().split(';') if s.strip() and not s.strip().startswith('--')]
                for statement in statements:
                    cursor.execute(statement)
        print("Database initialized successfully.")
    finally:
        conn.close()
