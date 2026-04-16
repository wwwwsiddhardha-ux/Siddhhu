"""
Run this once to set up the database: python setup_db.py
It reads credentials from .env and creates the taskmanager database + tables.
"""
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

host     = os.getenv('DB_HOST', 'localhost')
user     = os.getenv('DB_USER', 'root')
password = os.getenv('DB_PASSWORD', '')
db_name  = os.getenv('DB_NAME', 'taskmanager')

print(f"Connecting to MySQL at {host} as '{user}'...")

try:
    # Connect WITHOUT selecting a database first
    conn = pymysql.connect(host=host, user=user, password=password, cursorclass=pymysql.cursors.DictCursor)
    print("Connected to MySQL!")

    with conn.cursor() as cursor:
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}`")
        cursor.execute(f"USE `{db_name}`")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                title VARCHAR(200) NOT NULL,
                description TEXT,
                status ENUM('pending','in_progress','completed') DEFAULT 'pending',
                priority ENUM('low','medium','high') DEFAULT 'medium',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        """)
    conn.commit()
    conn.close()
    print(f"Database '{db_name}' and tables created successfully!")
    print("Now run: python main.py")

except pymysql.err.OperationalError as e:
    print(f"\nMySQL connection failed: {e}")
    print("\nFix: Open .env and set the correct DB_PASSWORD for your MySQL root user.")
    print("Then re-run: python setup_db.py")
