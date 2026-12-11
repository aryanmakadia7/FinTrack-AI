
from sqlalchemy import text
from backend.app.core.database import engine

def test_database_connection():
    try:
        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT current_database()")
            )

            database_name = result.scalar()

            print("================================")
            print("DATABASE CONNECTION SUCCESSFUL!")
            print("================================")
            print("Connected database:", database_name)
            print("FinTrack AI PostgreSQL is ready!")

    except Exception as error:
        print("DATABASE CONNECTION FAILED!")
        print("Error:", error)


if __name__ == "__main__":
    test_database_connection()
