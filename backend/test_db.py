
from app.database import db_cursor

with db_cursor() as cur:
    cur.execute("SELECT DATABASE()")
    print("Database connection successful:", cur.fetchone())
