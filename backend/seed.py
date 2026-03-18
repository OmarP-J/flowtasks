import asyncio
from sqlalchemy.orm import Session
from app.infrastructure.db.session import SessionLocal, engine
from app.core.security import get_password_hash
# This uses raw SQL or your existing models. If your models match the *new* Spanish schema names exactly
# this seed will work. Since we didn't update the Pydantic/models to Spanish, let's use raw SQL for a pure seed script.
from sqlalchemy import text

def seed_data():
    with SessionLocal() as db:
        # Check if users already exist
        check = db.execute(text("SELECT id FROM users LIMIT 1")).fetchone()
        if check:
            print("Database already seeded.")
            return

        print("Seeding data...")
        # 1. User
        pwd = get_password_hash("password123")
        db.execute(text("INSERT INTO users (email, nombre, hashed_password) VALUES (:e, :n, :p)"),
                   {"e": "admin@flowtasks.local", "n": "Administrador", "p": pwd})
        
        db.execute(text("INSERT INTO users (email, nombre, hashed_password) VALUES (:e, :n, :p)"),
                   {"e": "user1@flowtasks.local", "n": "Usuario Uno", "p": pwd})
        
        # 2. Project
        db.execute(text("INSERT INTO projects (nombre, descripcion, owner_id) VALUES (:n, :d, :o)"),
                   {"n": "Migración Backend", "d": "Implementar FastAPI y Alembic", "o": 1})
        
        # 3. Members
        db.execute(text("INSERT INTO project_members (project_id, user_id) VALUES (1, 2)"))
        
        # 4. Task
        db.execute(text("INSERT INTO tasks (titulo, descripcion, project_id, assigned_to_id, created_by_id) VALUES (:t, :d, :p, :a, :c)"),
                   {"t": "Ajustar Modelos SQL", "d": "Actualizar las clases a los nombres en español.", "p": 1, "a": 2, "c": 1})
        
        # 5. Comment
        db.execute(text("INSERT INTO comments (contenido, task_id, user_id) VALUES (:c, :t, :u)"),
                   {"c": "Acabo de leer la tarea, trabajaré en ello mañana.", "t": 1, "u": 2})

        db.commit()
        print("Done!")

if __name__ == "__main__":
    seed_data()
