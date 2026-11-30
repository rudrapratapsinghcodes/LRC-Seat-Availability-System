import os
import mysql.connector
from mysql.connector import Error
from dotenv import load_dotenv

load_dotenv()

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_NAME = os.getenv("DB_NAME", "lrc_booking")
if not DB_NAME.replace("_", "").isalnum():
    raise ValueError("Invalid database name.")

# -----------------------------------
# Connect to MySQL
# -----------------------------------

def get_connection():
    """
    Connects to the LRC booking database.
    Returns the connection object.
    """
    if not DB_PASSWORD:
        print("Database password not configured. Check your .env file.")
        return None
    
    try:
        connection = mysql.connector.connect(
            host=DB_HOST,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME
        )

        if connection.is_connected():
            return connection

    except Error as e:
        print("Database connection error:", e)

    return None


# -----------------------------------
# Create Database
# -----------------------------------

def create_database():
    """
    Creates the database if it does not already exist.
    """

    connection = None
    cursor = None

    try:
        connection = mysql.connector.connect(
            host=DB_HOST,
            user=DB_USER,
            password=DB_PASSWORD
        )

        cursor = connection.cursor()

        cursor.execute(
            f"CREATE DATABASE IF NOT EXISTS {DB_NAME}"
        )

        print(f"Database '{DB_NAME}' is ready.")

    except Error as e:
        print("Error creating database:", e)

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# -----------------------------------
# Create Tables
# -----------------------------------

def create_tables():
    """
    Creates all tables required for the
    LRC Seat Availability System.
    """

    connection = get_connection()

    if connection is None:
        print("Could not connect to database.")
        return

    cursor = None

    try:
        cursor = connection.cursor()

        # Students table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS students (
                student_id VARCHAR(50) PRIMARY KEY,
                name VARCHAR(100) NOT NULL
            )
        """)

        # Seats table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS seats (
                seat_id VARCHAR(20) PRIMARY KEY,
                floor INT NOT NULL,
                zone VARCHAR(50),
                seat_type VARCHAR(50),
                capacity INT NOT NULL DEFAULT 1
            )
        """)

        # Bookings table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS bookings (
                booking_id INT AUTO_INCREMENT PRIMARY KEY,

                student_id VARCHAR(50) NOT NULL,
                seat_id VARCHAR(20) NOT NULL,

                booking_date DATE NOT NULL,
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,

                status ENUM(
                    'booked',
                    'cancelled',
                    'completed'
                ) DEFAULT 'booked',

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                FOREIGN KEY (student_id)
                    REFERENCES students(student_id),

                FOREIGN KEY (seat_id)
                    REFERENCES seats(seat_id)
            )
        """)

        connection.commit()

        print("All tables created successfully.")

    except Error as e:
        connection.rollback()
        print("Error creating tables:", e)

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# -----------------------------------
# Initialize Database
# -----------------------------------

def initialize_database():
    """
    Creates the database and its tables.
    Run this function when setting up
    the project for the first time.
    """

    create_database()
    create_tables()


# -----------------------------------
# Run File
# -----------------------------------

if __name__ == "__main__":
    initialize_database()
