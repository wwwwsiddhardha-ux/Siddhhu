from config.db import get_db

class Task:
    @staticmethod
    def get_all(user_id):
        conn = get_db()
        try:
            with conn.cursor() as cursor:
                cursor.execute(
                    "SELECT * FROM tasks WHERE user_id = %s ORDER BY created_at DESC",
                    (user_id,)
                )
                return cursor.fetchall()
        finally:
            conn.close()

    @staticmethod
    def get_by_id(task_id, user_id):
        conn = get_db()
        try:
            with conn.cursor() as cursor:
                cursor.execute(
                    "SELECT * FROM tasks WHERE id = %s AND user_id = %s",
                    (task_id, user_id)
                )
                return cursor.fetchone()
        finally:
            conn.close()

    @staticmethod
    def create(user_id, title, description, priority='medium'):
        conn = get_db()
        try:
            with conn.cursor() as cursor:
                cursor.execute(
                    "INSERT INTO tasks (user_id, title, description, priority) VALUES (%s, %s, %s, %s)",
                    (user_id, title, description, priority)
                )
                return Task.get_by_id(cursor.lastrowid, user_id)
        finally:
            conn.close()

    @staticmethod
    def update(task_id, user_id, data):
        fields = {k: v for k, v in data.items() if k in ('title', 'description', 'status', 'priority')}
        if not fields:
            return None
        set_clause = ", ".join(f"{k} = %s" for k in fields)
        conn = get_db()
        try:
            with conn.cursor() as cursor:
                cursor.execute(
                    f"UPDATE tasks SET {set_clause} WHERE id = %s AND user_id = %s",
                    (*fields.values(), task_id, user_id)
                )
                return Task.get_by_id(task_id, user_id)
        finally:
            conn.close()

    @staticmethod
    def delete(task_id, user_id):
        conn = get_db()
        try:
            with conn.cursor() as cursor:
                rows = cursor.execute(
                    "DELETE FROM tasks WHERE id = %s AND user_id = %s",
                    (task_id, user_id)
                )
                return rows > 0
        finally:
            conn.close()
