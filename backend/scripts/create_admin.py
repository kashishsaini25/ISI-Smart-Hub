"""
Create or update an owner/admin login.
Run from the backend folder:  python -m scripts.create_admin
"""

from getpass import getpass

from sqlalchemy import select

from app.auth import hash_password
from app.database import SessionLocal
from app.models import AdminUser


def main() -> None:
    username = input("Username (e.g. isi-owner): ").strip().lower()
    if not username:
        print("Username cannot be empty.")
        return

    full_name = input("Full name (optional): ").strip() or None

    password = getpass("Password (min 8 characters, hidden while typing): ")
    if len(password) < 8:
        print("Password must be at least 8 characters.")
        return
    if password != getpass("Type the password again: "):
        print("Passwords do not match. Nothing saved.")
        return

    db = SessionLocal()
    try:
        user = db.scalar(select(AdminUser).where(AdminUser.username == username))
        if user:
            user.password_hash = hash_password(password)
            user.full_name = full_name or user.full_name
            user.is_active = True
            action = "updated"
        else:
            db.add(AdminUser(username=username, full_name=full_name, password_hash=hash_password(password)))
            action = "created"
        db.commit()
    finally:
        db.close()

    print(f"✅ Admin '{username}' {action}. You can now log in.")


if __name__ == "__main__":
    main()